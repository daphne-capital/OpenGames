import assert from 'node:assert/strict';
import test from 'node:test';

import { PACING_IDS, resolveTelegraphSec } from './runtime-recipes.ts';
import {
  createTimeline,
  type Timeline,
  type TimelineConfig,
  type TimelineCue,
  type TimelineEvent,
} from './timeline.ts';
import { EASINGS } from './tween.ts';

function stepAll<T>(timeline: Timeline<T>, stepSec: number, steps: number): TimelineEvent<T>[] {
  const out: TimelineEvent<T>[] = [];
  for (let i = 0; i < steps; i += 1) {
    out.push(...timeline.step(stepSec));
  }
  return out;
}

test('cues fire in deterministic chronological order with stable tie-breaking', () => {
  const cues: TimelineCue<string>[] = [
    { id: 'late', atSec: 2.0, payload: 'L' },
    { id: 'tie-a', atSec: 1.0, payload: 'A', tag: 'volley' },
    { id: 'zero', atSec: 0, payload: 'Z' },
    { id: 'tie-b', atSec: 1.0, payload: 'B', tag: 'volley' },
    { id: 'tie-c', atSec: 1.0, payload: 'C' },
  ];
  const tl = createTimeline({ cues, durationSec: 2.5 });
  assert.equal(tl.cueCount, 5);
  assert.equal(tl.durationSec, 2.5);
  assert.equal(tl.complete, false);
  assert.equal(tl.progress, 0);

  const events = stepAll(tl, 1 / 60, 180);
  assert.equal(tl.complete, true);
  assert.equal(tl.timeSec, 2.5);
  assert.equal(tl.progress, 1);
  assert.deepEqual(
    events.map((e) => [e.id, e.atSec, e.payload, e.cycle]),
    [
      ['zero', 0, 'Z', 0],
      ['tie-a', 1.0, 'A', 0],
      ['tie-b', 1.0, 'B', 0],
      ['tie-c', 1.0, 'C', 0],
      ['late', 2.0, 'L', 0],
    ],
  );
  assert.equal(events[1]?.tag, 'volley');
  assert.equal(events[3]?.tag, undefined);

  // Subsequent steps after completion emit nothing.
  assert.deepEqual(tl.step(1), []);
});

test('fixed-step determinism: 1/60s, 1/30s, 0.25s, and single-step produce identical events', () => {
  const cfg: TimelineConfig<number> = {
    durationSec: 2.0,
    mode: 'once',
    cues: [
      { id: 'start', atSec: 0, payload: 1 },
      { id: 'mid', atSec: 0.5, payload: 2 },
      { id: 'three-quarter', atSec: 1.5, payload: 3 },
      { id: 'end', atSec: 2.0, payload: 4 },
    ],
  };
  const run60 = stepAll(createTimeline(cfg), 1 / 60, 120);
  const run30 = stepAll(createTimeline(cfg), 1 / 30, 60);
  const runQuarter = stepAll(createTimeline(cfg), 0.25, 8);
  const runOne = createTimeline(cfg).step(2.0);

  assert.deepEqual(run60, run30);
  assert.deepEqual(run60, runQuarter);
  assert.deepEqual(run60, runOne);
  assert.deepEqual(
    run60.map((e) => e.id),
    ['start', 'mid', 'three-quarter', 'end'],
  );
});

test('loop mode wraps cleanly across cycles and matches across step granularities', () => {
  const cfg: TimelineConfig<string> = {
    durationSec: 1.0,
    mode: 'loop',
    cues: [
      { id: 'beat', atSec: 0, payload: 'kick' },
      { id: 'snare', atSec: 0.5, payload: 'snare' },
      { id: 'fill', atSec: 1.0, payload: 'fill' },
    ],
  };

  const tlFine = createTimeline(cfg);
  const tlCoarse = createTimeline(cfg);
  const tlBurst = createTimeline({ ...cfg, mode: undefined, loop: true });

  const evFine = stepAll(tlFine, 1 / 60, 150); // 2.5s
  const evCoarse = stepAll(tlCoarse, 0.25, 10); // 2.5s
  const evBurst = tlBurst.step(2.5);

  assert.deepEqual(evFine, evCoarse);
  assert.deepEqual(evFine, evBurst);
  assert.equal(tlFine.cycle, 2);
  assert.ok(Math.abs(tlFine.timeSec - 0.5) < 1e-6);
  assert.equal(tlFine.complete, false);
  assert.deepEqual(
    evFine.map((e) => [e.id, e.cycle, e.timeSec]),
    [
      ['beat', 0, 0],
      ['snare', 0, 0.5],
      ['fill', 0, 1.0],
      ['beat', 1, 1.0],
      ['snare', 1, 1.5],
      ['fill', 1, 2.0],
      ['beat', 2, 2.0],
      ['snare', 2, 2.5],
    ],
  );
});

test('seek skips earlier cues, replays on rewind, and wraps in loop mode', () => {
  const tl = createTimeline({
    durationSec: 4.0,
    cues: [
      { id: 'c0', atSec: 0, payload: 0 },
      { id: 'c1', atSec: 1, payload: 1 },
      { id: 'c2', atSec: 2, payload: 2 },
      { id: 'c3', atSec: 3, payload: 3 },
    ],
  });

  tl.seek(1.5);
  assert.equal(tl.timeSec, 1.5);
  assert.equal(tl.complete, false);
  assert.deepEqual(
    tl.step(1.0).map((e) => e.id),
    ['c2'],
  );

  // Seek to end marks complete and emits nothing further.
  tl.seek(10);
  assert.equal(tl.timeSec, 4.0);
  assert.equal(tl.complete, true);
  assert.deepEqual(tl.step(1.0), []);

  // Rewind clears complete and fires cue sitting exactly at seek point.
  tl.seek(1.0);
  assert.equal(tl.complete, false);
  assert.deepEqual(
    tl.step(0.1).map((e) => e.id),
    ['c1'],
  );

  // NaN seek is ignored without corrupting time.
  const beforeNaN = tl.timeSec;
  tl.seek(Number.NaN);
  assert.equal(tl.timeSec, beforeNaN);

  // Loop mode wraps seek >= durationSec into [0, durationSec).
  const loopTl = createTimeline({
    durationSec: 2.0,
    loop: true,
    cues: [
      { id: 'a', atSec: 0.5, payload: 'a' },
      { id: 'b', atSec: 1.5, payload: 'b' },
    ],
  });
  loopTl.seek(3.0); // wraps to 1.0
  assert.equal(loopTl.timeSec, 1.0);
  assert.deepEqual(
    loopTl.step(0.6).map((e) => e.id),
    ['b'],
  );
});

test('pause, resume, speed scaling, and reset behave deterministically', () => {
  const tl = createTimeline({
    durationSec: 2.0,
    paused: true,
    speed: 2,
    cues: [
      { id: 'half', atSec: 1.0, payload: 'half' },
      { id: 'end', atSec: 2.0, payload: 'end' },
    ],
  });

  assert.equal(tl.paused, true);
  assert.equal(tl.speed, 2);
  assert.deepEqual(tl.step(1.0), []);
  assert.equal(tl.timeSec, 0);

  tl.resume();
  assert.equal(tl.paused, false);
  // At 2x speed, dt=0.5 advances 1.0s.
  assert.deepEqual(
    tl.step(0.5).map((e) => e.id),
    ['half'],
  );
  assert.equal(tl.timeSec, 1.0);

  tl.pause();
  assert.deepEqual(tl.step(5.0), []);
  assert.equal(tl.timeSec, 1.0);

  tl.resume();
  tl.setSpeed(0.5);
  assert.equal(tl.speed, 0.5);
  // Invalid speed is ignored.
  tl.setSpeed(-3);
  tl.setSpeed(Number.NaN);
  assert.equal(tl.speed, 0.5);

  assert.deepEqual(tl.step(1.0), []); // advances 0.5s -> 1.5s
  assert.deepEqual(
    tl.step(1.0).map((e) => e.id),
    ['end'],
  );
  assert.equal(tl.complete, true);

  tl.reset();
  assert.equal(tl.timeSec, 0);
  assert.equal(tl.cycle, 0);
  assert.equal(tl.complete, false);
  assert.equal(tl.paused, true);
  assert.equal(tl.speed, 2);
});

test('activeTelegraphs enforces >=0.50s floor across all PacingIds and eases progress/value', () => {
  for (const pacing of PACING_IDS) {
    const tl = createTimeline({
      durationSec: 3.0,
      pacing,
      cues: [{ id: 'slam', atSec: 2.0, telegraphSec: 0.1, payload: { dmg: 25 } }],
    });
    const expectedTel = resolveTelegraphSec(0.1, pacing);
    assert.ok(expectedTel >= 0.5, `pacing ${pacing} must honor >=0.50s telegraph floor`);

    tl.seek(2.0 - expectedTel - 0.05);
    assert.equal(tl.activeTelegraphs().length, 0);

    tl.seek(2.0 - expectedTel * 0.5);
    const active = tl.activeTelegraphs();
    assert.equal(active.length, 1);
    assert.equal(active[0]?.telegraphSec, expectedTel);
    assert.ok(Math.abs((active[0]?.progress ?? 0) - 0.5) < 1e-6);
  }

  // Easing & from/to interpolation + removal immediately after cue fires.
  const tl = createTimeline({
    durationSec: 4.0,
    cues: [
      {
        id: 'beam',
        atSec: 2.0,
        telegraphSec: 1.0,
        ease: 'quadOut',
        from: 10,
        to: 110,
        payload: 'laser',
        tag: 'hazard',
      },
      {
        id: 'early',
        atSec: 0.3,
        telegraphSec: 0.6,
        ease: (t) => t * t,
        payload: 'fast',
      },
      {
        id: 'beyond',
        atSec: 5.0,
        telegraphSec: 2.0,
        payload: 'unreachable',
      },
    ],
  });

  // At t=0.15, early (clamped startSec=0, atSec=0.3) is at progress=0.5, custom ease=0.25.
  tl.step(0.15);
  const earlyTels = tl.activeTelegraphs();
  assert.equal(earlyTels.length, 1);
  assert.equal(earlyTels[0]?.id, 'early');
  assert.equal(earlyTels[0]?.startSec, 0);
  assert.ok(Math.abs((earlyTels[0]?.progress ?? 0) - 0.5) < 1e-6);
  assert.ok(Math.abs((earlyTels[0]?.easedProgress ?? 0) - 0.25) < 1e-6);

  // At t=1.5, beam (startSec=1.0, atSec=2.0) is halfway through quadOut -> eased=0.75, value=85.
  tl.seek(1.5);
  const beamTels = tl.activeTelegraphs();
  assert.equal(beamTels.length, 1);
  const b = beamTels[0]!;
  assert.equal(b.id, 'beam');
  assert.equal(b.tag, 'hazard');
  assert.ok(Math.abs(b.remainingSec - 0.5) < 1e-6);
  assert.ok(Math.abs(b.progress - 0.5) < 1e-6);
  assert.ok(Math.abs(b.easedProgress - EASINGS.quadOut(0.5)) < 1e-6);
  assert.ok(Math.abs(b.value - 85) < 1e-6);

  // Once cue fires at t=2.0, telegraph is no longer active; unreachable cue beyond durationSec never activates.
  const fired = tl.step(0.5);
  assert.deepEqual(
    fired.map((e) => e.id),
    ['beam'],
  );
  assert.equal(tl.activeTelegraphs().length, 0);
  tl.seek(3.5);
  assert.equal(tl.activeTelegraphs().length, 0);
});

test('edge cases: empty cues, zero duration, non-finite/negative inputs never hang or emit NaN', () => {
  const empty = createTimeline({ cues: [] });
  assert.equal(empty.durationSec, 0);
  assert.deepEqual(empty.step(0.016), []);
  assert.equal(empty.complete, true);

  const zeroLoop = createTimeline({
    cues: [{ id: 'instant', atSec: -5, payload: 'clamped' }],
    durationSec: 0,
    loop: true,
  });
  assert.deepEqual(zeroLoop.step(0), []);
  assert.deepEqual(zeroLoop.step(-1), []);
  assert.deepEqual(zeroLoop.step(Number.NaN), []);
  assert.deepEqual(zeroLoop.step(Number.POSITIVE_INFINITY), []);
  const once = zeroLoop.step(0.016);
  assert.equal(once.length, 1);
  assert.equal(once[0]?.atSec, 0);
  assert.equal(zeroLoop.complete, true);
});
