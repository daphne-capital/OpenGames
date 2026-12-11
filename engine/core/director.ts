/**
 * Pure deterministic wave & escalation director (`engine/core/director.ts`).
 * Drives fixed-step wave cadence, >=0.50s telegraphed warnings, spawn budgets,
 * breathers, boss encounters, and session completion with zero DOM or Math.random.
 */

import { clamp, clamp01, lerp } from './math.ts';
import { getRuntimePacing, resolveTelegraphSec } from './runtime-recipes.ts';
import type { PacingId, RngInterface } from './types.ts';

const EPS = 1e-9;
const MAX_SUBSTEPS = 1024;
export type WaveDirectorPhase = 'telegraph' | 'active' | 'breather' | 'boss' | 'complete';
export type EscalationCurve = 'linear' | 'ease-in' | 's-curve' | 'steep';

export interface WaveDirectorConfig {
  readonly targetDurationSec?: number;
  readonly sessionLengthSec?: number;
  readonly pacing?: PacingId;
  readonly escalationRate?: number;
  readonly curve?: EscalationCurve;
  readonly waveCount?: number;
  readonly bossWaves?: readonly number[];
  readonly breatherSec?: number;
  readonly telegraphSec?: number;
  readonly waveDurationSec?: number;
  readonly baseBudget?: number;
  readonly maxBudget?: number;
  readonly budgetIntervalSec?: number;
}

export type WaveDirectorEvent =
  | { readonly type: 'waveStart'; readonly wave: number; readonly time: number; readonly intensity: number; readonly isBoss: boolean; readonly telegraphSec: number }
  | { readonly type: 'spawnBudget'; readonly wave: number; readonly time: number; readonly intensity: number; readonly budget: number; readonly pulseIndex: number }
  | { readonly type: 'breather'; readonly wave: number; readonly nextWave: number; readonly time: number; readonly durationSec: number }
  | { readonly type: 'bossWarning'; readonly wave: number; readonly time: number; readonly intensity: number; readonly telegraphSec: number }
  | { readonly type: 'complete'; readonly wave: number; readonly time: number; readonly intensity: number };

export interface WaveDirectorSnapshot {
  readonly phase: WaveDirectorPhase;
  readonly wave: number;
  readonly totalWaves: number;
  readonly elapsedSec: number;
  readonly targetDurationSec: number;
  readonly phaseTimeSec: number;
  readonly phaseDurationSec: number;
  readonly phaseProgress: number;
  readonly progress: number;
  readonly intensity: number;
  readonly telegraphSec: number;
  readonly isBossWave: boolean;
  readonly bossActive: boolean;
  readonly complete: boolean;
}

export interface WaveDirector {
  step(dt: number, rng?: RngInterface): readonly WaveDirectorEvent[];
  notifyBossDefeated(): boolean;
  reset(): void;
  snapshot(): WaveDirectorSnapshot;
}

const pos = (v: number | undefined, fb: number): number => (v !== undefined && Number.isFinite(v) && v > 0 ? v : fb);
const evalCurve = (u: number, curve: EscalationCurve): number => {
  const t = clamp01(u);
  return curve === 'linear' ? t : curve === 'ease-in' ? t * t : curve === 'steep' ? t * t * t : t * t * (3 - 2 * t);
};

export function createWaveDirector(config: WaveDirectorConfig = {}): WaveDirector {
  const pacingCfg = getRuntimePacing(config.pacing);
  const cadenceSec = pacingCfg.waveCadenceSec > 0 ? pacingCfg.waveCadenceSec : 25;
  const targetDurationSec = pos(config.targetDurationSec ?? config.sessionLengthSec, Math.max(30, pacingCfg.sessionMinTarget * 60));
  const escalationRate = pos(config.escalationRate, 1);
  const curve: EscalationCurve = config.curve ?? 's-curve';
  const telegraphSec = resolveTelegraphSec(config.telegraphSec !== undefined && Number.isFinite(config.telegraphSec) ? config.telegraphSec : 0.8, config.pacing);
  const breatherSec = config.breatherSec !== undefined && Number.isFinite(config.breatherSec) ? Math.max(0, config.breatherSec) : 3;
  const totalWaves = Math.max(1, Math.floor(pos(config.waveCount, Math.max(1, Math.round(targetDurationSec / cadenceSec)))));
  const overhead = totalWaves * telegraphSec + Math.max(0, totalWaves - 1) * breatherSec;
  const waveDurationSec = pos(config.waveDurationSec, Math.max(1, (targetDurationSec - overhead) / totalWaves));
  const baseBudget = pos(config.baseBudget, 8);
  const maxBudget = config.maxBudget !== undefined && Number.isFinite(config.maxBudget) && config.maxBudget >= baseBudget ? config.maxBudget : baseBudget * 4;
  const budgetIntervalSec = pos(config.budgetIntervalSec, clamp(waveDurationSec / 3, 1, 8));
  const bossWaveSet = new Set((config.bossWaves ?? []).filter((w) => Number.isInteger(w) && w >= 1 && w <= totalWaves));

  let phase: WaveDirectorPhase = 'telegraph';
  let wave = 1, elapsedSec = 0, phaseTime = 0, nextBudgetAt = budgetIntervalSec, pulseIndex = 0, started = false;
  let pendingEvents: WaveDirectorEvent[] = [];

  const intensityAt = (t: number): number => evalCurve((t / targetDurationSec) * escalationRate, curve);
  const budgetFor = (intensity: number, isBoss: boolean, rng?: RngInterface): number =>
    Math.max(1, Math.round(lerp(baseBudget, maxBudget, intensity) * (isBoss ? 1.25 : 1) * (rng ? rng.range(0.9, 1.1) : 1)));
  const enterTelegraph = (out: WaveDirectorEvent[]): WaveDirectorPhase => {
    phaseTime = 0;
    if (bossWaveSet.has(wave)) out.push({ type: 'bossWarning', wave, time: elapsedSec, intensity: intensityAt(elapsedSec), telegraphSec });
    return 'telegraph';
  };
  const finishWave = (out: WaveDirectorEvent[]): WaveDirectorPhase => {
    phaseTime = 0;
    if (wave >= totalWaves) { out.push({ type: 'complete', wave, time: elapsedSec, intensity: intensityAt(elapsedSec) }); return 'complete'; }
    if (breatherSec > 0) { out.push({ type: 'breather', wave, nextWave: wave + 1, time: elapsedSec, durationSec: breatherSec }); return 'breather'; }
    wave += 1;
    return enterTelegraph(out);
  };

  return {
    step(dt: number, rng?: RngInterface): readonly WaveDirectorEvent[] {
      const events: WaveDirectorEvent[] = pendingEvents.length > 0 ? pendingEvents : [];
      if (pendingEvents.length > 0) pendingEvents = [];
      if (!Number.isFinite(dt) || dt <= 0 || phase === 'complete') return events;
      if (!started) {
        started = true;
        if (phase === 'telegraph' && bossWaveSet.has(wave)) {
          events.push({ type: 'bossWarning', wave, time: elapsedSec, intensity: intensityAt(elapsedSec), telegraphSec });
        }
      }
      let remaining = dt;
      for (let i = 0; i < MAX_SUBSTEPS && remaining > EPS && phase !== 'complete'; i++) {
        if (phase === 'telegraph' || phase === 'breather') {
          const limit = phase === 'telegraph' ? telegraphSec : breatherSec;
          const take = Math.min(remaining, Math.max(0, limit - phaseTime));
          elapsedSec += take; phaseTime += take; remaining -= take;
          if (phaseTime + EPS >= limit) {
            if (phase === 'telegraph') {
              const isBoss = bossWaveSet.has(wave);
              const intensity = intensityAt(elapsedSec);
              phase = isBoss ? 'boss' : 'active'; phaseTime = 0; nextBudgetAt = budgetIntervalSec; pulseIndex = 0;
              events.push({ type: 'waveStart', wave, time: elapsedSec, intensity, isBoss, telegraphSec });
              events.push({ type: 'spawnBudget', wave, time: elapsedSec, intensity, budget: budgetFor(intensity, isBoss, rng), pulseIndex: pulseIndex++ });
            } else {
              wave += 1; phase = enterTelegraph(events);
            }
          }
        } else {
          const isBoss = phase === 'boss';
          const hasPulse = isBoss || nextBudgetAt < waveDurationSec - EPS;
          const take = Math.min(remaining, isBoss ? Number.POSITIVE_INFINITY : Math.max(0, waveDurationSec - phaseTime), hasPulse ? Math.max(0, nextBudgetAt - phaseTime) : Number.POSITIVE_INFINITY);
          elapsedSec += take; phaseTime += take; remaining -= take;
          if (hasPulse && phaseTime + EPS >= nextBudgetAt) {
            const intensity = intensityAt(elapsedSec);
            events.push({ type: 'spawnBudget', wave, time: elapsedSec, intensity, budget: budgetFor(intensity, isBoss, rng), pulseIndex: pulseIndex++ });
            nextBudgetAt += budgetIntervalSec;
          } else if (!isBoss && phaseTime + EPS >= waveDurationSec) {
            phase = finishWave(events);
          }
        }
      }
      return events;
    },
    notifyBossDefeated(): boolean {
      if (phase !== 'boss') return false;
      phase = finishWave(pendingEvents);
      return true;
    },
    reset(): void {
      phase = 'telegraph'; wave = 1; elapsedSec = 0; phaseTime = 0;
      nextBudgetAt = budgetIntervalSec; pulseIndex = 0; started = false; pendingEvents = [];
    },
    snapshot(): WaveDirectorSnapshot {
      const phaseDurationSec = phase === 'telegraph' ? telegraphSec : phase === 'active' ? waveDurationSec : phase === 'breather' ? breatherSec : 0;
      return {
        phase, wave, totalWaves, elapsedSec, targetDurationSec, phaseTimeSec: phaseTime, phaseDurationSec,
        phaseProgress: phase === 'complete' ? 1 : phaseDurationSec > 0 ? clamp01(phaseTime / phaseDurationSec) : 0,
        progress: phase === 'complete' ? 1 : clamp01(elapsedSec / targetDurationSec),
        intensity: intensityAt(elapsedSec), telegraphSec, isBossWave: bossWaveSet.has(wave),
        bossActive: phase === 'boss', complete: phase === 'complete',
      };
    },
  };
}
