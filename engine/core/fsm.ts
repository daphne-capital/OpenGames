/**
 * Pure deterministic finite-state machine, easing curves, and damped spring math.
 * Safe inside `src/sim/` for boss phases, turn pipelines, card flights, cutscenes, and UI polish.
 */

export interface FsmStateHooks<TState extends string, TCtx> {
  readonly onEnter?: (ctx: TCtx, prev: TState | null) => void;
  readonly onStep?: (ctx: TCtx, dt: number, stateTime: number) => TState | void;
  readonly onExit?: (ctx: TCtx, next: TState) => void;
}

export interface FsmController<TState extends string, TCtx = void> {
  readonly state: TState;
  readonly prevState: TState | null;
  readonly timeInState: number;
  readonly transitions: number;
  enter(next: TState, ctx: TCtx): void;
  step(dt: number, ctx: TCtx): TState;
  is(state: TState): boolean;
}

export function createFsm<TState extends string, TCtx = void>(
  initial: TState,
  hooks: Partial<Record<TState, FsmStateHooks<TState, TCtx>>> = {},
): FsmController<TState, TCtx> {
  let state: TState = initial;
  let prevState: TState | null = null;
  let timeInState = 0;
  let transitions = 0;

  const enter = (next: TState, ctx: TCtx): void => {
    if (next === state) return;
    hooks[state]?.onExit?.(ctx, next);
    prevState = state;
    state = next;
    timeInState = 0;
    transitions += 1;
    hooks[state]?.onEnter?.(ctx, prevState);
  };

  return {
    get state() {
      return state;
    },
    get prevState() {
      return prevState;
    },
    get timeInState() {
      return timeInState;
    },
    get transitions() {
      return transitions;
    },
    enter,
    step(dt: number, ctx: TCtx): TState {
      timeInState += Math.max(0, dt);
      const next = hooks[state]?.onStep?.(ctx, dt, timeInState);
      if (next && next !== state) enter(next, ctx);
      return state;
    },
    is(target: TState): boolean {
      return state === target;
    },
  };
}

const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);

export function easeInQuad(t: number): number {
  const u = clamp01(t);
  return u * u;
}

export function easeOutQuad(t: number): number {
  const u = clamp01(t);
  return 1 - (1 - u) * (1 - u);
}

export function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeOutBack(t: number, overshoot = 1.70158): number {
  const u = clamp01(t) - 1;
  return 1 + (overshoot + 1) * u * u * u + overshoot * u * u;
}

export function easeOutElastic(t: number): number {
  const u = clamp01(t);
  if (u === 0 || u === 1) return u;
  return Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
}

export interface SpringState {
  value: number;
  velocity: number;
}

/** Deterministic critically/under-damped spring step (`dt` in seconds). */
export function springStep(
  state: SpringState,
  target: number,
  dt: number,
  stiffness = 180,
  damping = 18,
): SpringState {
  const safeDt = Math.min(0.05, Math.max(0, dt));
  const force = (target - state.value) * stiffness;
  const accel = force - state.velocity * damping;
  state.velocity += accel * safeDt;
  state.value += state.velocity * safeDt;
  return state;
}
