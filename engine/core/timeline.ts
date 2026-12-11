/**
 * Pure deterministic event & telegraph timeline (`createTimeline`).
 * Zero DOM, wall-clock, or non-deterministic RNG dependencies — safe inside `src/sim/`
 * for boss choreographies, cutscenes, wave scripts, rhythm cues, and fair telegraphs.
 */

import { clamp, clamp01, lerp } from './math.ts';
import { resolveTelegraphSec } from './runtime-recipes.ts';
import { EASINGS, type EasingFn, type EasingName } from './tween.ts';
import type { PacingId } from './types.ts';

const EPS = 1e-9;
const MAX_CYCLES_PER_STEP = 1024;

export interface TimelineCue<TPayload = unknown> {
  readonly id: string;
  readonly atSec: number;
  readonly payload: TPayload;
  readonly telegraphSec?: number;
  readonly ease?: EasingName | EasingFn;
  readonly from?: number;
  readonly to?: number;
  readonly tag?: string;
}

export interface TimelineEvent<TPayload = unknown> {
  readonly id: string;
  readonly atSec: number;
  readonly timeSec: number;
  readonly cycle: number;
  readonly payload: TPayload;
  readonly telegraphSec: number;
  readonly tag?: string;
}

export interface TimelineTelegraph<TPayload = unknown> {
  readonly id: string;
  readonly atSec: number;
  readonly startSec: number;
  readonly telegraphSec: number;
  readonly remainingSec: number;
  readonly progress: number;
  readonly easedProgress: number;
  readonly value: number;
  readonly payload: TPayload;
  readonly tag?: string;
}

export interface TimelineConfig<TPayload = unknown> {
  readonly cues: readonly TimelineCue<TPayload>[];
  readonly durationSec?: number;
  readonly mode?: 'once' | 'loop';
  readonly loop?: boolean;
  readonly pacing?: PacingId;
  readonly speed?: number;
  readonly paused?: boolean;
}

export interface Timeline<TPayload = unknown> {
  readonly timeSec: number;
  readonly durationSec: number;
  readonly progress: number;
  readonly cycle: number;
  readonly paused: boolean;
  readonly complete: boolean;
  readonly loop: boolean;
  readonly speed: number;
  readonly cueCount: number;
  step(dtSec: number): TimelineEvent<TPayload>[];
  seek(timeSec: number): void;
  pause(): void;
  resume(): void;
  setSpeed(multiplier: number): void;
  activeTelegraphs(): TimelineTelegraph<TPayload>[];
  reset(): void;
}

const resolveEase = (ease?: EasingName | EasingFn): EasingFn =>
  typeof ease === 'function' ? ease : ease && ease in EASINGS ? EASINGS[ease] : EASINGS.linear;
const nonNeg = (v: number | undefined, fallback: number): number =>
  v !== undefined && Number.isFinite(v) && v >= 0 ? v : fallback;

export function createTimeline<TPayload = unknown>(config: TimelineConfig<TPayload>): Timeline<TPayload> {
  const cues = config.cues
    .map((cue, order) => {
      const atSec = nonNeg(cue.atSec, 0);
      const telegraphSec = cue.telegraphSec !== undefined && Number.isFinite(cue.telegraphSec) && cue.telegraphSec > 0
        ? resolveTelegraphSec(cue.telegraphSec, config.pacing) : 0;
      const startSec = telegraphSec > 0 ? Math.max(0, atSec - telegraphSec) : atSec;
      const from = cue.from !== undefined && Number.isFinite(cue.from) ? cue.from : 0;
      const to = cue.to !== undefined && Number.isFinite(cue.to) ? cue.to : 1;
      return { id: cue.id, atSec, order, payload: cue.payload, telegraphSec, startSec, ease: resolveEase(cue.ease), from, to, tag: cue.tag };
    })
    .sort((a, b) => (a.atSec !== b.atSec ? a.atSec - b.atSec : a.order - b.order));

  const durationSec = nonNeg(config.durationSec, cues.length > 0 ? (cues[cues.length - 1]?.atSec ?? 0) : 0);
  const loop = config.mode !== undefined ? config.mode === 'loop' : Boolean(config.loop);
  const initPaused = Boolean(config.paused), initSpeed = nonNeg(config.speed, 1);
  let timeSec = 0, cycle = 0, nextIndex = 0, paused = initPaused, complete = false, speed = initSpeed;

  const emitUpTo = (limitSec: number, out: TimelineEvent<TPayload>[]): void => {
    for (; nextIndex < cues.length; nextIndex += 1) {
      const cue = cues[nextIndex];
      if (!cue || cue.atSec > limitSec + EPS) break;
      out.push({
        id: cue.id, atSec: cue.atSec, timeSec: cycle * durationSec + cue.atSec,
        cycle, payload: cue.payload, telegraphSec: cue.telegraphSec,
        ...(cue.tag !== undefined ? { tag: cue.tag } : {}),
      });
    }
  };

  return {
    get timeSec() { return timeSec; },
    get durationSec() { return durationSec; },
    get progress() { return durationSec > EPS ? clamp01(timeSec / durationSec) : complete ? 1 : 0; },
    get cycle() { return cycle; },
    get paused() { return paused; },
    get complete() { return complete; },
    get loop() { return loop; },
    get speed() { return speed; },
    get cueCount() { return cues.length; },
    step(dtSec: number): TimelineEvent<TPayload>[] {
      if (paused || complete || !Number.isFinite(dtSec) || dtSec <= 0 || speed <= 0) return [];
      const events: TimelineEvent<TPayload>[] = [];
      let remaining = dtSec * speed;
      const nextTime = clamp(timeSec + remaining, 0, durationSec);
      if (!loop || durationSec <= EPS) {
        timeSec = nextTime >= durationSec - EPS ? durationSec : nextTime;
        emitUpTo(timeSec, events);
        if (timeSec >= durationSec - EPS) complete = true;
        return events;
      }
      for (let guard = 0; remaining > EPS && guard < MAX_CYCLES_PER_STEP; guard += 1) {
        const toEnd = durationSec - timeSec;
        if (remaining >= toEnd - EPS) {
          emitUpTo(durationSec, events);
          remaining = Math.max(0, remaining - toEnd);
          timeSec = 0; cycle += 1; nextIndex = 0;
        } else {
          timeSec += remaining; emitUpTo(timeSec, events); remaining = 0;
        }
      }
      return events;
    },
    seek(targetSec: number): void {
      if (!Number.isFinite(targetSec)) return;
      if (loop && durationSec > EPS) {
        const wrapped = targetSec < 0 ? 0 : targetSec % durationSec;
        timeSec = wrapped >= durationSec - EPS ? 0 : wrapped;
        complete = false;
      } else {
        timeSec = clamp(targetSec, 0, durationSec);
        complete = durationSec > EPS ? timeSec >= durationSec - EPS : false;
      }
      nextIndex = complete ? cues.length : 0;
      while (nextIndex < cues.length && (cues[nextIndex]?.atSec ?? Infinity) < timeSec - EPS) nextIndex += 1;
    },
    pause(): void { paused = true; },
    resume(): void { paused = false; },
    setSpeed(multiplier: number): void { speed = nonNeg(multiplier, speed); },
    activeTelegraphs(): TimelineTelegraph<TPayload>[] {
      if (complete) return [];
      const active: TimelineTelegraph<TPayload>[] = [];
      for (let i = nextIndex; i < cues.length; i += 1) {
        const cue = cues[i];
        if (!cue || cue.telegraphSec <= 0 || cue.atSec <= EPS || cue.atSec > durationSec + EPS) continue;
        if (timeSec < cue.startSec - EPS || timeSec > cue.atSec + EPS) continue;
        const progress = clamp01((timeSec - cue.startSec) / Math.max(EPS, cue.atSec - cue.startSec));
        const easedProgress = cue.ease(progress);
        active.push({
          id: cue.id, atSec: cue.atSec, startSec: cue.startSec, telegraphSec: cue.telegraphSec,
          remainingSec: Math.max(0, cue.atSec - timeSec), progress, easedProgress,
          value: lerp(cue.from, cue.to, easedProgress), payload: cue.payload,
          ...(cue.tag !== undefined ? { tag: cue.tag } : {}),
        });
      }
      return active;
    },
    reset(): void { timeSec = 0; cycle = 0; nextIndex = 0; paused = initPaused; complete = false; speed = initSpeed; },
  };
}
