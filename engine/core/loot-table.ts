/**
 * Pure deterministic weighted & rarity-tiered loot table with pity guarantees,
 * non-repeating unique drafts, drop caps, and JSON-safe snapshot/restore.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

import type { RngInterface } from './types.ts';

export type LootRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
const DEFAULT_RARITY_ORDER: readonly LootRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export interface LootEntry<T, TRarity extends string = LootRarity> {
  readonly id: string; readonly item: T; readonly rarity: TRarity; readonly weight: number;
  readonly minRoll?: number; readonly maxDrops?: number; readonly tags?: readonly string[];
}
export interface LootPityRule<TRarity extends string = LootRarity> {
  readonly minRarity: TRarity; readonly guaranteeAfter: number;
}
export interface LootTableConfig<TRarity extends string = LootRarity> {
  readonly rarityOrder?: readonly TRarity[];
  readonly rarityWeights?: Readonly<Partial<Record<TRarity, number>>>;
  readonly pityRules?: readonly LootPityRule<TRarity>[];
}
export interface LootRollOptions<TRarity extends string = LootRarity> {
  readonly rarity?: TRarity; readonly minRarity?: TRarity; readonly tags?: readonly string[];
  readonly excludeIds?: readonly string[]; readonly consumePity?: boolean;
}
export interface LootRollResult<T, TRarity extends string = LootRarity> {
  readonly id: string; readonly item: T; readonly rarity: TRarity;
  readonly pityTriggered: boolean; readonly triggeredRarity: TRarity | null; readonly rollNumber: number;
}
export interface LootTableSnapshot {
  readonly totalRolls: number;
  readonly pityCounters: Readonly<Record<string, number>>;
  readonly dropCounts: Readonly<Record<string, number>>;
}
export interface LootTable<T, TRarity extends string = LootRarity> {
  readonly totalRolls: number;
  roll(rng: RngInterface, opts?: LootRollOptions<TRarity>): LootRollResult<T, TRarity> | null;
  rollMany(count: number, rng: RngInterface, opts?: LootRollOptions<TRarity>): readonly LootRollResult<T, TRarity>[];
  rollUniqueDraft(count: number, rng: RngInterface, opts?: LootRollOptions<TRarity>): readonly LootRollResult<T, TRarity>[];
  getPityCount(minRarity: TRarity): number; getDropCount(id: string): number;
  snapshot(): LootTableSnapshot; restore(snap: LootTableSnapshot): void; reset(): void;
}

interface NormEntry<T, TRarity extends string> {
  readonly id: string; readonly item: T; readonly rarity: TRarity; readonly weight: number;
  readonly minRoll: number; readonly maxDrops: number; readonly tags: ReadonlySet<string>;
}

const posInt = (v: number | undefined): number => (v !== undefined && Number.isFinite(v) && v >= 1 ? Math.floor(v) : 0);
const nonNegInt = (v: number | undefined): number => (v !== undefined && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

export function createLootTable<T, TRarity extends string = LootRarity>(
  entries: readonly LootEntry<T, TRarity>[],
  config: LootTableConfig<TRarity> = {},
): LootTable<T, TRarity> {
  const rarityOrder: string[] = [], rarityRank = new Map<string, number>();
  const register = (r: string): void => { if (r && !rarityRank.has(r)) { rarityRank.set(r, rarityOrder.length); rarityOrder.push(r); } };
  if (config.rarityOrder && config.rarityOrder.length > 0) {
    for (const r of config.rarityOrder) register(r);
  } else {
    for (const r of DEFAULT_RARITY_ORDER) register(r);
    for (const e of entries) register(e.rarity);
    for (const p of config.pityRules ?? []) register(p.minRarity);
  }
  const rankOf = (r: string): number => rarityRank.get(r) ?? -1;

  const normEntries: NormEntry<T, TRarity>[] = [], knownIds = new Set<string>();
  for (const e of entries) {
    if (!e.id || knownIds.has(e.id) || !Number.isFinite(e.weight) || e.weight <= 0) continue;
    knownIds.add(e.id);
    normEntries.push({
      id: e.id, item: e.item, rarity: e.rarity, weight: e.weight,
      minRoll: e.minRoll !== undefined && Number.isFinite(e.minRoll) ? Math.max(1, Math.floor(e.minRoll)) : 1,
      maxDrops: e.maxDrops !== undefined && Number.isFinite(e.maxDrops) ? Math.max(0, Math.floor(e.maxDrops)) : Number.POSITIVE_INFINITY,
      tags: new Set((e.tags ?? []).filter((t) => t.length > 0)),
    });
  }

  const rarityWeights = new Map<string, number>();
  if (config.rarityWeights) {
    for (const r of rarityOrder) { const w = config.rarityWeights[r as TRarity]; if (w !== undefined && Number.isFinite(w) && w > 0) rarityWeights.set(r, w); }
  }
  const useRarityWeights = config.rarityWeights !== undefined;

  const pityByRarity = new Map<TRarity, number>();
  for (const rule of config.pityRules ?? []) {
    const cap = posInt(rule.guaranteeAfter), prev = pityByRarity.get(rule.minRarity);
    if (cap > 0 && rankOf(rule.minRarity) >= 0 && (prev === undefined || cap < prev)) pityByRarity.set(rule.minRarity, cap);
  }
  const pityRules: readonly LootPityRule<TRarity>[] = Array.from(pityByRarity.entries())
    .map(([minRarity, guaranteeAfter]) => ({ minRarity, guaranteeAfter }))
    .sort((a, b) => rankOf(b.minRarity) - rankOf(a.minRarity));

  let totalRolls = 0;
  const pityCounters = new Map<TRarity, number>(), dropCounts = new Map<string, number>();
  const initCounters = (): void => { totalRolls = 0; pityCounters.clear(); dropCounts.clear(); for (const r of pityRules) pityCounters.set(r.minRarity, 0); };
  initCounters();

  const selectWeighted = (pool: readonly NormEntry<T, TRarity>[], rng: RngInterface): NormEntry<T, TRarity> => {
    if (useRarityWeights) {
      const buckets = new Map<string, NormEntry<T, TRarity>[]>();
      for (const e of pool) { const list = buckets.get(e.rarity); if (list) list.push(e); else buckets.set(e.rarity, [e]); }
      const tiers: { readonly item: string; readonly weight: number }[] = [];
      for (const r of rarityOrder) { const w = rarityWeights.get(r); if (w !== undefined && w > 0 && buckets.has(r)) tiers.push({ item: r, weight: w }); }
      if (tiers.length > 0) {
        const chosenTier = tiers.length === 1 ? tiers[0]!.item : rng.weighted(tiers);
        return rng.weighted(buckets.get(chosenTier)!.map((e) => ({ item: e, weight: e.weight })));
      }
    }
    return rng.weighted(pool.map((e) => ({ item: e, weight: e.weight })));
  };

  const pickEntry = (
    rng: RngInterface, opts: LootRollOptions<TRarity> | undefined,
    extraExcluded: ReadonlySet<string> | null, consumePity: boolean,
  ): LootRollResult<T, TRarity> | null => {
    const nextRoll = totalRolls + 1;
    if (opts?.minRarity !== undefined && rankOf(opts.minRarity) < 0) return null;
    const minRank = opts?.minRarity !== undefined ? rankOf(opts.minRarity) : Number.NEGATIVE_INFINITY;
    const exclude = opts?.excludeIds && opts.excludeIds.length > 0 ? new Set(opts.excludeIds) : null;
    const reqTags = opts?.tags;
    const eligible = normEntries.filter((e) =>
      !exclude?.has(e.id) && !extraExcluded?.has(e.id) && nextRoll >= e.minRoll
      && (dropCounts.get(e.id) ?? 0) < e.maxDrops && (opts?.rarity === undefined || e.rarity === opts.rarity)
      && rankOf(e.rarity) >= minRank && (!reqTags || reqTags.length === 0 || reqTags.every((t) => e.tags.has(t))),
    );
    if (eligible.length === 0) return null;

    let pool: readonly NormEntry<T, TRarity>[] = eligible, pityTriggered = false, triggeredRarity: TRarity | null = null;
    if (consumePity) {
      for (const rule of pityRules) {
        if ((pityCounters.get(rule.minRarity) ?? 0) + 1 < rule.guaranteeAfter) continue;
        const pityPool = eligible.filter((e) => rankOf(e.rarity) >= rankOf(rule.minRarity));
        if (pityPool.length > 0) { pool = pityPool; pityTriggered = true; triggeredRarity = rule.minRarity; break; }
      }
    }

    const picked = selectWeighted(pool, rng);
    if (consumePity) {
      totalRolls = nextRoll;
      dropCounts.set(picked.id, (dropCounts.get(picked.id) ?? 0) + 1);
      const pickedRank = rankOf(picked.rarity);
      for (const rule of pityRules) pityCounters.set(rule.minRarity, pickedRank >= rankOf(rule.minRarity) ? 0 : (pityCounters.get(rule.minRarity) ?? 0) + 1);
    }
    return { id: picked.id, item: picked.item, rarity: picked.rarity, pityTriggered, triggeredRarity, rollNumber: nextRoll };
  };

  const pickBatch = (count: number, rng: RngInterface, opts: LootRollOptions<TRarity> | undefined, unique: boolean): readonly LootRollResult<T, TRarity>[] => {
    const n = posInt(count), out: LootRollResult<T, TRarity>[] = [], offered = unique ? new Set<string>() : null;
    const consume = opts?.consumePity ?? !unique;
    for (let i = 0; i < n; i++) { const res = pickEntry(rng, opts, offered, consume); if (!res) break; offered?.add(res.id); out.push(res); }
    return out;
  };

  return {
    get totalRolls() { return totalRolls; },
    roll: (rng, opts) => pickEntry(rng, opts, null, opts?.consumePity ?? true),
    rollMany: (count, rng, opts) => pickBatch(count, rng, opts, false),
    rollUniqueDraft: (count, rng, opts) => pickBatch(count, rng, opts, true),
    getPityCount: (minRarity) => pityCounters.get(minRarity) ?? 0,
    getDropCount: (id) => dropCounts.get(id) ?? 0,
    snapshot() {
      const pityObj: Record<string, number> = {}, dropsObj: Record<string, number> = {};
      for (const rule of pityRules) pityObj[rule.minRarity] = pityCounters.get(rule.minRarity) ?? 0;
      for (const e of normEntries) { const c = dropCounts.get(e.id) ?? 0; if (c > 0) dropsObj[e.id] = c; }
      return { totalRolls, pityCounters: pityObj, dropCounts: dropsObj };
    },
    restore(snap) {
      initCounters();
      totalRolls = nonNegInt(snap.totalRolls);
      for (const rule of pityRules) pityCounters.set(rule.minRarity, nonNegInt(snap.pityCounters?.[rule.minRarity]));
      for (const e of normEntries) { const c = nonNegInt(snap.dropCounts?.[e.id]); if (c > 0) dropCounts.set(e.id, c); }
    },
    reset: initCounters,
  };
}
