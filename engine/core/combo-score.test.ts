import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createScoreTracker,
  type MedalGrade,
  type ScoreRank,
  type ScoreSnapshot,
  type ScoreTracker,
  type ScoreTrackerConfig,
} from './combo-score.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. default multiplier tiers, integer rounding, hit options, and invalid input guards', () => {
  const tracker: ScoreTracker = createScoreTracker();
  assert.equal(tracker.multiplier(), 1);
  assert.equal(tracker.multiplier(0), 1);
  assert.equal(tracker.multiplier(2), 1);
  assert.equal(tracker.multiplier(3), 1.5);
  assert.equal(tracker.multiplier(6), 2);
  assert.equal(tracker.multiplier(12), 3);
  assert.equal(tracker.multiplier(20), 4);
  assert.equal(tracker.multiplier(99), 4);

  // Hit 1 & 2 -> 1x; Hit 3 -> 1.5x (rounded integer: 33 * 1.5 = 49.5 -> 50)
  const h1 = tracker.addPoints(100);
  assert.equal(h1.awarded, 100);
  assert.equal(h1.multiplier, 1);
  assert.equal(h1.tierLabel, '1x');
  assert.equal(h1.streak, 1);
  assert.equal(h1.decayRemaining, 3);

  const h2 = tracker.add(100);
  assert.equal(h2.awarded, 100);
  assert.equal(h2.streak, 2);

  const h3 = tracker.addPoints(33);
  assert.equal(h3.streak, 3);
  assert.equal(h3.multiplier, 1.5);
  assert.equal(h3.tierLabel, '1.5x');
  assert.equal(h3.awarded, 50);
  assert.equal(h3.score, 250);

  // Reach streak 6 (2x), 12 (3x), 20 (4x)
  for (let i = 0; i < 3; i++) tracker.addPoints(10); // streak 4,5,6
  assert.equal(tracker.snapshot().streak, 6);
  assert.equal(tracker.multiplier(), 2);

  for (let i = 0; i < 6; i++) tracker.addPoints(10); // streak 7..12
  assert.equal(tracker.snapshot().streak, 12);
  assert.equal(tracker.multiplier(), 3);

  for (let i = 0; i < 8; i++) tracker.addPoints(10); // streak 13..20
  const at20 = tracker.snapshot();
  assert.equal(at20.streak, 20);
  assert.equal(at20.maxStreak, 20);
  assert.equal(at20.multiplier, 4);

  // Options: applyMultiplier: false, incrementStreak: false, refreshDecay: false
  tracker.step(1.0);
  const flatHit = tracker.addPoints(50, { applyMultiplier: false, incrementStreak: false, refreshDecay: false });
  assert.equal(flatHit.awarded, 50);
  assert.equal(flatHit.multiplier, 1);
  assert.equal(flatHit.streak, 20);
  approx(flatHit.decayRemaining, 2.0);

  // Invalid points are safe no-ops
  const before = tracker.snapshot();
  for (const bad of [0, -10, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const res = tracker.addPoints(bad);
    assert.equal(res.awarded, 0);
    assert.equal(res.score, before.score);
    assert.equal(res.streak, before.streak);
  }
});

test('2. custom multiplier tiers normalize unsorted/invalid entries and ensure base 0 tier', () => {
  const cfg: ScoreTrackerConfig = {
    tiers: [
      { minStreak: 5, multiplier: 2.5, label: 'HOT' },
      { minStreak: 2, multiplier: 1.25, label: 'WARM' },
      { minStreak: -1, multiplier: 99 },
      { minStreak: 3, multiplier: 0 },
      { minStreak: Number.NaN, multiplier: 5 },
    ],
  };
  const tracker = createScoreTracker(cfg);
  assert.equal(tracker.multiplier(0), 1);
  assert.equal(tracker.multiplier(1), 1);
  assert.equal(tracker.multiplier(2), 1.25);
  assert.equal(tracker.multiplier(5), 2.5);

  const hit1 = tracker.addPoints(100);
  assert.equal(hit1.awarded, 100);
  const hit2 = tracker.addPoints(100);
  assert.equal(hit2.awarded, 125);
  assert.equal(hit2.tierLabel, 'WARM');

  // All-invalid custom tiers fall back safely to defaults
  const fallback = createScoreTracker({ tiers: [{ minStreak: -3, multiplier: -1 }] });
  assert.equal(fallback.multiplier(3), 1.5);
  assert.equal(fallback.multiplier(20), 4);
});

test('3. step(dt) combo decay timer, refresh, breakCombo, disabled decay, and invalid dt guards', () => {
  const tracker = createScoreTracker({ decaySec: 2.0 });
  tracker.addPoints(100);
  tracker.addPoints(100);
  tracker.addPoints(100); // streak 3, decay 2.0

  // Invalid dt values do nothing
  for (const bad of [0, -0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(tracker.step(bad), false);
  }
  assert.equal(tracker.snapshot().elapsedSec, 0);
  assert.equal(tracker.snapshot().decayRemaining, 2.0);

  // Partial decay, then refresh with another hit
  assert.equal(tracker.step(1.5), false);
  approx(tracker.snapshot().decayRemaining, 0.5);
  approx(tracker.snapshot().elapsedSec, 1.5);

  tracker.addPoints(100); // streak 4, decay refreshed to 2.0
  approx(tracker.snapshot().decayRemaining, 2.0);
  assert.equal(tracker.snapshot().streak, 4);

  // Full decay expires combo and preserves maxStreak
  assert.equal(tracker.step(1.2), false);
  assert.equal(tracker.step(0.8), true);
  const expired = tracker.snapshot();
  assert.equal(expired.streak, 0);
  assert.equal(expired.maxStreak, 4);
  assert.equal(expired.decayRemaining, 0);
  approx(expired.elapsedSec, 3.5);

  // Further stepping does not re-trigger expiry
  assert.equal(tracker.step(1.0), false);

  // breakCombo resets active streak & timer immediately
  tracker.addPoints(100);
  assert.equal(tracker.snapshot().streak, 1);
  tracker.breakCombo();
  assert.equal(tracker.snapshot().streak, 0);
  assert.equal(tracker.snapshot().decayRemaining, 0);

  // decaySec: 0 disables automatic decay
  const endless = createScoreTracker({ decaySec: 0 });
  endless.addPoints(100);
  endless.addPoints(100);
  endless.addPoints(100);
  assert.equal(endless.step(999), false);
  assert.equal(endless.snapshot().streak, 3);
  assert.equal(endless.snapshot().decayRemaining, 0);
});

test('4. medal/rank grading (S/A/B/C/D) with default and custom thresholds', () => {
  const def = createScoreTracker();
  const grades: readonly MedalGrade[] = ['D', 'C', 'B', 'A', 'S'];
  assert.equal(grades.length, 5);
  assert.equal(def.evaluateGrade(0), 'D');
  assert.equal(def.evaluateGrade(999), 'D');
  assert.equal(def.evaluateGrade(1000), 'C');
  assert.equal(def.evaluateGrade(3000), 'B');
  assert.equal(def.evaluateGrade(6000), 'A');
  assert.equal(def.evaluateGrade(10000), 'S');
  assert.equal(def.evaluateGrade(Number.NaN), 'D');

  const custom = createScoreTracker({ thresholds: { S: 500, A: 350, B: 200, C: 100 } });
  const r0: ScoreRank = custom.rank();
  assert.equal(r0, 'D');
  custom.addPoints(120);
  assert.equal(custom.evaluateGrade(), 'C');
  custom.addPoints(100);
  assert.equal(custom.rank(), 'B');
  custom.addPoints(150);
  assert.equal(custom.evaluateGrade(), 'A');
  custom.addPoints(150);
  assert.equal(custom.evaluateGrade(), 'S');
});

test('5. parTime / parMoves evaluator, split recording, and grade promotion from bonuses', () => {
  const tracker = createScoreTracker({
    thresholds: { S: 2000, A: 1500, B: 1000, C: 500 },
    par: { parTimeSec: 30, parMoves: 10, timeBonusPerSec: 50, moveBonusPerMove: 100 },
  });

  tracker.addPoints(1000); // Base B rank
  tracker.step(20); // 10s under par -> +500 timeBonus
  assert.equal(tracker.recordMove(3), 3);
  assert.equal(tracker.recordMove(2), 5); // 5 moves under par -> +500 moveBonus
  assert.equal(tracker.recordMove(-4), 5); // invalid negative ignored
  assert.equal(tracker.recordMove(Number.NaN), 5);

  const ev = tracker.evaluatePar();
  approx(ev.timeDeltaSec, -10);
  assert.equal(ev.moveDelta, -5);
  assert.equal(ev.timeBonus, 500);
  assert.equal(ev.moveBonus, 500);
  assert.equal(ev.totalBonus, 1000);
  assert.equal(ev.totalWithBonus, 2000);
  assert.equal(ev.finalRank, 'S'); // Promoted from B to S via par bonuses!

  const split1 = tracker.recordSplit('stage-1');
  assert.equal(split1.id, 'stage-1');
  assert.equal(split1.score, 1000);
  assert.equal(split1.moves, 5);
  assert.equal(split1.par.totalBonus, 1000);

  // Over-par case: positive deltas, strictly zero bonuses (never negative)
  tracker.step(25); // elapsed 45s (15s over par 30)
  tracker.recordMove(8); // moves 13 (3 over par 10)
  const over = tracker.evaluatePar();
  approx(over.timeDeltaSec, 15);
  assert.equal(over.moveDelta, 3);
  assert.equal(over.timeBonus, 0);
  assert.equal(over.moveBonus, 0);
  assert.equal(over.totalBonus, 0);
  assert.equal(over.totalWithBonus, 1000);
  assert.equal(over.finalRank, 'B');

  // Per-call par override with explicit 0 bonus rate
  const override = tracker.recordSplit('stage-2', { parTimeSec: 60, timeBonusPerSec: 0, parMoves: 20, moveBonusPerMove: 50 });
  assert.equal(override.par.timeBonus, 0);
  assert.equal(override.par.moveBonus, 350); // (20 - 13) * 50
  assert.equal(tracker.snapshot().splits.length, 2);
});

test('6. personal best delta, reset(keepPersonalBest), and JSON-safe snapshot/restore determinism', () => {
  const tracker = createScoreTracker({
    decaySec: 4,
    personalBest: { score: 1500, timeSec: 25, moves: 8 },
    par: { parTimeSec: 30, parMoves: 10 },
  });

  assert.equal(tracker.bestDelta(), -1500);
  assert.equal(tracker.bestDelta(2000), 500);

  tracker.addPoints(600);
  tracker.addPoints(600);
  tracker.addPoints(600); // 600 + 600 + 900 = 2100
  assert.equal(tracker.bestDelta(), 600);

  tracker.step(1.25);
  tracker.recordMove(4);
  tracker.recordSplit('cp-1');

  // Snapshot JSON round-trip and defensive clone immutability
  const snap: ScoreSnapshot = tracker.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as ScoreSnapshot;
  assert.deepEqual(roundTripped, snap);

  // Mutating returned snapshot must not affect tracker
  (snap.splits as Array<unknown>).push({ id: 'tampered' });
  assert.equal(tracker.snapshot().splits.length, 1);

  // Restore into a second tracker and verify bit-identical subsequent replay
  const clone = createScoreTracker({ decaySec: 4, par: { parTimeSec: 30, parMoves: 10 } });
  clone.restore(roundTripped);
  assert.deepEqual(clone.snapshot(), tracker.snapshot());

  tracker.step(2.0);
  clone.step(2.0);
  tracker.addPoints(250);
  clone.addPoints(250);
  tracker.step(5.0);
  clone.step(5.0);
  assert.deepEqual(clone.snapshot(), tracker.snapshot());

  // Restore sanitizes corrupted negative / NaN values
  clone.restore({
    score: -50,
    streak: 4.9,
    maxStreak: 2,
    multiplier: Number.NaN,
    decayRemaining: Number.NEGATIVE_INFINITY,
    elapsedSec: Number.NaN,
    moves: -3,
    grade: 'S',
    splits: [],
    personalBest: { score: -100, timeSec: -5, moves: 3.7 },
  });
  const sanitized = clone.snapshot();
  assert.equal(sanitized.score, 0);
  assert.equal(sanitized.streak, 4);
  assert.equal(sanitized.maxStreak, 4);
  assert.equal(sanitized.decayRemaining, 0);
  assert.equal(sanitized.elapsedSec, 0);
  assert.equal(sanitized.moves, 0);
  assert.equal(sanitized.personalBest?.score, 0);
  assert.equal(sanitized.personalBest?.timeSec, undefined);
  assert.equal(sanitized.personalBest?.moves, 3);

  // reset(true) preserves personalBest; reset(false) clears it
  tracker.setPersonalBest({ score: 5000 });
  tracker.reset(true);
  assert.equal(tracker.snapshot().score, 0);
  assert.equal(tracker.snapshot().splits.length, 0);
  assert.equal(tracker.snapshot().personalBest?.score, 5000);
  assert.equal(tracker.bestDelta(), -5000);

  tracker.reset(false);
  assert.equal(tracker.snapshot().personalBest, undefined);
  assert.equal(tracker.bestDelta(), 0);
});
