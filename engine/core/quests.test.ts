import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createQuestTracker,
  type QuestEvent,
  type QuestObjectiveSpec,
  type QuestSnapshot,
  type QuestSpec,
  type QuestState,
  type QuestStatus,
  type QuestTracker,
} from './quests.ts';

interface TestReward {
  readonly gold: number;
  readonly item?: string;
}

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. initial status, prerequisite gating, activate, listByStatus, and defensive cloning', () => {
  const objA: QuestObjectiveSpec = { id: 'talk', description: 'Speak to the scout', target: 1 };
  const specs: readonly QuestSpec<TestReward>[] = [
    { id: '', title: 'Ignored Empty', objectives: [objA] },
    { id: 'q1', title: 'First Watch', description: 'Report in', objectives: [objA], tags: ['main', 'intro', 'main'], reward: { gold: 25 } },
    { id: 'q1', title: 'Duplicate Ignored', objectives: [objA] },
    { id: 'q2', title: 'Locked Followup', prerequisites: ['q1'], objectives: [{ id: 'go', description: 'Enter woods' }], reward: { gold: 50 } },
    { id: 'q3', title: 'Auto Start', autoActivate: true, objectives: [{ id: 'ping', description: 'Check beacon' }] },
  ];

  const statuses: readonly QuestStatus[] = ['locked', 'available', 'active', 'completed', 'failed'];
  assert.equal(statuses.length, 5);

  const tracker: QuestTracker<TestReward> = createQuestTracker(specs);
  assert.equal(tracker.list().length, 3);
  assert.equal(tracker.getStatus('q1'), 'available');
  assert.equal(tracker.getStatus('q2'), 'locked');
  assert.equal(tracker.getStatus('q3'), 'active');
  assert.equal(tracker.getStatus('missing'), null);
  assert.equal(tracker.get('missing'), null);

  assert.equal(tracker.canActivate('q1'), true);
  assert.equal(tracker.canActivate('q2'), false);
  assert.equal(tracker.canActivate('q3'), false);

  assert.deepEqual(tracker.listByStatus('available').map((q) => q.id), ['q1']);
  assert.deepEqual(tracker.listByStatus('locked').map((q) => q.id), ['q2']);
  assert.deepEqual(tracker.listByStatus('active').map((q) => q.id), ['q3']);

  // Cannot activate locked or already active quests
  assert.equal(tracker.activate('q2'), false);
  assert.equal(tracker.activate('q3'), false);
  assert.equal(tracker.activate('q1'), true);
  assert.equal(tracker.getStatus('q1'), 'active');
  assert.equal(tracker.activate('q1'), false);

  // Defensive clone verification
  const q1State: QuestState<TestReward> | null = tracker.get('q1');
  assert.ok(q1State);
  assert.deepEqual(q1State.tags, ['main', 'intro']);
  (q1State.tags as string[]).push('hacked');
  assert.deepEqual(tracker.get('q1')?.tags, ['main', 'intro']);
});

test('2. parallel objectives, clamped integer progress, optional steps, rewards, and callbacks', () => {
  const completedLog: Array<{ id: string; reward: TestReward | undefined }> = [];
  const eventLog: QuestEvent<TestReward>[] = [];

  const tracker = createQuestTracker<TestReward>(
    [
      {
        id: 'harvest',
        title: 'Winter Provisions',
        objectives: [
          { id: 'wood', description: 'Chop logs', target: 5 },
          { id: 'berries', description: 'Gather berries', target: 3 },
          { id: 'bonus', description: 'Find rare herb', target: 1, optional: true },
        ],
        reward: { gold: 120, item: 'lantern' },
      },
    ],
    {
      onComplete: (state, reward) => completedLog.push({ id: state.id, reward }),
      onEvent: (ev) => eventLog.push(ev),
    },
  );

  // Cannot advance before activation
  assert.equal(tracker.advanceObjective('harvest', 'wood', 1), false);
  assert.equal(tracker.activate('harvest'), true);

  // Invalid or zero deltas are rejected
  assert.equal(tracker.advanceObjective('harvest', 'wood', 0), false);
  assert.equal(tracker.advanceObjective('harvest', 'wood', Number.NaN), false);
  assert.equal(tracker.advanceObjective('harvest', 'wood', Number.POSITIVE_INFINITY), false);
  assert.equal(tracker.advanceObjective('harvest', 'wood', 0.9), false);
  assert.equal(tracker.advanceObjective('harvest', 'missing', 1), false);

  // Integer truncation and clamping [0, target]
  assert.equal(tracker.advanceObjective('harvest', 'wood', 2.8), true);
  assert.equal(tracker.get('harvest')?.objectives[0]?.progress, 2);

  assert.equal(tracker.advanceObjective('harvest', 'wood', -5), true);
  assert.equal(tracker.get('harvest')?.objectives[0]?.progress, 0);
  assert.equal(tracker.advanceObjective('harvest', 'wood', -1), false); // already 0

  assert.equal(tracker.advanceObjective('harvest', 'wood', 99), true);
  assert.equal(tracker.get('harvest')?.objectives[0]?.progress, 5);
  assert.equal(tracker.get('harvest')?.objectives[0]?.completed, true);
  assert.equal(tracker.advanceObjective('harvest', 'wood', 1), false); // already clamped at target

  // Completing required objectives completes quest even without optional objective
  assert.equal(tracker.getStatus('harvest'), 'active');
  assert.equal(tracker.advanceObjective('harvest', 'berries', 3), true);
  assert.equal(tracker.getStatus('harvest'), 'completed');

  assert.deepEqual(completedLog, [{ id: 'harvest', reward: { gold: 120, item: 'lantern' } }]);
  assert.equal(eventLog.at(-1)?.kind, 'completed');
  assert.deepEqual(eventLog.at(-1)?.reward, { gold: 120, item: 'lantern' });

  // Further advances on completed quest are rejected
  assert.equal(tracker.advanceObjective('harvest', 'bonus', 1), false);
});

test('3. sequential objectives enforce order, allow skipping optional steps, and resist event double-advance', () => {
  const tracker = createQuestTracker([
    {
      id: 'heist',
      title: 'Vault Heist',
      sequential: true,
      autoActivate: true,
      objectives: [
        { id: 's1', description: 'Disable outer lock', target: 1, eventKey: 'pick_lock' },
        { id: 'opt', description: 'Steal ledger', target: 1, optional: true, eventKey: 'loot_ledger' },
        { id: 's2', description: 'Disable inner lock', target: 2, eventKey: 'pick_lock' },
      ],
    },
  ]);

  // Later required and optional steps are blocked until s1 completes
  assert.equal(tracker.advanceObjective('heist', 's2', 1), false);
  assert.equal(tracker.advanceObjective('heist', 'opt', 1), false);

  // One pick_lock event completes s1 ONLY — does not bleed into s2
  const ev1 = tracker.recordEvent('pick_lock', 1);
  assert.deepEqual(ev1.map((e) => `${e.kind}:${e.objectiveId ?? ''}`), ['progress:s1', 'objectiveCompleted:s1']);
  assert.equal(tracker.get('heist')?.objectives[0]?.completed, true);
  assert.equal(tracker.get('heist')?.objectives[2]?.progress, 0);

  // s2 is now unlocked even though opt is incomplete
  const ev2 = tracker.recordEvent('pick_lock', 2);
  assert.equal(tracker.getStatus('heist'), 'completed');
  assert.ok(ev2.some((e) => e.kind === 'completed' && e.questId === 'heist'));
});

test('4. prerequisite chains, multi-prereq gating, auto-unlock, and recordEvent broadcast isolation', () => {
  const events: string[] = [];
  const tracker = createQuestTracker(
    [
      { id: 'a', title: 'Slime Hunt A', autoActivate: true, objectives: [{ id: 'k', description: 'Kill 1 slime', target: 1, eventKey: 'kill_slime' }] },
      { id: 'b', title: 'Slime Hunt B', autoActivate: true, objectives: [{ id: 'k', description: 'Kill 2 slimes', target: 2, eventKey: 'kill_slime' }] },
      { id: 'c', title: 'Slime King', prerequisites: ['a', 'b'], autoActivate: true, objectives: [{ id: 'k', description: 'Kill boss', target: 1, eventKey: 'kill_slime' }] },
      { id: 'd', title: 'Victory Lap', prerequisites: ['c'], objectives: [{ id: 'talk', description: 'Report victory' }] },
    ],
    { onEvent: (ev) => events.push(`${ev.kind}:${ev.questId}`) },
  );

  // Event #1 completes 'a' and advances 'b' to 1/2; 'c' stays locked because 'b' is still active
  tracker.recordEvent('kill_slime', 1);
  assert.equal(tracker.getStatus('a'), 'completed');
  assert.equal(tracker.getStatus('b'), 'active');
  assert.equal(tracker.get('b')?.objectives[0]?.progress, 1);
  assert.equal(tracker.getStatus('c'), 'locked');

  // Event #2 completes 'b' -> auto-unlocks & auto-activates 'c' WITHOUT advancing 'c' from this same event
  tracker.recordEvent('kill_slime', 1);
  assert.equal(tracker.getStatus('b'), 'completed');
  assert.equal(tracker.getStatus('c'), 'active');
  assert.equal(tracker.get('c')?.objectives[0]?.progress, 0);
  assert.equal(tracker.getStatus('d'), 'locked');

  // Event #3 completes 'c' -> unlocks 'd' as 'available' (not autoActivate)
  tracker.recordEvent('kill_slime', 1);
  assert.equal(tracker.getStatus('c'), 'completed');
  assert.equal(tracker.getStatus('d'), 'available');
  assert.ok(events.includes('unlocked:c'));
  assert.ok(events.includes('activated:c'));
  assert.ok(events.includes('unlocked:d'));
  assert.ok(!events.includes('activated:d'));
});

test('5. abandon resets progress/timer to available and explicit fail triggers onFail', () => {
  const failed: Array<{ id: string; reason?: string }> = [];
  const tracker = createQuestTracker(
    [
      { id: 'escort', title: 'Escort Caravan', timeLimitSec: 30, objectives: [{ id: 'miles', description: 'Travel', target: 4 }] },
    ],
    { onFail: (st, reason) => failed.push({ id: st.id, reason }) },
  );

  assert.equal(tracker.abandon('escort'), false);
  assert.equal(tracker.fail('escort', 'too early'), false);

  assert.equal(tracker.activate('escort'), true);
  tracker.advanceObjective('escort', 'miles', 2);
  tracker.step(10);
  approx(tracker.get('escort')?.remainingSec ?? 0, 20);

  // Abandon returns quest to available with clean progress and timer
  assert.equal(tracker.abandon('escort'), true);
  assert.equal(tracker.getStatus('escort'), 'available');
  assert.equal(tracker.get('escort')?.objectives[0]?.progress, 0);
  approx(tracker.get('escort')?.remainingSec ?? 0, 30);

  // Re-activate and explicitly fail
  assert.equal(tracker.activate('escort'), true);
  assert.equal(tracker.fail('escort', 'caravan_destroyed'), true);
  assert.equal(tracker.getStatus('escort'), 'failed');
  assert.equal(tracker.get('escort')?.failReason, 'caravan_destroyed');
  assert.deepEqual(failed, [{ id: 'escort', reason: 'caravan_destroyed' }]);

  // Terminal failed state rejects re-activate, advance, fail, and abandon
  assert.equal(tracker.activate('escort'), false);
  assert.equal(tracker.advanceObjective('escort', 'miles', 1), false);
  assert.equal(tracker.fail('escort', 'again'), false);
  assert.equal(tracker.abandon('escort'), false);
});

test('6. deterministic step(dt) quest timers, float drift tolerance, and re-entrant callback safety', () => {
  let trackerRef: QuestTracker | null = null;
  const fails: string[] = [];

  const tracker = createQuestTracker(
    [
      { id: 'bomb', title: 'Defuse Bomb', timeLimitSec: 1.0, autoActivate: true, objectives: [{ id: 'wire', description: 'Cut wire' }] },
      { id: 'backup', title: 'Escape', timeLimitSec: 5.0, objectives: [{ id: 'run', description: 'Reach exit' }] },
      { id: 'chill', title: 'Untimed', autoActivate: true, objectives: [{ id: 'sit', description: 'Rest' }] },
    ],
    {
      onFail: (st, reason) => {
        fails.push(`${st.id}:${reason ?? ''}`);
        if (st.id === 'bomb') trackerRef?.activate('backup');
      },
    },
  );
  trackerRef = tracker;

  // Invalid dt values are no-ops
  assert.deepEqual(tracker.step(0), []);
  assert.deepEqual(tracker.step(-1), []);
  assert.deepEqual(tracker.step(Number.NaN), []);
  assert.deepEqual(tracker.step(Number.POSITIVE_INFINITY), []);
  approx(tracker.get('bomb')?.remainingSec ?? 0, 1.0);

  // 10 x 0.1s steps expire 1.0s timer cleanly despite IEEE-754 drift
  const allEvents: QuestEvent[] = [];
  for (let i = 0; i < 10; i++) {
    allEvents.push(...tracker.step(0.1));
  }
  assert.equal(tracker.getStatus('bomb'), 'failed');
  assert.equal(tracker.get('bomb')?.remainingSec, 0);
  assert.equal(tracker.get('bomb')?.failReason, 'timeout');
  assert.deepEqual(fails, ['bomb:timeout']);
  assert.equal(allEvents.length, 1);
  assert.equal(allEvents[0]?.kind, 'failed');

  // Re-entrantly activated 'backup' should still have its full 5.0s timer untouched by the triggering step
  assert.equal(tracker.getStatus('backup'), 'active');
  approx(tracker.get('backup')?.remainingSec ?? 0, 5.0);
  assert.equal(tracker.getStatus('chill'), 'active');
  assert.equal(tracker.get('chill')?.remainingSec, null);

  // Completing a timed quest stops timer expiry
  assert.equal(tracker.advanceObjective('backup', 'run', 1), true);
  assert.equal(tracker.getStatus('backup'), 'completed');
  assert.deepEqual(tracker.step(100), []);
  assert.equal(tracker.getStatus('backup'), 'completed');
});

test('7. JSON-serializable snapshot/restore, deterministic replay, and reset', () => {
  const specs: readonly QuestSpec<TestReward>[] = [
    { id: 'q1', title: 'Scout', timeLimitSec: 10, autoActivate: true, objectives: [{ id: 'o1', description: 'Mark', target: 3, eventKey: 'mark' }], reward: { gold: 40 } },
    { id: 'q2', title: 'Assault', prerequisites: ['q1'], timeLimitSec: 15, autoActivate: true, objectives: [{ id: 'o1', description: 'Clear', target: 2, eventKey: 'clear' }] },
  ];

  const a = createQuestTracker(specs);
  a.recordEvent('mark', 2);
  a.step(3.5);

  const snap: QuestSnapshot = a.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as QuestSnapshot;
  assert.deepEqual(roundTripped, snap);

  let callbackFired = false;
  const b = createQuestTracker(specs, { onEvent: () => { callbackFired = true; } });
  b.restore(roundTripped);
  assert.equal(callbackFired, false);
  assert.deepEqual(b.snapshot(), snap);

  // Identical post-restore deterministic replay
  const evA = [...a.recordEvent('mark', 1), ...a.step(4), ...a.recordEvent('clear', 2)];
  const evB = [...b.recordEvent('mark', 1), ...b.step(4), ...b.recordEvent('clear', 2)];
  assert.deepEqual(evB, evA);
  assert.deepEqual(b.snapshot(), a.snapshot());
  assert.equal(b.getStatus('q1'), 'completed');
  assert.equal(b.getStatus('q2'), 'completed');

  // Reset restores fresh initial state
  b.reset();
  assert.equal(b.getStatus('q1'), 'active');
  assert.equal(b.getStatus('q2'), 'locked');
  assert.equal(b.get('q1')?.objectives[0]?.progress, 0);
  approx(b.get('q1')?.remainingSec ?? 0, 10);
});
