/**
 * Pure deterministic input-buffer, coyote/i-frame/cooldown timer, and combo-decay tracker.
 * Advance deterministically inside `stepWorld(world, input, ctx)` via `actions.step(ctx.dt)`.
 */

export interface ActionBufferOptions {
  readonly defaultWindowSec?: number;
}

export interface ActionBuffer {
  step(dt: number): void;
  buffer(action: string, windowSec?: number): void;
  hasBuffered(action: string): boolean;
  consume(action: string): boolean;
  setTimer(name: string, sec: number): void;
  remaining(name: string): number;
  active(name: string): boolean;
  ready(name: string): boolean;
  useCooldown(name: string, cooldownSec: number): boolean;
  hitCombo(windowSec: number): number;
  combo(): number;
  comboRemaining(): number;
  resetCombo(): void;
  reset(): void;
}

function tickMap(map: Map<string, number>, dt: number): void {
  for (const [key, rem] of map) {
    const next = rem - dt;
    if (next <= 0) {
      map.delete(key);
    } else {
      map.set(key, next);
    }
  }
}

export function createActionBuffer(opts?: ActionBufferOptions): ActionBuffer {
  const rawDefault = opts?.defaultWindowSec;
  const defaultWindowSec =
    typeof rawDefault === 'number' && Number.isFinite(rawDefault) && rawDefault > 0 ? rawDefault : 0.12;
  const buffers = new Map<string, number>();
  const timers = new Map<string, number>();
  let comboCount = 0;
  let comboTimer = 0;

  return {
    step(dt: number): void {
      if (!Number.isFinite(dt) || dt <= 0) return;
      tickMap(buffers, dt);
      tickMap(timers, dt);
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) {
          comboTimer = 0;
          comboCount = 0;
        }
      }
    },

    buffer(action: string, windowSec?: number): void {
      const win = windowSec ?? defaultWindowSec;
      if (!Number.isFinite(win) || win <= 0) {
        buffers.delete(action);
        return;
      }
      buffers.set(action, win);
    },

    hasBuffered(action: string): boolean {
      return (buffers.get(action) ?? 0) > 0;
    },

    consume(action: string): boolean {
      if ((buffers.get(action) ?? 0) <= 0) return false;
      buffers.delete(action);
      return true;
    },

    setTimer(name: string, sec: number): void {
      if (!Number.isFinite(sec) || sec <= 0) {
        timers.delete(name);
        return;
      }
      timers.set(name, sec);
    },

    remaining(name: string): number {
      return timers.get(name) ?? 0;
    },

    active(name: string): boolean {
      return (timers.get(name) ?? 0) > 0;
    },

    ready(name: string): boolean {
      return (timers.get(name) ?? 0) <= 0;
    },

    useCooldown(name: string, cooldownSec: number): boolean {
      if ((timers.get(name) ?? 0) > 0) return false;
      if (Number.isFinite(cooldownSec) && cooldownSec > 0) {
        timers.set(name, cooldownSec);
      }
      return true;
    },

    hitCombo(windowSec: number): number {
      comboCount += 1;
      comboTimer = Number.isFinite(windowSec) && windowSec > 0 ? windowSec : 0;
      return comboCount;
    },

    combo(): number {
      return comboCount;
    },

    comboRemaining(): number {
      return comboTimer;
    },

    resetCombo(): void {
      comboCount = 0;
      comboTimer = 0;
    },

    reset(): void {
      buffers.clear();
      timers.clear();
      comboCount = 0;
      comboTimer = 0;
    },
  };
}
