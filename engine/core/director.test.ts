import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createWaveDirector,
  type EscalationCurve,
  type WaveDirector,
  type WaveDirectorConfig,
  type WaveDirectorEvent,
} from './director.ts';
import { createRng } from './rng.ts';
import { PACING_IDS } from './runtime-recipes.ts';

function collectRun(
  director: WaveDirector,
  stepSec: number,
  maxSteps: number,
  seed?: number,
  bossClearAfterSec?: number,
): WaveDirectorEvent[] {
  const rng = seed !== undefined ? createRng(seed) : undefined;
  const all: WaveDirectorEvent[] = [];
  for (let i = 0; i < maxSteps; i++) {
    if (bossClearAfterSec !== undefined) {
      const snap = director.snapshot();
      if (snap.bossActive && snap.phaseTimeSec >= bossClearAfterSec) {
        assert.equal(director.notifyBossDefeated(), true);
      }
    }
    all.push(...director.step(stepSec, rng));
    if (director.snapshot().complete && i > 0) {
      // One extra tick confirms no trailing duplicate events after completion.
      all.push(...director.step(stepSec, rng));
      break;
    }
  }
  return all;
}

test('createWaveDirector defaults and all PacingIds produce valid finite state and >=0.50s telegraph', () => {
  const d = createWaveDirector();
  const s = d.snapshot();
  assert.equal(s.phase, 'telegraph');
  assert.equal(s.wave, 1);
  assert.ok(s.totalWaves >= 1);
  assert.ok(s.telegraphSec >= 0.5);
  assert.equal(s.complete, false);

  for (const pacing of PACING_IDS) {
    const pd = createWaveDirector({ pacing, telegraphSec: 0.1 });
    const ps = pd.snapshot();
    assert.ok(ps.telegraphSec >= 0.5, `pacing ${pacing} violated telegraph floor`);
    assert.ok(Number.isFinite(ps.targetDurationSec) && ps.targetDurationSec > 0);
    assert.ok(ps.totalWaves >= 1);
  }

  const aliasA = createWaveDirector({ targetDurationSec: 90, waveCount: 3 });
  const aliasB = createWaveDirector({ sessionLengthSec: 90, waveCount: 3 });
  assert.deepEqual(aliasA.snapshot(), aliasB.snapshot());
});

test('telegraph >=0.50s floor is strictly enforced against low/negative/NaN config values', () => {
  for (const bad of [0, -2, 0.1, 0.49, Number.NaN, Number.POSITIVE_INFINITY]) {
    const d = createWaveDirector({
      pacing: 'frantic-bullethell',
      telegraphSec: bad,
      waveCount: 2,
      targetDurationSec: 20,
    });
    const resolved = d.snapshot().telegraphSec;
    assert.ok(resolved >= 0.5);
    if (Number.isFinite(bad)) {
      assert.equal(resolved, 0.5);
    }
    const before = d.step(0.49);
    assert.equal(before.length, 0);
    assert.equal(d.snapshot().phase, 'telegraph');
    const after = d.step(resolved - 0.49 + 0.01);
    const start = after.find((e) => e.type === 'waveStart');
    assert.ok(start && start.type === 'waveStart');
    assert.ok(start.telegraphSec >= 0.5);
    assert.ok(start.time >= 0.5 - 1e-9);
  }
});

test('full 3-wave session emits waveStart, spawnBudget, breather, and complete in exact order', () => {
  const d = createWaveDirector({
    targetDurationSec: 30,
    waveCount: 3,
    breatherSec: 2,
    telegraphSec: 1,
    baseBudget: 10,
    maxBudget: 30,
    budgetIntervalSec: 3,
    curve: 'linear',
  });

  const events = collectRun(d, 1 / 60, 2400);
  const snap = d.snapshot();
  assert.equal(snap.complete, true);
  assert.equal(snap.phase, 'complete');
  assert.equal(snap.wave, 3);
  assert.ok(Math.abs(snap.elapsedSec - 30) < 1e-6);

  const starts = events.filter((e) => e.type === 'waveStart');
  const breathers = events.filter((e) => e.type === 'breather');
  const budgets = events.filter((e) => e.type === 'spawnBudget');
  const completes = events.filter((e) => e.type === 'complete');

  assert.deepEqual(
    starts.map((e) => e.wave),
    [1, 2, 3],
  );
  assert.deepEqual(
    breathers.map((e) => [e.wave, e.nextWave, e.durationSec]),
    [
      [1, 2, 2],
      [2, 3, 2],
    ],
  );
  assert.equal(completes.length, 1);
  assert.equal(completes[0]!.wave, 3);
  assert.ok(budgets.length >= 6, 'expected multiple spawnBudget pulses across 3 waves');

  // Monotonic event timestamps and non-decreasing budgets without RNG jitter.
  for (let i = 1; i < events.length; i++) {
    assert.ok(events[i]!.time + 1e-9 >= events[i - 1]!.time);
  }
  for (let i = 1; i < budgets.length; i++) {
    assert.ok(budgets[i]!.budget >= budgets[i - 1]!.budget);
  }
  assert.equal(d.step(5).length, 0);
  assert.ok(Math.abs(d.snapshot().elapsedSec - 30) < 1e-6);
});

test('escalation curves and escalationRate modulate intensity and spawnBudget predictably', () => {
  const curves: readonly EscalationCurve[] = ['linear', 'ease-in', 's-curve', 'steep'];
  const midpointIntensity: Record<EscalationCurve, number> = {
    linear: 0,
    'ease-in': 0,
    's-curve': 0,
    steep: 0,
  };

  for (const curve of curves) {
    const d = createWaveDirector({
      targetDurationSec: 100,
      waveCount: 1,
      telegraphSec: 1,
      breatherSec: 0,
      curve,
    });
    let prev = 0;
    for (let t = 1; t <= 100; t++) {
      d.step(1);
      const cur = d.snapshot().intensity;
      assert.ok(cur + 1e-12 >= prev, `${curve} intensity must be monotonic`);
      prev = cur;
      if (t === 50) midpointIntensity[curve] = cur;
    }
    assert.ok(Math.abs(d.snapshot().intensity - 1) < 1e-9);
  }

  assert.ok(Math.abs(midpointIntensity.linear - 0.5) < 1e-9);
  assert.ok(Math.abs(midpointIntensity['s-curve'] - 0.5) < 1e-9);
  assert.ok(Math.abs(midpointIntensity['ease-in'] - 0.25) < 1e-9);
  assert.ok(Math.abs(midpointIntensity.steep - 0.125) < 1e-9);

  const slow = createWaveDirector({ targetDurationSec: 100, waveCount: 2, escalationRate: 0.5, curve: 'linear' });
  const fast = createWaveDirector({ targetDurationSec: 100, waveCount: 2, escalationRate: 2.0, curve: 'linear' });
  slow.step(25);
  fast.step(25);
  assert.ok(fast.snapshot().intensity > slow.snapshot().intensity);
  assert.ok(Math.abs(slow.snapshot().intensity - 0.125) < 1e-9);
  assert.ok(Math.abs(fast.snapshot().intensity - 0.5) < 1e-9);
});

test('bossWaves emit bossWarning, hold boss phase until notifyBossDefeated, and complete cleanly', () => {
  const d = createWaveDirector({
    targetDurationSec: 30,
    waveCount: 3,
    bossWaves: [2, 3],
    breatherSec: 2,
    telegraphSec: 0.6,
    waveDurationSec: 5,
    budgetIntervalSec: 2,
  });

  // Calling notifyBossDefeated outside boss phase is a safe no-op.
  assert.equal(d.notifyBossDefeated(), false);

  // Advance until wave 2 enters boss phase.
  const preBossEvents: WaveDirectorEvent[] = [];
  for (let i = 0; i < 1200 && !d.snapshot().bossActive; i++) {
    preBossEvents.push(...d.step(1 / 60));
  }
  assert.equal(d.snapshot().phase, 'boss');
  assert.equal(d.snapshot().wave, 2);
  assert.equal(d.snapshot().isBossWave, true);
  assert.equal(d.snapshot().bossActive, true);

  const warn2 = preBossEvents.find((e) => e.type === 'bossWarning' && e.wave === 2);
  assert.ok(warn2 && warn2.type === 'bossWarning');
  assert.ok(warn2.telegraphSec >= 0.5);

  const bossStart2 = preBossEvents.find((e) => e.type === 'waveStart' && e.wave === 2);
  assert.ok(bossStart2 && bossStart2.type === 'waveStart' && bossStart2.isBoss);

  // Boss wave stays active indefinitely until notifyBossDefeated() is called, while still emitting add budgets.
  const holdEvents = d.step(12);
  assert.equal(d.snapshot().phase, 'boss');
  assert.equal(d.snapshot().wave, 2);
  assert.ok(holdEvents.some((e) => e.type === 'spawnBudget' && e.wave === 2));

  // Defeat boss 2 -> immediate transition to breather, event drained on next step.
  assert.equal(d.notifyBossDefeated(), true);
  assert.equal(d.notifyBossDefeated(), false);
  assert.equal(d.snapshot().phase, 'breather');

  const postBoss2 = d.step(0.1);
  assert.ok(postBoss2.some((e) => e.type === 'breather' && e.wave === 2 && e.nextWave === 3));

  // Step into wave 3 boss, verify bossWarning + completion upon defeat.
  const toBoss3: WaveDirectorEvent[] = [];
  for (let i = 0; i < 400 && !d.snapshot().bossActive; i++) {
    toBoss3.push(...d.step(1 / 60));
  }
  assert.equal(d.snapshot().wave, 3);
  assert.equal(d.snapshot().phase, 'boss');
  assert.ok(toBoss3.some((e) => e.type === 'bossWarning' && e.wave === 3));

  assert.equal(d.notifyBossDefeated(), true);
  assert.equal(d.snapshot().phase, 'complete');
  assert.equal(d.snapshot().complete, true);
  const doneEvents = d.step(1 / 60);
  assert.equal(doneEvents.length, 1);
  assert.equal(doneEvents[0]!.type, 'complete');
  assert.equal(doneEvents[0]!.wave, 3);
  assert.equal(d.step(1 / 60).length, 0);
});

test('boss on wave 1 emits bossWarning on initial step and breatherSec=0 skips breathers', () => {
  const d = createWaveDirector({
    waveCount: 2,
    bossWaves: [1],
    breatherSec: 0,
    telegraphSec: 0.75,
    waveDurationSec: 4,
  });

  const first = d.step(0.25);
  assert.equal(first.length, 1);
  assert.equal(first[0]!.type, 'bossWarning');
  assert.equal(first[0]!.wave, 1);

  const toBoss = d.step(0.5);
  assert.equal(d.snapshot().phase, 'boss');
  assert.ok(toBoss.some((e) => e.type === 'waveStart' && e.wave === 1 && e.isBoss));

  assert.equal(d.notifyBossDefeated(), true);
  assert.equal(d.snapshot().phase, 'telegraph');
  assert.equal(d.snapshot().wave, 2);

  const rest = collectRun(d, 0.25, 100);
  assert.equal(rest.some((e) => e.type === 'breather'), false);
  assert.equal(rest.some((e) => e.type === 'complete' && e.wave === 2), true);
});

test('determinism with seeded RngInterface and bit-identical replay after reset()', () => {
  const cfg: WaveDirectorConfig = {
    targetDurationSec: 45,
    waveCount: 4,
    bossWaves: [4],
    breatherSec: 2,
    telegraphSec: 0.8,
    baseBudget: 12,
    maxBudget: 48,
    budgetIntervalSec: 2.5,
  };

  const a = createWaveDirector(cfg);
  const b = createWaveDirector(cfg);
  const logA = collectRun(a, 1 / 60, 4000, 4242, 3);
  const logB = collectRun(b, 1 / 60, 4000, 4242, 3);
  assert.deepEqual(logA, logB);
  assert.deepEqual(a.snapshot(), b.snapshot());

  a.reset();
  assert.equal(a.snapshot().elapsedSec, 0);
  assert.equal(a.snapshot().wave, 1);
  assert.equal(a.snapshot().phase, 'telegraph');
  const logReplay = collectRun(a, 1 / 60, 4000, 4242, 3);
  assert.deepEqual(logReplay, logA);

  const c = createWaveDirector(cfg);
  const logOtherSeed = collectRun(c, 1 / 60, 4000, 9999, 3);
  const budgetsA = logA.filter((e) => e.type === 'spawnBudget').map((e) => e.budget);
  const budgetsC = logOtherSeed.filter((e) => e.type === 'spawnBudget').map((e) => e.budget);
  assert.equal(budgetsA.length, budgetsC.length);
  assert.notDeepEqual(budgetsA, budgetsC);
});

test('coarse single-step run, single-wave run, and invalid/non-finite dt inputs are safe', () => {
  const d = createWaveDirector({
    targetDurationSec: 24,
    waveCount: 3,
    bossWaves: [0, -1, 1.5, 99],
    breatherSec: 1.5,
    telegraphSec: 0.5,
  });

  // Invalid dt inputs must not advance state or introduce NaN.
  for (const badDt of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.deepEqual(d.step(badDt), []);
    assert.equal(d.snapshot().elapsedSec, 0);
    assert.equal(Number.isFinite(d.snapshot().intensity), true);
  }

  // Single large step traverses all 3 waves in chronological order.
  const events = d.step(100);
  assert.equal(d.snapshot().complete, true);
  assert.deepEqual(
    events.filter((e) => e.type === 'waveStart').map((e) => e.wave),
    [1, 2, 3],
  );
  assert.equal(events.filter((e) => e.type === 'breather').length, 2);
  assert.equal(events.filter((e) => e.type === 'complete').length, 1);
  for (let i = 1; i < events.length; i++) {
    assert.ok(events[i]!.time + 1e-9 >= events[i - 1]!.time);
  }

  // Single-wave session completes cleanly with zero breathers.
  const single = createWaveDirector({ waveCount: 1, targetDurationSec: 10, breatherSec: 5, telegraphSec: 0.5 });
  const singleEvents = single.step(20);
  assert.equal(single.snapshot().complete, true);
  assert.equal(singleEvents.filter((e) => e.type === 'breather').length, 0);
  assert.equal(singleEvents.filter((e) => e.type === 'complete').length, 1);
});
