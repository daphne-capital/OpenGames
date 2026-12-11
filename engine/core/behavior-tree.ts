/**
 * Pure deterministic behavior tree runtime (`engine/core/behavior-tree.ts`).
 * Stateless reusable node definitions with per-tree `BtMemory` owned by `createBehaviorTree`
 * so static AI trees in `src/content/` can be shared safely across entities without state bleed.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

export type BtStatus = 'success' | 'failure' | 'running';
export type BtNodeKind = 'selector' | 'sequence' | 'parallel' | 'invert' | 'cooldown' | 'condition' | 'action';
export type BtParallelPolicy = 'require-all' | 'require-one';
export type BtCooldownTrigger = 'success' | 'settled';

export interface BtSlotState {
  runningIndex?: number; childStatuses?: BtStatus[]; remainingSec?: number; lastElapsedSec?: number; lastTickCount?: number;
}
export type BtMemory = Map<object, BtSlotState>;
export interface BtTickContext<TCtx> {
  readonly ctx: TCtx; readonly dt: number; readonly tickCount: number; readonly elapsedSec: number; readonly memory: BtMemory;
}
export interface BtNode<TCtx> {
  readonly kind: BtNodeKind; readonly name?: string; readonly children?: readonly BtNode<TCtx>[];
  tick(tick: BtTickContext<TCtx>): BtStatus;
  reset?(memory: BtMemory): void;
}
export interface BtCompositeOptions { readonly name?: string; readonly memory?: boolean; }
export interface BtParallelOptions { readonly name?: string; readonly successPolicy?: BtParallelPolicy; readonly failurePolicy?: BtParallelPolicy; }
export interface BtCooldownOptions { readonly name?: string; readonly trigger?: BtCooldownTrigger; readonly cooldownStatus?: BtStatus; }
export interface BehaviorTree<TCtx> {
  readonly root: BtNode<TCtx>; readonly status: BtStatus | null; readonly tickCount: number; readonly elapsedSec: number;
  tick(ctx: TCtx, dt?: number): BtStatus;
  reset(): void;
}

const EPS = 1e-9;
const nonNeg = (v: number | undefined, fallback = 0): number => (v !== undefined && Number.isFinite(v) && v > 0 ? v : fallback);
const resetNode = <TCtx>(node: BtNode<TCtx> | undefined, memory: BtMemory): void => { node?.reset?.(memory); };

function createComposite<TCtx>(
  kind: 'selector' | 'sequence', children: readonly BtNode<TCtx>[], options: BtCompositeOptions = {},
): BtNode<TCtx> {
  const list = [...children], useMemory = Boolean(options.memory);
  const cont: BtStatus = kind === 'selector' ? 'failure' : 'success';
  const stop: BtStatus = kind === 'selector' ? 'success' : 'failure';
  const node: BtNode<TCtx> = {
    kind, ...(options.name !== undefined ? { name: options.name } : {}), children: list,
    tick(tick: BtTickContext<TCtx>): BtStatus {
      if (list.length === 0) return cont;
      const prevIdx = tick.memory.get(node)?.runningIndex;
      const prevRunning = prevIdx !== undefined && prevIdx >= 0 && prevIdx < list.length ? prevIdx : -1;
      for (let i = useMemory && prevRunning >= 0 ? prevRunning : 0; i < list.length; i += 1) {
        const child = list[i]; if (!child) continue;
        const status = child.tick(tick);
        if (status === cont) continue;
        if (prevRunning > i) resetNode(list[prevRunning], tick.memory);
        if (status === 'running') { tick.memory.set(node, { runningIndex: i }); return 'running'; }
        tick.memory.delete(node); return stop;
      }
      tick.memory.delete(node); return cont;
    },
    reset(memory: BtMemory): void {
      const prevIdx = memory.get(node)?.runningIndex;
      memory.delete(node); if (prevIdx !== undefined) resetNode(list[prevIdx], memory);
    },
  };
  return node;
}

/** Fallback composite: succeeds on first succeeding child; reactive priority preemption by default. */
export const btSelector = <TCtx>(children: readonly BtNode<TCtx>[], options?: BtCompositeOptions): BtNode<TCtx> =>
  createComposite('selector', children, options);

/** Sequence composite: fails on first failing child; reactive by default or `memory: true` to resume. */
export const btSequence = <TCtx>(children: readonly BtNode<TCtx>[], options?: BtCompositeOptions): BtNode<TCtx> =>
  createComposite('sequence', children, options);

/** Parallel composite: ticks running children together and resets only still-running children on settlement. */
export function btParallel<TCtx>(children: readonly BtNode<TCtx>[], options: BtParallelOptions = {}): BtNode<TCtx> {
  const list = [...children], successPolicy = options.successPolicy ?? 'require-all', failurePolicy = options.failurePolicy ?? 'require-one';
  const resetRunning = (statuses: readonly BtStatus[], memory: BtMemory): void => {
    for (let i = 0; i < list.length; i += 1) if (statuses[i] === 'running') resetNode(list[i], memory);
  };
  const node: BtNode<TCtx> = {
    kind: 'parallel', ...(options.name !== undefined ? { name: options.name } : {}), children: list,
    tick(tick: BtTickContext<TCtx>): BtStatus {
      if (list.length === 0) return 'success';
      let statuses = tick.memory.get(node)?.childStatuses;
      if (!statuses || statuses.length !== list.length) {
        statuses = list.map(() => 'running'); tick.memory.set(node, { childStatuses: statuses });
      }
      let successes = 0, failures = 0, running = 0;
      for (let i = 0; i < list.length; i += 1) {
        const child = list[i]; if (!child) continue;
        let status = statuses[i] ?? 'running';
        if (status === 'running') { status = child.tick(tick); statuses[i] = status; }
        if (status === 'success') successes += 1; else if (status === 'failure') failures += 1; else running += 1;
      }
      const successMet = successPolicy === 'require-one' ? successes >= 1 : successes === list.length;
      const failureMet = failurePolicy === 'require-one' ? failures >= 1 : failures === list.length;
      const settled: BtStatus | null = failureMet ? 'failure' : successMet ? 'success' : running === 0 ? 'failure' : null;
      if (settled === null) return 'running';
      tick.memory.delete(node); resetRunning(statuses, tick.memory); return settled;
    },
    reset(memory: BtMemory): void {
      const statuses = memory.get(node)?.childStatuses;
      memory.delete(node); if (statuses) resetRunning(statuses, memory);
    },
  };
  return node;
}

/** Decorator: swaps `'success'` and `'failure'`, passing `'running'` through unchanged. */
export function btInvert<TCtx>(child: BtNode<TCtx>, name?: string): BtNode<TCtx> {
  return {
    kind: 'invert', ...(name !== undefined ? { name } : {}), children: [child],
    tick(tick: BtTickContext<TCtx>): BtStatus {
      const s = child.tick(tick); return s === 'running' ? 'running' : s === 'success' ? 'failure' : 'success';
    },
    reset(memory: BtMemory): void { resetNode(child, memory); },
  };
}

/** Decorator: gates `child` for `durationSec` after `'success'` (default) or `'settled'`. */
export function btCooldown<TCtx>(child: BtNode<TCtx>, durationSec: number, options: BtCooldownOptions = {}): BtNode<TCtx> {
  const duration = nonNeg(durationSec, 0), trigger: BtCooldownTrigger = options.trigger ?? 'success';
  const cooldownStatus: BtStatus = options.cooldownStatus ?? 'failure';
  const node: BtNode<TCtx> = {
    kind: 'cooldown', ...(options.name !== undefined ? { name: options.name } : {}), children: [child],
    tick(tick: BtTickContext<TCtx>): BtStatus {
      const slot = tick.memory.get(node);
      if (slot?.remainingSec !== undefined && slot.remainingSec > EPS) {
        if (slot.lastTickCount !== tick.tickCount) {
          const elapsedDelta = Math.max(0, tick.elapsedSec - (slot.lastElapsedSec ?? tick.elapsedSec));
          slot.remainingSec = Math.max(0, slot.remainingSec - (elapsedDelta > 0 ? elapsedDelta : tick.dt));
          slot.lastElapsedSec = tick.elapsedSec; slot.lastTickCount = tick.tickCount;
        }
        if (slot.remainingSec > EPS) return cooldownStatus;
        tick.memory.delete(node);
      }
      const status = child.tick(tick);
      if (duration > EPS && (trigger === 'settled' ? status !== 'running' : status === 'success')) {
        tick.memory.set(node, { remainingSec: duration, lastElapsedSec: tick.elapsedSec, lastTickCount: tick.tickCount });
      }
      return status;
    },
    reset(memory: BtMemory): void { memory.delete(node); resetNode(child, memory); },
  };
  return node;
}

/** Leaf condition: returns `'success'` when `predicate` is truthy, otherwise `'failure'`. */
export function btCondition<TCtx>(predicate: (ctx: TCtx, tick: BtTickContext<TCtx>) => boolean, name?: string): BtNode<TCtx> {
  return { kind: 'condition', ...(name !== undefined ? { name } : {}), tick: (t) => (predicate(t.ctx, t) ? 'success' : 'failure') };
}

/** Leaf action: executes `run(ctx, dt, tick)` and returns its `BtStatus`. */
export function btAction<TCtx>(run: (ctx: TCtx, dt: number, tick: BtTickContext<TCtx>) => BtStatus, name?: string): BtNode<TCtx> {
  return { kind: 'action', ...(name !== undefined ? { name } : {}), tick: (t) => run(t.ctx, t.dt, t) };
}

/** Create an isolated stateful runner bound to a reusable stateless `root` tree definition. */
export function createBehaviorTree<TCtx>(root: BtNode<TCtx>): BehaviorTree<TCtx> {
  const memory: BtMemory = new Map<object, BtSlotState>();
  let status: BtStatus | null = null, tickCount = 0, elapsedSec = 0;
  return {
    root,
    get status() { return status; },
    get tickCount() { return tickCount; },
    get elapsedSec() { return elapsedSec; },
    tick(ctx: TCtx, dt = 0): BtStatus {
      const safeDt = nonNeg(dt, 0);
      tickCount += 1; elapsedSec += safeDt;
      status = root.tick({ ctx, dt: safeDt, tickCount, elapsedSec, memory });
      return status;
    },
    reset(): void {
      resetNode(root, memory); memory.clear(); status = null; tickCount = 0; elapsedSec = 0;
    },
  };
}
