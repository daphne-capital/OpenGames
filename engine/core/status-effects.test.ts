import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createStatusEffectManager,
  type ActiveStatusEffect,
  type StatusEffectManager,
  type StatusEffectSnapshot,
  type StatusEffectSpec,
  type StatusStackMode,
  type StatusTickEvent,
} from './status-effects.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. apply modes (stack, refresh, replace, ignore) and validation', () => {
  const mgr: StatusEffectManager = createStatusEffectManager();
  const modes: readonly StatusStackMode[] = ['stack', 'refresh', 'replace', 'ignore'];
  assert.equal(modes.length, 4);

  // Invalid specs rejected cleanly
  assert.equal(mgr.apply({ id: '', durationSec: 5 }), null);
  assert.equal(mgr.apply({ id: 'bad0', durationSec: 0 }), null);
  assert.equal(mgr.apply({ id: 'badNeg', durationSec: -2 }), null);
  assert.equal(mgr.apply({ id: 'badNaN', durationSec: Number.NaN }), null);
  assert.equal(mgr.apply({ id: 'badInf', durationSec: Number.POSITIVE_INFINITY }), null);
  assert.equal(mgr.list().length, 0);

  // Stack mode with maxStacks cap + preserved tickAccumSec
  const poisonSpec: StatusEffectSpec = {
    id: 'poison',
    durationSec: 4,
    stackMode: 'stack',
    maxStacks: 3,
    tickIntervalSec: 1,
    tickMagnitude: 5,
    tags: ['debuff', 'poison', 'debuff'],
    sourceId: 'viper-1',
  };
  const first: ActiveStatusEffect | null = mgr.apply(poisonSpec);
  assert.ok(first);
  assert.deepEqual(first.tags, ['debuff', 'poison']);
  assert.equal(first.stacks, 1);
  assert.equal(first.order, 1);
  assert.equal(mgr.has('poison'), true);
  assert.equal(mgr.hasTag('debuff'), true);
  assert.equal(mgr.stacksOf('poison'), 1);

  // Defensive clone check
  (first.tags as string[]).push('mutated');
  assert.deepEqual(mgr.get('poison')?.tags, ['debuff', 'poison']);

  // Advance 0.6s, then re-apply stack: stacks++, duration refreshed, tickAccumSec preserved
  mgr.step(0.6);
  const second = mgr.apply({ id: 'poison', durationSec: 4, stackMode: 'stack' });
  assert.ok(second);
  assert.equal(second.stacks, 2);
  approx(second.remainingSec, 4);
  approx(second.tickAccumSec, 0.6);
  assert.equal(second.order, 1);

  // Cap at maxStacks = 3 even when adding 5 stacks
  const capped = mgr.apply({ id: 'poison', durationSec: 4, stackMode: 'stack', stacks: 5 });
  assert.ok(capped);
  assert.equal(capped.stacks, 3);
  assert.equal(mgr.stacksOf('poison'), 3);

  // Refresh mode: resets duration, keeps stacks and tick progress
  mgr.step(0.2);
  const refreshed = mgr.apply({ id: 'poison', durationSec: 6, stackMode: 'refresh', stacks: 2 });
  assert.ok(refreshed);
  assert.equal(refreshed.stacks, 3);
  approx(refreshed.remainingSec, 6);
  approx(refreshed.tickAccumSec, 0.8);
  assert.equal(refreshed.order, 1);

  // Ignore mode: returns null and leaves active effect unchanged
  const ignored = mgr.apply({ id: 'poison', durationSec: 10, stackMode: 'ignore', stacks: 1 });
  assert.equal(ignored, null);
  approx(mgr.get('poison')?.remainingSec ?? 0, 6);

  // Replace mode: resets stacks, tickAccumSec, tags, and bumps order
  const replaced = mgr.apply({
    id: 'poison',
    durationSec: 2,
    stackMode: 'replace',
    stacks: 1,
    tickIntervalSec: 1,
    tickMagnitude: 2,
    tags: ['toxic'],
  });
  assert.ok(replaced);
  assert.equal(replaced.stacks, 1);
  approx(replaced.remainingSec, 2);
  approx(replaced.tickAccumSec, 0);
  assert.deepEqual(replaced.tags, ['toxic']);
  assert.equal(replaced.sourceId, undefined);
  assert.equal(replaced.order, 2);
});

test('2. periodic ticks, DoT scaling, exact multi-step equivalence, and callback re-entrancy', () => {
  // Compare 3x step(1) vs single step(3) vs overshoot step(5)
  const makeDot = (): StatusEffectManager => {
    const m = createStatusEffectManager();
    m.apply({
      id: 'burn',
      durationSec: 3,
      stacks: 2,
      maxStacks: 5,
      stackMode: 'stack',
      tickIntervalSec: 1,
      tickMagnitude: 4,
      tags: ['fire', 'debuff'],
      sourceId: 'mage',
    });
    return m;
  };

  const mSmall = makeDot();
  const smallEvents: StatusTickEvent[] = [...mSmall.step(1), ...mSmall.step(1), ...mSmall.step(1)];
  const mSingle = makeDot();
  const singleEvents = mSingle.step(3);
  const mOvershoot = makeDot();
  const overshootEvents = mOvershoot.step(5);

  assert.equal(smallEvents.length, 4);
  assert.deepEqual(singleEvents, smallEvents);
  assert.deepEqual(overshootEvents, smallEvents);
  assert.deepEqual(
    smallEvents.map((e) => [e.kind, e.magnitude, e.remainingSec, e.stacks]),
    [
      ['tick', 8, 2, 2],
      ['tick', 8, 1, 2],
      ['tick', 8, 0, 2],
      ['expire', 0, 0, 2],
    ],
  );
  assert.equal(mSmall.has('burn'), false);

  // Floating-point drift safety: 10 steps of 0.1s on 1.0s duration / 0.1s interval
  const mFloat = createStatusEffectManager();
  mFloat.apply({ id: 'regen', durationSec: 1.0, tickIntervalSec: 0.1, tickMagnitude: 3, tags: ['buff'] });
  const floatEvents: StatusTickEvent[] = [];
  for (let i = 0; i < 10; i++) {
    floatEvents.push(...mFloat.step(0.1));
  }
  assert.equal(floatEvents.filter((e) => e.kind === 'tick').length, 10);
  assert.equal(floatEvents.filter((e) => e.kind === 'expire').length, 1);
  assert.equal(mFloat.has('regen'), false);

  // Invalid dt values are no-ops
  const mGuard = createStatusEffectManager();
  mGuard.apply({ id: 'shield', durationSec: 2, tickIntervalSec: 0.5, tickMagnitude: 1 });
  assert.deepEqual(mGuard.step(0), []);
  assert.deepEqual(mGuard.step(-1), []);
  assert.deepEqual(mGuard.step(Number.NaN), []);
  assert.deepEqual(mGuard.step(Number.POSITIVE_INFINITY), []);
  approx(mGuard.get('shield')?.remainingSec ?? 0, 2);

  // Re-entrant callback dispelling effect mid-step stops subsequent ticks and expire
  const mReent = createStatusEffectManager();
  mReent.apply({ id: 'curse', durationSec: 3, tickIntervalSec: 1, tickMagnitude: 10 });
  const cbLog: string[] = [];
  const returned = mReent.step(3, (ev) => {
    cbLog.push(`${ev.kind}:${ev.id}:${ev.magnitude}`);
    if (ev.kind === 'tick') mReent.dispel('curse');
  });
  assert.deepEqual(cbLog, ['tick:curse:10']);
  assert.equal(returned.length, 1);
  assert.equal(mReent.has('curse'), false);
});

test('3. per-stack and cross-effect stat multiplier aggregation', () => {
  const mgr = createStatusEffectManager();
  assert.equal(mgr.getStatMultiplier('speed'), 1);
  assert.equal(mgr.getStatMultiplier(''), 1);

  mgr.apply({
    id: 'chill',
    durationSec: 5,
    stackMode: 'stack',
    maxStacks: 4,
    stacks: 2,
    statMultipliers: { speed: 0.8, attackSpeed: 0.9 },
  });
  approx(mgr.getStatMultiplier('speed'), 0.8 * 0.8);
  approx(mgr.getStatMultiplier('attackSpeed'), 0.9 * 0.9);
  assert.equal(mgr.getStatMultiplier('armor'), 1);

  // Cross-effect aggregation with buff
  mgr.apply({
    id: 'haste',
    durationSec: 2,
    statMultipliers: { speed: 1.5, damage: 1.25 },
  });
  approx(mgr.getStatMultiplier('speed'), 0.64 * 1.5);
  approx(mgr.getStatMultiplier('damage'), 1.25);

  // Root/stun (0x) and negative/NaN sanitization
  mgr.apply({
    id: 'root',
    durationSec: 1,
    statMultipliers: { speed: -0.5, armor: Number.NaN, crit: Number.POSITIVE_INFINITY },
  });
  assert.equal(mgr.getStatMultiplier('speed'), 0);
  assert.equal(mgr.getStatMultiplier('armor'), 1);
  assert.equal(mgr.getStatMultiplier('crit'), 1);

  // After root & haste expire, chill remains
  mgr.step(2.5);
  assert.equal(mgr.has('root'), false);
  assert.equal(mgr.has('haste'), false);
  approx(mgr.getStatMultiplier('speed'), 0.64);
  assert.equal(mgr.getStatMultiplier('damage'), 1);
});

test('4. ID and tag immunity lifecycle', () => {
  const mgr = createStatusEffectManager();
  mgr.setImmunity('stun', true);
  mgr.setImmunity('fire', true);
  assert.equal(mgr.isImmune('stun'), true);
  assert.equal(mgr.isImmune('fire'), true);
  assert.equal(mgr.isImmune('ice'), false);

  // Blocked by exact ID
  assert.equal(mgr.apply({ id: 'stun', durationSec: 2, tags: ['cc'] }), null);
  // Blocked by tag
  assert.equal(mgr.apply({ id: 'burn', durationSec: 3, tags: ['debuff', 'fire'] }), null);
  // Allowed when neither id nor tag is immune
  assert.ok(mgr.apply({ id: 'chill', durationSec: 3, tags: ['debuff', 'ice'] }));
  assert.equal(mgr.has('chill'), true);

  // Revoke fire immunity
  mgr.setImmunity('fire', false);
  assert.equal(mgr.isImmune('fire'), false);
  assert.ok(mgr.apply({ id: 'burn', durationSec: 3, tags: ['debuff', 'fire'] }));

  // clear() keeps immunities; clear(true) removes immunities
  mgr.clear();
  assert.equal(mgr.list().length, 0);
  assert.equal(mgr.isImmune('stun'), true);
  mgr.clear(true);
  assert.equal(mgr.isImmune('stun'), false);
});

test('5. ordered cleanse (oldest/newest, tag, count) and exact dispel', () => {
  const mgr = createStatusEffectManager();
  mgr.apply({ id: 'poison', durationSec: 5, tags: ['debuff', 'dot'] });
  mgr.apply({ id: 'haste', durationSec: 5, tags: ['buff'] });
  mgr.apply({ id: 'burn', durationSec: 5, tags: ['debuff', 'dot'] });
  mgr.apply({ id: 'curse', durationSec: 5, tags: ['debuff'] });

  // Cleanse 1 oldest debuff -> poison
  assert.deepEqual(mgr.cleanse('debuff', 1), ['poison']);
  assert.equal(mgr.has('poison'), false);
  assert.equal(mgr.has('haste'), true);

  // Replace burn so its order becomes newest (after curse)
  mgr.apply({ id: 'burn', durationSec: 5, stackMode: 'replace', tags: ['debuff', 'dot'] });

  // Cleanse 1 newest debuff -> burn (not curse!)
  assert.deepEqual(mgr.cleanse('debuff', 1, 'newest'), ['burn']);
  assert.equal(mgr.has('burn'), false);
  assert.equal(mgr.has('curse'), true);

  // Zero count cleanse does nothing
  assert.deepEqual(mgr.cleanse('debuff', 0), []);
  assert.equal(mgr.has('curse'), true);

  // Exact dispel
  assert.equal(mgr.dispel('haste'), true);
  assert.equal(mgr.dispel('haste'), false);
  assert.equal(mgr.dispel('debuff'), false); // dispel matches ID, not tag

  // Cleanse all remaining
  mgr.apply({ id: 'regen', durationSec: 4, tags: ['buff'] });
  assert.deepEqual(mgr.cleanse(), ['curse', 'regen']);
  assert.equal(mgr.list().length, 0);
});

test('6. JSON-safe snapshot/restore and deterministic post-restore replay', () => {
  const mgrA = createStatusEffectManager();
  mgrA.setImmunity('fear', true);
  mgrA.setImmunity('bleed', true);
  mgrA.apply({
    id: 'poison',
    durationSec: 4,
    stackMode: 'stack',
    maxStacks: 5,
    stacks: 2,
    tickIntervalSec: 1,
    tickMagnitude: 6,
    statMultipliers: { speed: 0.9 },
    tags: ['debuff', 'poison'],
    sourceId: 'spider',
  });
  mgrA.apply({
    id: 'aura',
    durationSec: 5,
    statMultipliers: { damage: 1.2 },
    tags: ['buff'],
  });
  mgrA.step(1.4); // 1 tick fired, tickAccumSec = 0.4, remainingSec = 2.6

  const snap: StatusEffectSnapshot = mgrA.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as StatusEffectSnapshot;
  assert.deepEqual(roundTripped, snap);
  assert.deepEqual(roundTripped.immunities, ['bleed', 'fear']);

  const mgrB = createStatusEffectManager();
  mgrB.restore(roundTripped);

  assert.deepEqual(mgrB.snapshot(), snap);
  approx(mgrB.getStatMultiplier('speed'), mgrA.getStatMultiplier('speed'));
  approx(mgrB.getStatMultiplier('damage'), mgrA.getStatMultiplier('damage'));
  assert.equal(mgrB.isImmune('fear'), true);
  assert.equal(mgrB.isImmune('bleed'), true);

  // Stepping both managers forward produces identical tick/expire streams
  const eventsA = [...mgrA.step(0.7), ...mgrA.step(1.0), ...mgrA.step(1.5)];
  const eventsB = [...mgrB.step(0.7), ...mgrB.step(1.0), ...mgrB.step(1.5)];
  assert.deepEqual(eventsB, eventsA);
  assert.deepEqual(mgrB.snapshot(), mgrA.snapshot());

  // Newly applied effect after restore receives strictly higher order
  mgrB.apply({ id: 'post', durationSec: 3, tags: ['buff'] });
  const postOrder = mgrB.get('post')?.order ?? 0;
  const auraOrder = mgrB.get('aura')?.order ?? 0;
  assert.ok(postOrder > auraOrder);
});
