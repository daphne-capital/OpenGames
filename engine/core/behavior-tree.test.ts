import assert from 'node:assert/strict';
import test from 'node:test';

import {
  btAction,
  btCondition,
  btCooldown,
  btInvert,
  btParallel,
  btSelector,
  btSequence,
  createBehaviorTree,
  type BtMemory,
  type BtNode,
  type BtStatus,
  type BtTickContext,
} from './behavior-tree.ts';

function approx(actual: number, expected: number, eps = 1e-6): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

function spyNode<TCtx>(
  fn: (tick: BtTickContext<TCtx>) => BtStatus,
  name = 'spy',
): { readonly node: BtNode<TCtx>; ticks: number; resets: number } {
  const rec = {
    ticks: 0,
    resets: 0,
    node: {
      kind: 'action' as const,
      name,
      tick(tick: BtTickContext<TCtx>): BtStatus {
        rec.ticks += 1;
        return fn(tick);
      },
      reset(_memory: BtMemory): void {
        rec.resets += 1;
      },
    },
  };
  return rec;
}

test('createBehaviorTree, btCondition & btAction: lifecycle, dt clamping, tickContext, and reset', () => {
  interface Ctx { ready: boolean; dtSum: number; lastTick: number; lastElapsed: number }
  const root = btSequence<Ctx>([
    btCondition((c) => c.ready, 'isReady'),
    btAction((c, dt, tick) => {
      c.dtSum += dt;
      c.lastTick = tick.tickCount;
      c.lastElapsed = tick.elapsedSec;
      return 'success';
    }, 'work'),
  ], { name: 'rootSeq' });

  const tree = createBehaviorTree(root);
  assert.equal(tree.root, root);
  assert.equal(tree.status, null);
  assert.equal(tree.tickCount, 0);
  assert.equal(tree.elapsedSec, 0);

  const ctx: Ctx = { ready: false, dtSum: 0, lastTick: 0, lastElapsed: 0 };
  assert.equal(tree.tick(ctx, 0.25), 'failure');
  assert.equal(tree.status, 'failure');
  assert.equal(tree.tickCount, 1);
  approx(tree.elapsedSec, 0.25);
  assert.equal(ctx.dtSum, 0);

  // Negative, NaN, and Infinity dt are clamped safely to 0
  ctx.ready = true;
  assert.equal(tree.tick(ctx, -5), 'success');
  assert.equal(tree.tick(ctx, Number.NaN), 'success');
  assert.equal(tree.tick(ctx, Number.POSITIVE_INFINITY), 'success');
  assert.equal(tree.tickCount, 4);
  approx(tree.elapsedSec, 0.25);
  approx(ctx.dtSum, 0);

  assert.equal(tree.tick(ctx, 0.5), 'success');
  assert.equal(ctx.lastTick, 5);
  approx(ctx.lastElapsed, 0.75);
  approx(ctx.dtSum, 0.5);

  tree.reset();
  assert.equal(tree.status, null);
  assert.equal(tree.tickCount, 0);
  assert.equal(tree.elapsedSec, 0);
});

test('btSelector: empty, reactive priority preemption with branch reset, and memory resume', () => {
  assert.equal(createBehaviorTree(btSelector([])).tick(undefined, 0.1), 'failure');

  interface Ctx { danger: boolean; patrolDone: boolean }
  const flee = spyNode<Ctx>((t) => (t.ctx.danger ? 'running' : 'failure'), 'flee');
  const patrolStep = spyNode<Ctx>((t) => (t.ctx.patrolDone ? 'success' : 'running'), 'patrolStep');
  const patrol = btSequence<Ctx>([btCondition(() => true), patrolStep.node], { memory: true, name: 'patrol' });

  // Reactive selector (default memory: false): higher-priority flee preempts running patrol and resets it
  const reactiveTree = createBehaviorTree(btSelector<Ctx>([flee.node, patrol], { name: 'root' }));
  const ctx: Ctx = { danger: false, patrolDone: false };

  assert.equal(reactiveTree.tick(ctx, 0.1), 'running');
  assert.equal(flee.ticks, 1);
  assert.equal(patrolStep.ticks, 1);
  assert.equal(patrolStep.resets, 0);

  // Danger appears -> flee preempts patrol -> patrolStep receives reset()
  ctx.danger = true;
  assert.equal(reactiveTree.tick(ctx, 0.1), 'running');
  assert.equal(flee.ticks, 2);
  assert.equal(patrolStep.ticks, 1);
  assert.equal(patrolStep.resets, 1);

  // Danger clears -> flee fails naturally (not preempted), patrol resumes cleanly
  ctx.danger = false;
  ctx.patrolDone = true;
  assert.equal(reactiveTree.tick(ctx, 0.1), 'success');
  assert.equal(flee.resets, 0);
  assert.equal(patrolStep.ticks, 2);

  // Selector with memory: true skips earlier children while a later child is running
  const first = spyNode<Ctx>((t) => (t.ctx.danger ? 'success' : 'failure'), 'first');
  const second = spyNode<Ctx>((t) => (t.ctx.patrolDone ? 'failure' : 'running'), 'second');
  const third = spyNode<Ctx>(() => 'success', 'third');
  const memTree = createBehaviorTree(btSelector<Ctx>([first.node, second.node, third.node], { memory: true }));

  ctx.danger = false;
  ctx.patrolDone = false;
  assert.equal(memTree.tick(ctx, 0.1), 'running');
  assert.equal(first.ticks, 1);
  assert.equal(second.ticks, 1);

  // Even though first would now succeed, memory selector resumes at second
  ctx.danger = true;
  assert.equal(memTree.tick(ctx, 0.1), 'running');
  assert.equal(first.ticks, 1);
  assert.equal(second.ticks, 2);

  // Second fails -> falls through to third -> succeeds -> next tick restarts at first
  ctx.patrolDone = true;
  assert.equal(memTree.tick(ctx, 0.1), 'success');
  assert.equal(third.ticks, 1);
  assert.equal(memTree.tick(ctx, 0.1), 'success');
  assert.equal(first.ticks, 2);
});

test('btSequence: empty, reactive guard abort, memory resume, and cooldown survival on natural advance', () => {
  assert.equal(createBehaviorTree(btSequence([])).tick(undefined, 0.1), 'success');

  interface Ctx { inRange: boolean; chargeTicks: number }
  const windup = spyNode<Ctx>((t) => {
    t.ctx.chargeTicks += 1;
    return t.ctx.chargeTicks >= 2 ? 'success' : 'running';
  }, 'windup');
  const reactiveSeq = createBehaviorTree(btSequence<Ctx>([
    btCondition((c) => c.inRange, 'inRange'),
    windup.node,
  ]));

  const ctx: Ctx = { inRange: true, chargeTicks: 0 };
  assert.equal(reactiveSeq.tick(ctx, 0.1), 'running');
  assert.equal(windup.resets, 0);

  // Target leaves range -> guard fails -> running windup is aborted via reset()
  ctx.inRange = false;
  assert.equal(reactiveSeq.tick(ctx, 0.1), 'failure');
  assert.equal(windup.resets, 1);

  // Memory sequence skips already-completed step 0 while step 1 is running
  let step0Calls = 0;
  let step1Done = false;
  const memSeq = createBehaviorTree(btSequence<void>([
    btAction(() => { step0Calls += 1; return 'success'; }),
    btAction(() => (step1Done ? 'success' : 'running')),
    btAction(() => 'success'),
  ], { memory: true }));

  assert.equal(memSeq.tick(undefined, 0.1), 'running');
  assert.equal(step0Calls, 1);
  assert.equal(memSeq.tick(undefined, 0.1), 'running');
  assert.equal(step0Calls, 1);
  step1Done = true;
  assert.equal(memSeq.tick(undefined, 0.1), 'success');
  assert.equal(step0Calls, 1);
  assert.equal(memSeq.tick(undefined, 0.1), 'success');
  assert.equal(step0Calls, 2);

  // Natural advancement in reactive sequence does NOT wipe a settled child's cooldown
  let castCalls = 0;
  let followThroughDone = false;
  const seqWithCd = createBehaviorTree(btSequence<void>([
    btCooldown(btAction(() => { castCalls += 1; return 'success'; }), 2.0),
    btAction(() => (followThroughDone ? 'success' : 'running')),
  ]));
  assert.equal(seqWithCd.tick(undefined, 0.5), 'running');
  assert.equal(castCalls, 1);
  // Next tick: cooldown fails (still 1.5s left), aborting followThrough, and cast wasn't re-invoked
  assert.equal(seqWithCd.tick(undefined, 0.5), 'failure');
  assert.equal(castCalls, 1);
});

test('btParallel: policies, mixed settlement, and sibling cooldown survival on settlement & preemption', () => {
  assert.equal(createBehaviorTree(btParallel([])).tick(undefined, 0.1), 'success');

  // Default (require-all success, require-one failure): settled children are not re-ticked while sibling runs
  let aRuns = 0;
  let bTicks = 0;
  let bResult: BtStatus = 'running';
  const defTree = createBehaviorTree(btParallel<void>([
    btAction(() => { aRuns += 1; return 'success'; }),
    btAction(() => { bTicks += 1; return bResult; }),
  ]));

  assert.equal(defTree.tick(undefined, 0.1), 'running');
  assert.equal(aRuns, 1);
  assert.equal(bTicks, 1);
  assert.equal(defTree.tick(undefined, 0.1), 'running');
  assert.equal(aRuns, 1); // already succeeded in this parallel run
  assert.equal(bTicks, 2);
  bResult = 'success';
  assert.equal(defTree.tick(undefined, 0.1), 'success');
  assert.equal(aRuns, 1);
  assert.equal(bTicks, 3);

  // Race (require-one success, require-all failure): resets ONLY still-running sibling so cooldown survives!
  let pulseCalls = 0;
  const pulseWithCd = btCooldown<void>(btAction(() => { pulseCalls += 1; return 'success'; }), 1.0);
  const channel = spyNode<void>(() => 'running', 'channel');
  const raceTree = createBehaviorTree(btParallel<void>([pulseWithCd, channel.node], {
    successPolicy: 'require-one',
    failurePolicy: 'require-all',
  }));

  // Tick 1: pulse succeeds (starts 1.0s cooldown), channel is still running -> parallel succeeds & resets ONLY channel
  assert.equal(raceTree.tick(undefined, 0.1), 'success');
  assert.equal(pulseCalls, 1);
  assert.equal(channel.resets, 1);

  // Tick 2 (dt=0.4): pulse is STILL on cooldown (returns failure), channel runs -> parallel keeps running (not all failed)
  assert.equal(raceTree.tick(undefined, 0.4), 'running');
  assert.equal(pulseCalls, 1);

  // Tick 3 (dt=0.6): total 1.0s elapsed -> still inside previous parallel run where child 0 already failed, wait until settle:
  // Verify require-all + require-all mixed result settles to 'failure' instead of hanging forever
  const waitAll = createBehaviorTree(btParallel<void>([
    btAction(() => 'success'),
    btAction(() => 'failure'),
  ], { successPolicy: 'require-all', failurePolicy: 'require-all' }));
  assert.equal(waitAll.tick(undefined, 0.1), 'failure');

  // Verify require-one + require-one deterministic failure-wins tie-break on simultaneous success & failure
  const tieRace = createBehaviorTree(btParallel<void>([
    btAction(() => 'success'),
    btAction(() => 'failure'),
  ], { successPolicy: 'require-one', failurePolicy: 'require-one' }));
  assert.equal(tieRace.tick(undefined, 0.1), 'failure');

  // Preempting a running parallel resets only still-running children, preserving settled sibling cooldown
  let shotCount = 0;
  let preempt = false;
  const cdShot = btCooldown<void>(btAction(() => { shotCount += 1; return 'success'; }), 2.0);
  const mover = spyNode<void>(() => 'running', 'mover');
  const outer = createBehaviorTree(btSelector<void>([
    btCondition(() => preempt),
    btParallel<void>([cdShot, mover.node]),
  ]));
  assert.equal(outer.tick(undefined, 0.2), 'running');
  assert.equal(shotCount, 1);
  assert.equal(mover.resets, 0);
  preempt = true;
  assert.equal(outer.tick(undefined, 0.2), 'success');
  assert.equal(mover.resets, 1);
  preempt = false;
  // 0.4s elapsed since shot (< 2.0s) -> cooldown survived preemption and returns failure -> parallel fails immediately!
  assert.equal(outer.tick(undefined, 0.2), 'failure');
  assert.equal(shotCount, 1);
});

test('btInvert & btCooldown: inversion, success vs settled triggers, cooldownStatus, skipped-tick countdown, and edge cases', () => {
  // btInvert swaps success/failure, preserves running, and forwards reset
  let status: BtStatus = 'success';
  const inner = spyNode<void>(() => status, 'inner');
  const invTree = createBehaviorTree(btInvert(inner.node, 'inv'));
  assert.equal(invTree.tick(undefined, 0.1), 'failure');
  status = 'failure';
  assert.equal(invTree.tick(undefined, 0.1), 'success');
  status = 'running';
  assert.equal(invTree.tick(undefined, 0.1), 'running');
  invTree.reset();
  assert.equal(inner.resets, 1);

  // btCooldown default trigger='success', cooldownStatus='failure'
  let fireCount = 0;
  let fireStatus: BtStatus = 'running';
  const cdTree = createBehaviorTree(btCooldown<void>(btAction(() => {
    fireCount += 1;
    return fireStatus;
  }), 1.0));

  // Running and failure do NOT trigger cooldown under default trigger='success'
  assert.equal(cdTree.tick(undefined, 0.2), 'running');
  fireStatus = 'failure';
  assert.equal(cdTree.tick(undefined, 0.2), 'failure');
  fireStatus = 'success';
  assert.equal(cdTree.tick(undefined, 0.2), 'success');
  assert.equal(fireCount, 3);

  // Now on 1.0s cooldown: 0.4s + 0.4s = 0.8s still blocked; +0.2s = 1.0s expires and runs immediately
  assert.equal(cdTree.tick(undefined, 0.4), 'failure');
  assert.equal(cdTree.tick(undefined, 0.4), 'failure');
  assert.equal(fireCount, 3);
  assert.equal(cdTree.tick(undefined, 0.2), 'success');
  assert.equal(fireCount, 4);

  // reset() clears active cooldown immediately
  cdTree.reset();
  assert.equal(cdTree.tick(undefined, 0.05), 'success');
  assert.equal(fireCount, 5);

  // trigger='settled' with custom cooldownStatus='success' arms cooldown even on failure
  let settledRuns = 0;
  const settledTree = createBehaviorTree(btCooldown<void>(
    btAction(() => { settledRuns += 1; return 'failure'; }),
    0.5,
    { trigger: 'settled', cooldownStatus: 'success' },
  ));
  assert.equal(settledTree.tick(undefined, 0.1), 'failure');
  assert.equal(settledTree.tick(undefined, 0.2), 'success'); // gated, returns custom cooldownStatus
  assert.equal(settledRuns, 1);
  assert.equal(settledTree.tick(undefined, 0.3), 'failure'); // 0.5s elapsed, runs child again
  assert.equal(settledRuns, 2);

  // Cooldown counts down across skipped ticks when higher-priority branch runs
  let skipCount = 0;
  let blockBranch = false;
  const skipTree = createBehaviorTree(btSelector<void>([
    btCondition(() => blockBranch),
    btCooldown(btAction(() => { skipCount += 1; return 'success'; }), 1.0),
  ]));
  assert.equal(skipTree.tick(undefined, 0.1), 'success');
  assert.equal(skipCount, 1);
  blockBranch = true;
  assert.equal(skipTree.tick(undefined, 0.6), 'success');
  assert.equal(skipTree.tick(undefined, 0.5), 'success');
  blockBranch = false;
  assert.equal(skipTree.tick(undefined, 0.1), 'success'); // 1.2s elapsed > 1.0s cooldown -> ready!
  assert.equal(skipCount, 2);

  // Zero / negative / NaN cooldown durations never block
  let zeroRuns = 0;
  const zeroCd = createBehaviorTree(btCooldown<void>(btAction(() => { zeroRuns += 1; return 'success'; }), 0));
  assert.equal(zeroCd.tick(undefined, 0.1), 'success');
  assert.equal(zeroCd.tick(undefined, 0.1), 'success');
  assert.equal(zeroRuns, 2);
});

test('shared stateless tree definition: zero cross-agent state bleed and deterministic replay', () => {
  interface AgentCtx { id: string; hp: number; dist: number; log: string[] }

  const SHARED_AI: BtNode<AgentCtx> = btSelector<AgentCtx>([
    btSequence<AgentCtx>([
      btCondition((a) => a.hp <= 20),
      btAction((a) => { a.log.push(`${a.id}:flee`); return 'running'; }),
    ], { name: 'fleeBranch' }),
    btSequence<AgentCtx>([
      btCondition((a) => a.dist <= 30),
      btCooldown(btAction((a) => { a.log.push(`${a.id}:strike`); return 'success'; }), 1.0),
    ], { name: 'attackBranch' }),
    btAction((a) => { a.log.push(`${a.id}:chase`); return 'running'; }),
  ], { name: 'enemyRoot' });

  const treeA = createBehaviorTree(SHARED_AI);
  const treeB = createBehaviorTree(SHARED_AI);
  const agentA: AgentCtx = { id: 'A', hp: 100, dist: 20, log: [] };
  const agentB: AgentCtx = { id: 'B', hp: 100, dist: 20, log: [] };

  // Agent A strikes on tick 1 (enters 1.0s cooldown); Agent B hasn't ticked yet
  assert.equal(treeA.tick(agentA, 0.1), 'success');
  assert.equal(treeA.tick(agentA, 0.3), 'running'); // on cooldown -> falls back to chase

  // Agent B MUST still strike on its first tick (no cooldown bleed from Agent A!)
  assert.equal(treeB.tick(agentB, 0.1), 'success');
  assert.equal(treeB.tick(agentB, 0.3), 'running');

  // Agent A drops to low HP and flees; Agent B waits out cooldown and strikes again
  agentA.hp = 10;
  assert.equal(treeA.tick(agentA, 0.7), 'running');
  assert.equal(treeB.tick(agentB, 0.7), 'success');

  assert.deepEqual(agentA.log, ['A:strike', 'A:chase', 'A:flee']);
  assert.deepEqual(agentB.log, ['B:strike', 'B:chase', 'B:strike']);
  assert.equal(treeA.tickCount, 3);
  assert.equal(treeB.tickCount, 3);
  approx(treeA.elapsedSec, 1.1);
  approx(treeB.elapsedSec, 1.1);
});
