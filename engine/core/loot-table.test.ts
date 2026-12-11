import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createLootTable,
  type LootEntry,
  type LootRarity,
  type LootRollResult,
  type LootTable,
  type LootTableConfig,
  type LootTableSnapshot,
} from './loot-table.ts';
import { createRng } from './rng.ts';

interface GearItem {
  readonly name: string;
  readonly power: number;
}

const SAMPLE_ENTRIES: readonly LootEntry<GearItem, LootRarity>[] = [
  { id: 'stick', item: { name: 'Wooden Stick', power: 2 }, rarity: 'common', weight: 60, tags: ['weapon', 'melee'] },
  { id: 'potion', item: { name: 'Small Potion', power: 1 }, rarity: 'common', weight: 40, tags: ['consumable'] },
  { id: 'dagger', item: { name: 'Iron Dagger', power: 5 }, rarity: 'uncommon', weight: 30, tags: ['weapon', 'melee'] },
  { id: 'staff', item: { name: 'Runic Staff', power: 12 }, rarity: 'rare', weight: 10, tags: ['weapon', 'magic'] },
  { id: 'aegis', item: { name: 'Sky Aegis', power: 24 }, rarity: 'epic', weight: 4, tags: ['armor', 'magic'] },
  { id: 'excalibur', item: { name: 'Excalibur', power: 50 }, rarity: 'legendary', weight: 1, tags: ['weapon', 'melee', 'boss'] },
];

test('1. flat weighted rolls are deterministic and sanitize invalid/duplicate entries', () => {
  const dirtyEntries: readonly LootEntry<string>[] = [
    { id: '', item: 'empty-id', rarity: 'common', weight: 100 },
    { id: 'bad-w0', item: 'zero', rarity: 'common', weight: 0 },
    { id: 'bad-neg', item: 'neg', rarity: 'common', weight: -5 },
    { id: 'bad-nan', item: 'nan', rarity: 'common', weight: Number.NaN },
    { id: 'coin', item: 'Gold Coin', rarity: 'common', weight: 80 },
    { id: 'coin', item: 'Duplicate Coin', rarity: 'legendary', weight: 999 }, // duplicate id ignored
    { id: 'gem', item: 'Ruby', rarity: 'rare', weight: 20 },
  ];

  const tableA: LootTable<string> = createLootTable(dirtyEntries);
  const tableB: LootTable<string> = createLootTable(dirtyEntries);
  const tableC: LootTable<string> = createLootTable(dirtyEntries);

  const rollsA = tableA.rollMany(40, createRng(12345));
  const rollsB = tableB.rollMany(40, createRng(12345));
  const rollsC = tableC.rollMany(40, createRng(99999));

  assert.equal(rollsA.length, 40);
  assert.deepEqual(rollsA, rollsB);
  assert.notDeepEqual(rollsA, rollsC);
  assert.equal(tableA.totalRolls, 40);
  assert.equal(rollsA[0]!.rollNumber, 1);
  assert.equal(rollsA[39]!.rollNumber, 40);

  // Duplicate id and invalid entries never appear
  for (const r of rollsA) {
    assert.ok(r.id === 'coin' || r.id === 'gem');
    assert.notEqual(r.item, 'Duplicate Coin');
    assert.equal(r.pityTriggered, false);
    assert.equal(r.triggeredRarity, null);
  }
  assert.equal(tableA.getDropCount('coin') + tableA.getDropCount('gem'), 40);
  assert.equal(tableA.getDropCount('missing'), 0);

  // Empty table and non-positive counts return null / [] without mutating state
  const empty = createLootTable<string>([]);
  assert.equal(empty.roll(createRng(1)), null);
  assert.deepEqual(empty.rollMany(5, createRng(1)), []);
  assert.deepEqual(tableA.rollMany(0, createRng(1)), []);
  assert.deepEqual(tableA.rollMany(-3, createRng(1)), []);
  assert.equal(tableA.totalRolls, 40);
});

test('2. two-stage rarityWeights tier-then-item weighting preserves tier odds', () => {
  // 10 common items with huge internal weights vs 1 rare item with weight 1;
  // rarityWeights 50/50 guarantees ~50% rare drops regardless of common pool bloat!
  const entries: LootEntry<string>[] = [];
  for (let i = 0; i < 10; i++) {
    entries.push({ id: `c${i}`, item: `Common ${i}`, rarity: 'common', weight: 100 });
  }
  entries.push({ id: 'r_low', item: 'Rare Low', rarity: 'rare', weight: 1 });
  entries.push({ id: 'r_high', item: 'Rare High', rarity: 'rare', weight: 3 });
  entries.push({ id: 'l_zero', item: 'Zero-Tier Leg', rarity: 'legendary', weight: 999 });

  const cfg: LootTableConfig = { rarityWeights: { common: 50, rare: 50, legendary: 0 } };
  const table = createLootTable(entries, cfg);
  const rolls = table.rollMany(400, createRng(2026));

  let commonHits = 0;
  let rareLowHits = 0;
  let rareHighHits = 0;
  let legHits = 0;
  for (const r of rolls) {
    if (r.rarity === 'common') commonHits++;
    else if (r.id === 'r_low') rareLowHits++;
    else if (r.id === 'r_high') rareHighHits++;
    else if (r.rarity === 'legendary') legHits++;
  }

  // Zero-weighted tier never drops on normal rolls
  assert.equal(legHits, 0);
  // Tier ratio ~50/50 (within generous statistical margin for 400 rolls)
  assert.ok(commonHits > 150 && commonHits < 250, `expected ~200 common, got ${commonHits}`);
  assert.ok(rareLowHits + rareHighHits > 150 && rareLowHits + rareHighHits < 250);
  // Within rare tier, r_high (weight 3) strongly outnumbers r_low (weight 1)
  assert.ok(rareHighHits > rareLowHits * 2, `expected r_high (${rareHighHits}) > 2x r_low (${rareLowHits})`);

  // Explicitly filtering to a zero-weighted tier falls back cleanly to flat entry weights
  const forcedLeg = table.roll(createRng(7), { rarity: 'legendary' });
  assert.equal(forcedLeg?.id, 'l_zero');
});

test('3. minRoll gating, maxDrops caps, and tags/rarity/minRarity/excludeIds filters', () => {
  const entries: readonly LootEntry<string>[] = [
    { id: 'starter', item: 'Starter', rarity: 'common', weight: 10, maxDrops: 2, tags: ['basic'] },
    { id: 'mid', item: 'Midgame', rarity: 'rare', weight: 10, minRoll: 3, maxDrops: 1, tags: ['boss', 'weapon'] },
    { id: 'late', item: 'Lategame', rarity: 'epic', weight: 10, minRoll: 4, maxDrops: 1, tags: ['boss', 'weapon', 'fire'] },
    { id: 'blocked', item: 'Blocked', rarity: 'common', weight: 10, maxDrops: 0 },
  ];
  const table = createLootTable(entries);
  const rng = createRng(55);

  // Rolls 1 and 2 can only drop 'starter' ('mid' needs roll >= 3, 'late' >= 4, 'blocked' has maxDrops 0)
  const r1 = table.roll(rng)!;
  const r2 = table.roll(rng)!;
  assert.equal(r1.id, 'starter');
  assert.equal(r2.id, 'starter');
  assert.equal(table.getDropCount('starter'), 2);

  // Roll 3: 'starter' exhausted (maxDrops 2), 'mid' unlocks at roll 3, 'late' still gated (minRoll 4)
  const r3 = table.roll(rng)!;
  assert.equal(r3.id, 'mid');
  assert.equal(r3.rollNumber, 3);

  // Roll 4 with tag intersection mismatch returns null and does NOT advance totalRolls
  assert.equal(table.roll(rng, { tags: ['boss', 'ice'] }), null);
  assert.equal(table.totalRolls, 3);

  // Roll 4 with matching multi-tag filter + minRarity unlocks 'late'
  const r4 = table.roll(rng, { tags: ['boss', 'fire'], minRarity: 'rare' })!;
  assert.equal(r4.id, 'late');
  assert.equal(r4.rollNumber, 4);

  // All entries exhausted -> further rolls return null, rollMany returns []
  assert.equal(table.roll(rng), null);
  assert.deepEqual(table.rollMany(5, rng), []);

  // Filter checks on full sample table
  const full = createLootTable(SAMPLE_ENTRIES);
  const magicWeapons = full.rollMany(20, createRng(88), { tags: ['weapon', 'magic'] });
  assert.equal(magicWeapons.length, 20);
  assert.ok(magicWeapons.every((r) => r.id === 'staff'));

  const epicPlus = full.rollMany(30, createRng(99), { minRarity: 'epic', excludeIds: ['aegis'] });
  assert.equal(epicPlus.length, 30);
  assert.ok(epicPlus.every((r) => r.id === 'excalibur'));

  // Unknown minRarity returns null cleanly
  assert.equal(full.roll(createRng(1), { minRarity: 'mythic' as LootRarity }), null);
});

test('4. deterministic multi-tier pity guarantees, priority order, and eligible-pool guard', () => {
  // Common has 100% weight via rarityWeights (rare/epic/legendary = 0) so only pity triggers them!
  const table = createLootTable(SAMPLE_ENTRIES, {
    rarityWeights: { common: 100, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
    pityRules: [
      { minRarity: 'rare', guaranteeAfter: 3 },
      { minRarity: 'legendary', guaranteeAfter: 6 },
    ],
  });
  const rng = createRng(777);

  // Rolls 1-2: common, both pity counters increment
  const r1 = table.roll(rng)!;
  assert.equal(r1.rarity, 'common');
  assert.equal(r1.pityTriggered, false);
  assert.equal(table.getPityCount('rare'), 1);
  assert.equal(table.getPityCount('legendary'), 1);

  const r2 = table.roll(rng)!;
  assert.equal(r2.rarity, 'common');
  assert.equal(table.getPityCount('rare'), 2);
  assert.equal(table.getPityCount('legendary'), 2);

  // Roll 3: rare pity triggers (2 + 1 >= 3); rare resets to 0, legendary increments to 3 (assuming non-legendary picked)
  const r3 = table.roll(rng)!;
  assert.equal(r3.pityTriggered, true);
  assert.equal(r3.triggeredRarity, 'rare');
  assert.ok(r3.rarity === 'rare' || r3.rarity === 'epic' || r3.rarity === 'legendary');
  assert.equal(table.getPityCount('rare'), 0);

  // Drive cleanly to roll 6 where BOTH rare (at 2 -> 3) AND legendary (at 5 -> 6) coincide!
  // Reset and exclude legendary on roll 3 so roll 3 is definitely rare/epic, then roll 6 hits both rules simultaneously.
  table.reset();
  const rng2 = createRng(42);
  table.roll(rng2); // roll 1: common (rare=1, leg=1)
  table.roll(rng2); // roll 2: common (rare=2, leg=2)
  const roll3 = table.roll(rng2, { excludeIds: ['excalibur'] })!; // roll 3: rare pity triggers -> rare=0, leg=3
  assert.equal(roll3.pityTriggered, true);
  assert.equal(roll3.triggeredRarity, 'rare');
  assert.equal(table.getPityCount('rare'), 0);
  assert.equal(table.getPityCount('legendary'), 3);

  table.roll(rng2); // roll 4: common (rare=1, leg=4)
  table.roll(rng2); // roll 5: common (rare=2, leg=5)

  // Roll 6 filtered to common: eligible pool has NO >= rare entries -> pity cannot trigger, counters increment!
  const blockedRoll6 = table.roll(rng2, { rarity: 'common' })!;
  assert.equal(blockedRoll6.rarity, 'common');
  assert.equal(blockedRoll6.pityTriggered, false);
  assert.equal(table.getPityCount('rare'), 3);
  assert.equal(table.getPityCount('legendary'), 6);

  // Roll 7 (unfiltered): BOTH rare (3+1>=3) and legendary (6+1>=6) are ready -> highest target rarity ('legendary') wins and resets BOTH!
  const roll7 = table.roll(rng2)!;
  assert.equal(roll7.pityTriggered, true);
  assert.equal(roll7.triggeredRarity, 'legendary');
  assert.equal(roll7.id, 'excalibur');
  assert.equal(table.getPityCount('legendary'), 0);
  assert.equal(table.getPityCount('rare'), 0);

  // Natural high-rarity drop resets satisfied pity without setting pityTriggered
  const natTable = createLootTable(SAMPLE_ENTRIES, {
    pityRules: [{ minRarity: 'rare', guaranteeAfter: 5 }],
  });
  const natRoll = natTable.roll(createRng(1), { rarity: 'epic' })!;
  assert.equal(natRoll.pityTriggered, false);
  assert.equal(natRoll.triggeredRarity, null);
  assert.equal(natTable.getPityCount('rare'), 0);
});

test('5. rollUniqueDraft produces non-repeating drafts and is side-effect-free by default', () => {
  const table = createLootTable(SAMPLE_ENTRIES, {
    pityRules: [{ minRarity: 'legendary', guaranteeAfter: 2 }],
  });
  const rng = createRng(31415);

  // Advance 1 roll so legendary pity is primed (counter = 1, next consuming roll would guarantee legendary)
  const prime = table.roll(rng, { rarity: 'common' })!;
  assert.equal(prime.rarity, 'common');
  assert.equal(table.totalRolls, 1);
  assert.equal(table.getPityCount('legendary'), 1);

  const snapBefore = table.snapshot();

  // Default rollUniqueDraft (consumePity: false) draws 4 distinct IDs without mutating table state!
  const draft: readonly LootRollResult<GearItem, LootRarity>[] = table.rollUniqueDraft(4, createRng(101));
  assert.equal(draft.length, 4);
  assert.equal(new Set(draft.map((d) => d.id)).size, 4);
  assert.ok(draft.every((d) => d.pityTriggered === false));
  assert.deepEqual(table.snapshot(), snapBefore);

  // Requesting more than pool size returns all distinct eligible entries (6 total, minus 1 excluded = 5)
  const fullDraft = table.rollUniqueDraft(10, createRng(202), { excludeIds: ['stick'] });
  assert.equal(fullDraft.length, 5);
  assert.equal(new Set(fullDraft.map((d) => d.id)).size, 5);
  assert.ok(fullDraft.every((d) => d.id !== 'stick'));
  assert.deepEqual(table.snapshot(), snapBefore);

  // Passing consumePity: true advances totalRolls, dropCounts, and triggers primed pity on the first slot!
  const committedDraft = table.rollUniqueDraft(3, createRng(303), { consumePity: true });
  assert.equal(committedDraft.length, 3);
  assert.equal(new Set(committedDraft.map((d) => d.id)).size, 3);
  assert.equal(committedDraft[0]!.pityTriggered, true);
  assert.equal(committedDraft[0]!.id, 'excalibur');
  assert.equal(committedDraft[1]!.pityTriggered, false);
  assert.equal(table.totalRolls, 4);
  assert.equal(table.getDropCount('excalibur'), 1);
});

test('6. custom rarity tiers & JSON-safe snapshot/restore continuation', () => {
  type CustomTier = 'bronze' | 'silver' | 'gold';
  const customEntries: readonly LootEntry<string, CustomTier>[] = [
    { id: 'b1', item: 'Bronze Key', rarity: 'bronze', weight: 10 },
    { id: 's1', item: 'Silver Key', rarity: 'silver', weight: 5 },
    { id: 'g1', item: 'Gold Key', rarity: 'gold', weight: 1, maxDrops: 3 },
  ];
  const cfg: LootTableConfig<CustomTier> = {
    rarityOrder: ['bronze', 'silver', 'gold'],
    rarityWeights: { bronze: 70, silver: 25, gold: 5 },
    pityRules: [{ minRarity: 'gold', guaranteeAfter: 5 }],
  };

  const tableA = createLootTable(customEntries, cfg);
  const rngA = createRng(8080);
  tableA.rollMany(7, rngA);

  const snap: LootTableSnapshot = tableA.snapshot();
  const roundTripped = JSON.parse(JSON.stringify(snap)) as LootTableSnapshot;
  assert.deepEqual(roundTripped, snap);
  assert.equal(roundTripped.totalRolls, 7);

  const tableB = createLootTable(customEntries, cfg);
  tableB.restore(roundTripped);
  assert.deepEqual(tableB.snapshot(), snap);

  // Post-restore continuation with synchronized RNGs matches bit-for-bit
  const nextA = tableA.rollMany(15, createRng(4242));
  const nextB = tableB.rollMany(15, createRng(4242));
  assert.deepEqual(nextA, nextB);
  assert.deepEqual(tableA.snapshot(), tableB.snapshot());

  // Malformed snapshot values are sanitized cleanly
  tableB.restore({
    totalRolls: -10,
    pityCounters: { gold: Number.NaN, unknown: 99 },
    dropCounts: { g1: -4, phantom: 5, b1: 2.9 },
  });
  assert.equal(tableB.totalRolls, 0);
  assert.equal(tableB.getPityCount('gold'), 0);
  assert.equal(tableB.getDropCount('g1'), 0);
  assert.equal(tableB.getDropCount('phantom'), 0);
  assert.equal(tableB.getDropCount('b1'), 2);
});
