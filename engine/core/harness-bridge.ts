/**
 * AI Coding Harness Bridge:
 * - Re-exports buildTextSnapshot (24x12 ASCII minimap & structured TextRenderSnapshot)
 * - Pure-Node 10,000+ FPS deterministic headless simulator
 * - Browser window.__GAME__, window.advanceTime, and window.render_game_to_text mounter
 */

import { validateCartridge } from './diagnostics.ts';
import { HeadlessInputDriver, PlayerStuckTracker } from './headless-input.ts';
import { createRng } from './rng.ts';
import {
  buildTextSnapshot,
  MAX_RECENT_EVENTS,
  type BuildTextSnapshotParams,
} from './text-snapshot.ts';
import type {
  GameCartridge,
  TextRenderSnapshot,
  WindowGameHook,
} from './types.ts';

export {
  buildTextSnapshot,
  HeadlessInputDriver,
  PlayerStuckTracker,
  type BuildTextSnapshotParams,
};

export interface HeadlessSimOptions {
  readonly steps?: number;
  readonly seed?: number;
  readonly useBot?: boolean;
  readonly skill?: number;
  readonly fuzz?: boolean;
  readonly godMode?: boolean;
  readonly scene?: string;
  readonly params?: Readonly<Record<string, string>>;
  readonly lang?: string;
}

export interface HeadlessSimResult {
  readonly finalSnapshot: TextRenderSnapshot;
  readonly ticksRun: number;
  readonly elapsedWallMs: number;
  readonly eventsCount: number;
  readonly warnings: readonly string[];
}

export interface HeadlessRunner<TWorld = unknown> {
  stepTicks(count: number): void;
  snapshot(): TextRenderSnapshot;
  summary(elapsedWallMs?: number): HeadlessSimResult;
  world(): TWorld;
}

function readHrTimeNs(): bigint | null {
  if (typeof process !== 'undefined' && typeof process.hrtime?.bigint === 'function') {
    return process.hrtime.bigint();
  }
  return null;
}

export function createHeadlessRunner<TWorld, TAction extends string, TEvent, TRenderer>(
  cartridge: GameCartridge<TWorld, TAction, TEvent, TRenderer>,
  opts?: HeadlessSimOptions,
): HeadlessRunner<TWorld> {
  validateCartridge(cartridge);
  const seed = (opts?.seed ?? 1) >>> 0;
  const godMode = Boolean(opts?.godMode);
  const useBot = Boolean(opts?.useBot);
  const botSkill = opts?.skill !== undefined && Number.isFinite(opts.skill)
    ? Math.max(0, Math.min(1, opts.skill))
    : 1;
  const fuzz = Boolean(opts?.fuzz);
  const tickRate = cartridge.meta.tickRate ?? 60;
  const dt = 1 / tickRate;

  const simRng = createRng(seed);
  const botRng = createRng((seed ^ 0x9e3779b9) >>> 0);
  const fuzzRng = createRng((seed ^ 0x85ebca6b) >>> 0);

  const vpW = cartridge.meta.viewport?.width ?? 960;
  const vpH = cartridge.meta.viewport?.height ?? 540;
  const input = new HeadlessInputDriver<TAction>(cartridge.actions, vpW, vpH);
  const stuckTracker = new PlayerStuckTracker();
  const trackStuck =
    cartridge.meta.trackPlayerStuck ??
    (cartridge.meta.genreProfile === undefined ||
      cartridge.meta.genreProfile === 'avatar-action' ||
      cartridge.meta.genreProfile === 'platformer');

  const world = cartridge.createWorld({
    seed,
    rng: simRng,
    godMode,
    scene: opts?.scene ?? null,
    params: opts?.params ?? {},
  });

  let tick = 0;
  let eventsCount = 0;
  const recentEvents: TEvent[] = [];
  const observedWarnings = new Set<string>();

  const emit = (ev: TEvent): void => {
    eventsCount += 1;
    recentEvents.push(ev);
    if (recentEvents.length > MAX_RECENT_EVENTS) {
      recentEvents.shift();
    }
  };

  function stepTicks(count: number): void {
    const total = Math.max(0, Math.trunc(count));
    for (let s = 0; s < total; s++) {
      const stepTime = tick * dt;
      if (useBot && cartridge.botInput !== undefined) {
        cartridge.botInput(world, input, { rng: botRng, tick, time: stepTime, skill: botSkill });
      }
      if (fuzz) {
        input.applyFuzz(fuzzRng);
      }
      input.commitTick(tick);
      cartridge.stepWorld(world, input, {
        tick,
        dt,
        time: stepTime,
        seed,
        rng: simRng,
        godMode,
        emit,
      });
      tick += 1;

      const inspected = cartridge.inspect(world);
      const playing = (inspected.outcome ?? 'playing') === 'playing';
      if (trackStuck && stuckTracker.observe(inspected.entities, playing) >= 180) {
        observedWarnings.add('PLAYER_STUCK_180_TICKS');
      }
    }
  }

  function snapshot(): TextRenderSnapshot {
    const inspection = cartridge.inspect(world);
    return buildTextSnapshot({
      gameId: cartridge.meta.id,
      tick,
      time: tick * dt,
      seed,
      lang: opts?.lang ?? 'en',
      inspection,
      recentEvents,
      stuckTicks: stuckTracker.stuckTicks,
      extraWarnings: Array.from(observedWarnings),
    });
  }

  function summary(elapsedWallMs = 0): HeadlessSimResult {
    const finalSnapshot = snapshot();
    return {
      finalSnapshot,
      ticksRun: tick,
      elapsedWallMs,
      eventsCount,
      warnings: finalSnapshot.warnings,
    };
  }

  return {
    stepTicks,
    snapshot,
    summary,
    world: () => world,
  };
}

export function runHeadlessSimulation<TWorld, TAction extends string, TEvent, TRenderer>(
  cartridge: GameCartridge<TWorld, TAction, TEvent, TRenderer>,
  opts?: HeadlessSimOptions,
): HeadlessSimResult {
  const startNs = readHrTimeNs();
  const steps = Math.max(0, Math.trunc(opts?.steps ?? 600));
  const runner = createHeadlessRunner(cartridge, opts);
  runner.stepTicks(steps);
  const endNs = readHrTimeNs();
  const elapsedWallMs =
    startNs !== null && endNs !== null ? Number(endNs - startNs) / 1e6 : 0;
  return runner.summary(elapsedWallMs);
}

interface HarnessWindowTarget {
  __GAME__?: WindowGameHook;
  advanceTime?: (ms: number) => Record<string, unknown>;
  render_game_to_text?: () => string;
}

export function mountWindowHarness(hook: WindowGameHook): void {
  if (typeof window === 'undefined') {
    return;
  }
  const win = window as unknown as HarnessWindowTarget;
  win.__GAME__ = hook;
  win.advanceTime = (ms: number) => hook.step(ms / 1000);
  win.render_game_to_text = () => JSON.stringify(hook.renderToText());
}
