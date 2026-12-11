import assert from 'node:assert/strict';
import test from 'node:test';

import {
  evaluateSynergies,
  type ActiveSynergy,
  type SynergyEvalOptions,
  type SynergyEvalResult,
  type SynergyItem,
  type SynergyRule,
  type SynergyTier,
} from './card-synergy.ts';
import { createDeck } from './deck.ts';
import { createRng } from './rng.ts';

function approx(actual: number, expected: number, eps = 1e-9): void {
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${actual} to be within ${eps} of ${expected}`);
}

test('1. deterministic tag frequency counting, dedupeItemTags, uniqueById, and count weights', () => {
  const items: readonly SynergyItem[] = [
    { id: 'c1', tags: ['fire', 'mage', 'fire'] },
    { id: 'c1', tags: ['fire', 'mage'] },
    { id: 'c2', tags: ['ice', '', 'mage'], count: 2 },
    { id: 'c3', tags: ['arcane'], count: 0 },
    { id: 'c4', tags: ['void'], count: -3 },
  ];

  // Default: dedupeItemTags = true, uniqueById = false
  const def: SynergyEvalResult = evaluateSynergies(items, []);
  assert.deepEqual(Object.keys(def.tagCounts), ['fire', 'ice', 'mage']);
  assert.deepEqual(def.tagCounts, { fire: 2, ice: 2, mage: 4 });
  assert.equal(def.active.length, 0);
  assert.equal(def.totalChips, 0);
  assert.equal(def.totalMult, 1);
  assert.equal(def.totalScore, 0);

  // dedupeItemTags = false counts repeated tag on the same item
  const noDedupe = evaluateSynergies(items, [], { dedupeItemTags: false });
  assert.equal(noDedupe.tagCounts['fire'], 3);
  assert.equal(noDedupe.tagCounts['mage'], 4);

  // uniqueById = true skips duplicate non-empty item IDs for tag counting
  const unique = evaluateSynergies(items, [], { uniqueById: true });
  assert.deepEqual(unique.tagCounts, { fire: 1, ice: 2, mage: 3 });
});

test('2. multi-tier threshold evaluation: highest-tier vs stacked mode and unsorted tier normalization', () => {
  const unsortedTiers: readonly SynergyTier[] = [
    { threshold: 4, label: 'Gold', chips: 50, mult: 2.0, effects: { burn: 6, crit: 0.2 } },
    { threshold: 2, label: 'Bronze', chips: 15, addMult: 1, mult: 1.25, effects: { burn: 2 } },
    { threshold: 6, label: 'Mythic', chips: 120, mult: 3.0, effects: { burn: 15 } },
    { threshold: 0, label: 'InvalidZero', chips: 999, mult: 99 },
    { threshold: Number.NaN, label: 'InvalidNaN', chips: 999, mult: 99 },
  ];
  const ruleHighest: SynergyRule = { id: 'pyro', name: 'Pyromancer', tag: 'fire', tiers: unsortedTiers };
  const ruleStacked: SynergyRule = { ...ruleHighest, stackMode: 'stacked' };
  const items: readonly SynergyItem[] = [
    { tags: ['fire'] },
    { tags: ['fire'] },
    { tags: ['fire'] },
    { tags: ['fire'] },
  ];

  // Highest mode (default): only threshold 4 (Gold) applies; nextThreshold = 6
  const highestRes = evaluateSynergies(items, [ruleHighest]);
  assert.equal(highestRes.active.length, 1);
  const h: ActiveSynergy = highestRes.active[0]!;
  assert.equal(h.ruleId, 'pyro');
  assert.equal(h.name, 'Pyromancer');
  assert.equal(h.count, 4);
  assert.equal(h.stackMode, 'highest');
  assert.equal(h.tierLevel, 2);
  assert.equal(h.tier.label, 'Gold');
  assert.equal(h.activeTiers.length, 1);
  assert.equal(h.nextThreshold, 6);
  assert.equal(h.chips, 50);
  assert.equal(h.addMult, 0);
  approx(h.mult, 2.0);
  assert.deepEqual(h.effects, { burn: 6, crit: 0.2 });
  assert.equal(highestRes.totalChips, 50);
  approx(highestRes.totalMult, 2.0);
  approx(highestRes.totalScore, 100);

  // Stacked mode: both threshold 2 (Bronze) and 4 (Gold) accumulate
  const stackedRes = evaluateSynergies(items, [ruleStacked]);
  const s = stackedRes.active[0]!;
  assert.equal(s.stackMode, 'stacked');
  assert.equal(s.tierLevel, 2);
  assert.equal(s.tier.label, 'Gold');
  assert.equal(s.activeTiers.length, 2);
  assert.equal(s.nextThreshold, 6);
  assert.equal(s.chips, 65); // 15 + 50
  assert.equal(s.addMult, 1); // 1 + 0
  approx(s.mult, 2.5); // 1.25 * 2.0
  assert.deepEqual(s.effects, { burn: 8, crit: 0.2 });
  assert.equal(stackedRes.totalChips, 65);
  approx(stackedRes.totalMult, 5.0); // (baseMult 1 + addMult 1) * 2.5
  approx(stackedRes.totalScore, 325);

  // Global defaultStackMode = 'stacked' applies when rule omits stackMode
  const globalStacked = evaluateSynergies(items, [ruleHighest], { defaultStackMode: 'stacked' });
  assert.deepEqual(globalStacked, stackedRes);

  // Maxed out synergy reports nextThreshold === null
  const maxed = evaluateSynergies([{ tags: ['fire'], count: 6 }], [ruleHighest]);
  assert.equal(maxed.active[0]!.tier.label, 'Mythic');
  assert.equal(maxed.active[0]!.tierLevel, 3);
  assert.equal(maxed.active[0]!.nextThreshold, null);
});

test('3. additive chip + multiplicative mult stacking across items, base options, and multiple rules', () => {
  const items: readonly SynergyItem[] = [
    { id: 'a', tags: ['blade', 'steel'], chips: 10, addMult: 1, mult: 1.5 },
    { id: 'b', tags: ['blade', 'shadow'], chips: 15, mult: 2.0 },
    { id: 'c', tags: ['steel', 'shadow'], chips: 20 },
  ];
  const rules: readonly SynergyRule[] = [
    { id: 'blade_set', tag: 'blade', tiers: [{ threshold: 2, chips: 25, mult: 1.5, effects: { slash: 4 } }] },
    { id: 'steel_set', tag: 'steel', tiers: [{ threshold: 2, chips: 30, addMult: 2, mult: 2.0, effects: { armor: 10 } }] },
    { id: 'shadow_set', tag: 'shadow', tiers: [{ threshold: 2, chips: 10, mult: 1.25, effects: { slash: 2, evade: 0.1 } }] },
  ];
  const opts: SynergyEvalOptions = { baseChips: 5, baseMult: 2 };

  const res = evaluateSynergies(items, rules, opts);
  // baseChips = 5 + (10 + 15 + 20) = 50; synergyChips = 25 + 30 + 10 = 65; totalChips = 115
  assert.equal(res.baseChips, 50);
  assert.equal(res.synergyChips, 65);
  assert.equal(res.totalChips, 115);
  // baseMult = 2 + 1 = 3; synergyAddMult = 2; itemMult = 1.5 * 2.0 = 3; synergyMult = 1.5 * 2.0 * 1.25 = 3.75
  // totalMult = (3 + 2) * 3 * 3.75 = 56.25
  assert.equal(res.baseMult, 3);
  approx(res.itemMult, 3.0);
  assert.equal(res.synergyAddMult, 2);
  approx(res.synergyMult, 3.75);
  approx(res.totalMult, 56.25);
  approx(res.totalScore, 115 * 56.25);
  assert.deepEqual(Object.keys(res.effects), ['armor', 'evade', 'slash']);
  assert.deepEqual(res.effects, { armor: 10, evade: 0.1, slash: 6 });

  // includeItemValues = false ignores item chips/addMult/mult while still counting tags
  const noItemVals = evaluateSynergies(items, rules, { ...opts, includeItemValues: false });
  assert.equal(noItemVals.baseChips, 5);
  assert.equal(noItemVals.totalChips, 70);
  assert.equal(noItemVals.baseMult, 2);
  assert.equal(noItemVals.itemMult, 1);
  approx(noItemVals.totalMult, (2 + 2) * 3.75);
});

test('4. multi-tag rules support matchMode any (default) and all (set intersection)', () => {
  const items: readonly SynergyItem[] = [
    { tags: ['fire'], count: 3 },
    { tags: ['ice'], count: 2 },
    { tags: ['lightning'], count: 1 },
  ];
  const rules: readonly SynergyRule[] = [
    {
      id: 'elemental_any',
      tags: ['fire', 'ice', 'lightning', 'fire'],
      tiers: [{ threshold: 5, label: 'Tri-Element', chips: 40, mult: 1.5 }],
    },
    {
      id: 'steam_all',
      tag: 'fire',
      tags: ['ice'],
      matchMode: 'all',
      tiers: [
        { threshold: 1, label: 'Mist', chips: 10, mult: 1.2 },
        { threshold: 2, label: 'Tempest', chips: 30, mult: 1.6 },
        { threshold: 3, label: 'Cataclysm', chips: 90, mult: 2.5 },
      ],
    },
    {
      id: 'missing_all',
      tags: ['fire', 'earth'],
      matchMode: 'all',
      tiers: [{ threshold: 1, chips: 100, mult: 5 }],
    },
  ];

  const res = evaluateSynergies(items, rules);
  assert.equal(res.active.length, 2);

  const steam = res.active.find((a) => a.ruleId === 'steam_all')!;
  assert.deepEqual(steam.tags, ['fire', 'ice']);
  assert.equal(steam.count, 2); // min(3, 2) = 2
  assert.equal(steam.tier.label, 'Tempest');
  assert.equal(steam.nextThreshold, 3);

  const elem = res.active.find((a) => a.ruleId === 'elemental_any')!;
  assert.deepEqual(elem.tags, ['fire', 'ice', 'lightning']);
  assert.equal(elem.count, 6); // 3 + 2 + 1 (deduped 'fire')
  assert.equal(elem.tier.label, 'Tri-Element');
  assert.equal(elem.nextThreshold, null);
});

test('5. locale-independent deterministic tie-breaking and full permutation invariance', () => {
  const items: readonly SynergyItem[] = [
    { id: '1', tags: ['a', 'b', 'c', 'd'], chips: 10, mult: 1.1 },
    { id: '2', tags: ['a', 'b', 'c', 'd'], chips: 20, mult: 1.3 },
    { id: '3', tags: ['d'], chips: 5, mult: 1.7 },
  ];
  // Tied on priority/tierLevel/count: ASCII codepoint order puts 'Zebra' (90) before 'apple' (97) before 'beta' (98)
  const rules: readonly SynergyRule[] = [
    { id: 'beta', tag: 'b', tiers: [{ threshold: 2, chips: 10, mult: 1.2 }] },
    { id: 'apple', tag: 'a', tiers: [{ threshold: 2, chips: 10, mult: 1.2 }] },
    { id: 'Zebra', tag: 'c', tiers: [{ threshold: 2, chips: 10, mult: 1.2 }] },
    { id: 'high_count', tag: 'd', tiers: [{ threshold: 2, chips: 10, mult: 1.2 }] },
    { id: 'top_prio', tag: 'a', priority: 5, tiers: [{ threshold: 2, chips: 5, mult: 1.1 }] },
  ];

  const baseline = evaluateSynergies(items, rules);
  assert.deepEqual(
    baseline.active.map((a) => a.ruleId),
    ['top_prio', 'high_count', 'Zebra', 'apple', 'beta'],
  );

  // Permute items and rules deterministically across 10 shuffles — JSON output must be bit-identical
  const rng = createRng(424242);
  const expectedJson = JSON.stringify(baseline);
  for (let i = 0; i < 10; i++) {
    const shuffledItems = [...items];
    const shuffledRules = [...rules];
    rng.shuffle(shuffledItems);
    rng.shuffle(shuffledRules);
    const actual = evaluateSynergies(shuffledItems, shuffledRules);
    assert.equal(JSON.stringify(actual), expectedJson);
  }
});

test('6. pure read-only immutability, invalid input guards, and createDeck integration', () => {
  const frozenEffects = Object.freeze({ power: 5, bad: Number.NaN });
  const frozenTier: SynergyTier = Object.freeze({
    threshold: 2.9,
    label: 'Frozen',
    chips: 25,
    mult: 1.5,
    effects: frozenEffects,
  });
  const frozenRule: SynergyRule = Object.freeze({
    id: 'frost',
    tag: 'ice',
    tiers: Object.freeze([frozenTier]),
  });
  const frozenItems: readonly SynergyItem[] = Object.freeze([
    Object.freeze({ id: 'i1', tags: Object.freeze(['ice']), chips: Number.NaN, mult: -2 }),
    Object.freeze({ id: 'i2', tags: Object.freeze(['ice']), chips: 10, mult: Number.POSITIVE_INFINITY }),
  ]);
  const frozenOpts: SynergyEvalOptions = Object.freeze({
    baseChips: Number.NaN,
    baseMult: Number.POSITIVE_INFINITY,
  });

  // Must not throw when inputs are deeply frozen, and invalid numbers sanitize cleanly
  const res = evaluateSynergies(frozenItems, Object.freeze([frozenRule]), frozenOpts);
  assert.equal(res.baseChips, 10);
  assert.equal(res.synergyChips, 25);
  assert.equal(res.totalChips, 35);
  assert.equal(res.baseMult, 1);
  assert.equal(res.itemMult, 1);
  approx(res.totalMult, 1.5);
  approx(res.totalScore, 52.5);
  assert.deepEqual(res.effects, { power: 5 });

  // Integration with engine/core/deck.ts createDeck
  interface Card extends SynergyItem {
    readonly title: string;
  }
  const deck = createDeck<Card>(
    [
      { id: 'c1', title: 'Spark', tags: ['fire'], chips: 10 },
      { id: 'c2', title: 'Ember', tags: ['fire'], chips: 15 },
      { id: 'c3', title: 'Frostbite', tags: ['ice'], chips: 12 },
      { id: 'c4', title: 'Blaze', tags: ['fire'], chips: 20 },
    ],
    createRng(1337),
  );
  deck.draw(4, createRng(1337));
  const handEval = evaluateSynergies(deck.hand, [
    { id: 'pyro', tag: 'fire', tiers: [{ threshold: 3, chips: 30, mult: 2 }] },
  ]);
  assert.equal(handEval.tagCounts['fire'], 3);
  assert.equal(handEval.totalChips, 10 + 15 + 12 + 20 + 30);
  assert.equal(handEval.totalMult, 2);
  assert.equal(handEval.totalScore, 174);
});
