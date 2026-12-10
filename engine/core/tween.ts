/**
 * Deterministic Tween & Easing Timeline Manager (`createTweenManager`).
 * Pure TypeScript — zero DOM, `requestAnimationFrame`, or wall-clock dependencies.
 * Advance deterministically inside `stepWorld(world, input, ctx)` via `tweens.step(ctx.dt)`.
 */

import { clamp, lerp } from './math.ts';

export type EasingFn = (t: number) => number;

export type EasingName =
  | 'linear'
  | 'quadIn'
  | 'quadOut'
  | 'quadInOut'
  | 'cubicIn'
  | 'cubicOut'
  | 'cubicInOut'
  | 'backOut'
  | 'elasticOut'
  | 'bounceOut';

export const EASINGS: Readonly<Record<EasingName, EasingFn>> = {
  linear: (t) => t,
  quadIn: (t) => t * t,
  quadOut: (t) => 1 - (1 - t) * (1 - t),
  quadInOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  cubicIn: (t) => t * t * t,
  cubicOut: (t) => 1 - Math.pow(1 - t, 3),
  cubicInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  backOut: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  elasticOut: (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  bounceOut: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) {
      const k = t - 1.5 / d1;
      return n1 * k * k + 0.75;
    }
    if (t < 2.5 / d1) {
      const k = t - 2.25 / d1;
      return n1 * k * k + 0.9375;
    }
    const k = t - 2.625 / d1;
    return n1 * k * k + 0.984375;
  },
};

export interface TweenOptions {
  readonly ease?: EasingName | EasingFn;
  readonly delaySec?: number;
  readonly tag?: string;
  readonly onComplete?: () => void;
}

export interface SequenceStep {
  readonly from?: number;
  readonly to?: number;
  readonly durationSec: number;
  readonly ease?: EasingName | EasingFn;
  readonly onUpdate?: (value: number, progress: number) => void;
  readonly onComplete?: () => void;
}

export interface TweenManager {
  to(
    from: number,
    to: number,
    durationSec: number,
    onUpdate: (value: number, progress: number) => void,
    opts?: TweenOptions,
  ): number;
  delay(durationSec: number, onComplete: () => void, tag?: string): number;
  sequence(steps: readonly SequenceStep[], tag?: string): number;
  step(dtSec: number): void;
  cancel(idOrTag: number | string): void;
  clear(): void;
  readonly activeCount: number;
}

interface ActiveTween {
  readonly id: number;
  readonly tag: string | undefined;
  readonly from: number;
  readonly to: number;
  readonly duration: number;
  readonly ease: EasingFn;
  readonly onUpdate: ((value: number, progress: number) => void) | undefined;
  readonly onComplete: (() => void) | undefined;
  delayRemaining: number;
  elapsed: number;
  cancelled: boolean;
}

function resolveEase(ease?: EasingName | EasingFn): EasingFn {
  if (typeof ease === 'function') return ease;
  if (ease && ease in EASINGS) return EASINGS[ease];
  return EASINGS.quadOut;
}

export function createTweenManager(): TweenManager {
  let nextId = 1;
  const active: ActiveTween[] = [];

  const enqueue = (
    from: number,
    to: number,
    durationSec: number,
    onUpdate: ((value: number, progress: number) => void) | undefined,
    opts?: TweenOptions,
  ): number => {
    const id = nextId++;
    const dur = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
    const delaySec = opts?.delaySec && Number.isFinite(opts.delaySec) && opts.delaySec > 0 ? opts.delaySec : 0;
    active.push({
      id,
      tag: opts?.tag,
      from,
      to,
      duration: dur,
      ease: resolveEase(opts?.ease),
      onUpdate,
      onComplete: opts?.onComplete,
      delayRemaining: delaySec,
      elapsed: 0,
      cancelled: false,
    });
    return id;
  };

  return {
    to(from, to, durationSec, onUpdate, opts) {
      return enqueue(from, to, durationSec, onUpdate, opts);
    },
    delay(durationSec, onComplete, tag) {
      return enqueue(0, 1, durationSec, undefined, { ease: 'linear', tag, onComplete });
    },
    sequence(steps, tag) {
      if (steps.length === 0) return -1;
      const groupTag = tag ?? `__seq_${nextId}`;
      let offset = 0;
      let firstId = -1;
      for (const s of steps) {
        const dur = Number.isFinite(s.durationSec) && s.durationSec > 0 ? s.durationSec : 0;
        const id = enqueue(s.from ?? 0, s.to ?? 1, dur, s.onUpdate, {
          ease: s.ease ?? 'quadOut',
          delaySec: offset,
          tag: groupTag,
          onComplete: s.onComplete,
        });
        if (firstId === -1) firstId = id;
        offset += dur;
      }
      return firstId;
    },
    step(dtSec) {
      if (!Number.isFinite(dtSec) || dtSec <= 0 || active.length === 0) return;
      const snapshotLen = active.length;
      for (let i = 0; i < snapshotLen; i++) {
        const tw = active[i];
        if (!tw || tw.cancelled) continue;
        let remDt = dtSec;
        if (tw.delayRemaining > 0) {
          if (remDt < tw.delayRemaining) {
            tw.delayRemaining -= remDt;
            continue;
          }
          remDt -= tw.delayRemaining;
          tw.delayRemaining = 0;
        }
        tw.elapsed += remDt;
        const rawT = tw.duration > 0 ? clamp(tw.elapsed / tw.duration, 0, 1) : 1;
        const eased = tw.ease(rawT);
        tw.onUpdate?.(lerp(tw.from, tw.to, eased), rawT);
        if (rawT >= 1) {
          tw.cancelled = true;
          tw.onComplete?.();
        }
      }
      let write = 0;
      for (let i = 0; i < active.length; i++) {
        const tw = active[i];
        if (tw && !tw.cancelled) active[write++] = tw;
      }
      active.length = write;
    },
    cancel(idOrTag) {
      for (const tw of active) {
        if (typeof idOrTag === 'number' ? tw.id === idOrTag : tw.tag === idOrTag) {
          tw.cancelled = true;
        }
      }
      let write = 0;
      for (let i = 0; i < active.length; i++) {
        const tw = active[i];
        if (tw && !tw.cancelled) active[write++] = tw;
      }
      active.length = write;
    },
    clear() {
      active.length = 0;
    },
    get activeCount() {
      return active.length;
    },
  };
}
