/**
 * Pure deterministic card, unit, and relic synergy evaluator.
 * Supports tag frequency counting, multi-tier thresholds (highest or stacked),
 * additive chip + multiplicative mult stacking, and locale-independent tie-breaking.
 * Zero DOM, wall-clock, or Math.random dependencies — safe inside `src/sim/`.
 */

export interface SynergyItem {
  readonly id?: string; readonly tags: readonly string[];
  readonly chips?: number; readonly addMult?: number; readonly mult?: number; readonly count?: number;
}
export interface SynergyTier {
  readonly threshold: number; readonly label?: string;
  readonly chips?: number; readonly addMult?: number; readonly mult?: number;
  readonly effects?: Readonly<Record<string, number>>;
}
export interface SynergyRule {
  readonly id: string; readonly name?: string;
  readonly tag?: string; readonly tags?: readonly string[]; readonly matchMode?: 'any' | 'all';
  readonly tiers: readonly SynergyTier[];
  readonly stackMode?: 'highest' | 'stacked'; readonly priority?: number;
}
export interface ActiveSynergy {
  readonly ruleId: string; readonly name: string; readonly tags: readonly string[];
  readonly count: number; readonly stackMode: 'highest' | 'stacked'; readonly priority: number;
  readonly tierLevel: number; readonly tier: SynergyTier; readonly activeTiers: readonly SynergyTier[];
  readonly nextThreshold: number | null;
  readonly chips: number; readonly addMult: number; readonly mult: number;
  readonly effects: Readonly<Record<string, number>>;
}
export interface SynergyEvalOptions {
  readonly baseChips?: number; readonly baseMult?: number;
  readonly defaultStackMode?: 'highest' | 'stacked';
  readonly dedupeItemTags?: boolean; readonly uniqueById?: boolean; readonly includeItemValues?: boolean;
}
export interface SynergyEvalResult {
  readonly tagCounts: Readonly<Record<string, number>>;
  readonly active: readonly ActiveSynergy[];
  readonly baseChips: number; readonly synergyChips: number; readonly totalChips: number;
  readonly baseMult: number; readonly itemMult: number; readonly synergyAddMult: number;
  readonly synergyMult: number; readonly totalMult: number; readonly totalScore: number;
  readonly effects: Readonly<Record<string, number>>;
}

const finite = (v: number | undefined, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
const multVal = (v: number | undefined): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 1);
const compareCodepoints = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function sortRecord(map: Map<string, number>): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const key of Array.from(map.keys()).sort(compareCodepoints)) { const v = map.get(key); if (v !== undefined) out[key] = v; }
  return out;
}

function addEffects(target: Map<string, number>, effects?: Readonly<Record<string, number>>): void {
  if (!effects) return;
  for (const key of Object.keys(effects)) {
    const val = effects[key];
    if (key.length > 0 && typeof val === 'number' && Number.isFinite(val)) target.set(key, (target.get(key) ?? 0) + val);
  }
}

function normalizeTiers(raw: readonly SynergyTier[]): SynergyTier[] {
  const list: SynergyTier[] = [];
  for (const t of raw) {
    if (!Number.isFinite(t.threshold) || t.threshold < 1) continue;
    const effMap = new Map<string, number>();
    addEffects(effMap, t.effects);
    list.push({
      threshold: Math.floor(t.threshold),
      ...(t.label !== undefined ? { label: t.label } : {}),
      chips: finite(t.chips, 0), addMult: finite(t.addMult, 0), mult: multVal(t.mult),
      ...(effMap.size > 0 ? { effects: sortRecord(effMap) } : {}),
    });
  }
  return list.sort(
    (a, b) =>
      a.threshold - b.threshold || compareCodepoints(a.label ?? '', b.label ?? '') ||
      (a.chips ?? 0) - (b.chips ?? 0) || (a.mult ?? 1) - (b.mult ?? 1),
  );
}

function extractRuleTags(rule: SynergyRule): string[] {
  const unique = new Set<string>();
  if (typeof rule.tag === 'string' && rule.tag.length > 0) unique.add(rule.tag);
  if (rule.tags) for (const tag of rule.tags) if (typeof tag === 'string' && tag.length > 0) unique.add(tag);
  return Array.from(unique).sort(compareCodepoints);
}

/** Deterministically evaluates synergy rules against tagged items without mutating inputs. */
export function evaluateSynergies(
  items: readonly SynergyItem[], rules: readonly SynergyRule[], options?: SynergyEvalOptions,
): SynergyEvalResult {
  const dedupeItemTags = options?.dedupeItemTags !== false, uniqueById = options?.uniqueById === true;
  const includeItemValues = options?.includeItemValues !== false;
  const defaultStackMode = options?.defaultStackMode === 'stacked' ? 'stacked' : 'highest';
  const countMap = new Map<string, number>(), seenIds = new Set<string>(), itemMults: number[] = [];
  let itemChips = 0, itemAddMult = 0;

  for (const item of items) {
    if (includeItemValues) {
      itemChips += finite(item.chips, 0); itemAddMult += finite(item.addMult, 0);
      const m = multVal(item.mult); if (m !== 1) itemMults.push(m);
    }
    if (uniqueById && typeof item.id === 'string' && item.id.length > 0) { if (seenIds.has(item.id)) continue; seenIds.add(item.id); }
    const weight = item.count === undefined ? 1 : Math.max(0, Math.floor(finite(item.count, 0)));
    if (weight === 0) continue;
    const itemSeen = dedupeItemTags ? new Set<string>() : undefined;
    for (const tag of item.tags) {
      if (typeof tag !== 'string' || tag.length === 0) continue;
      if (itemSeen) { if (itemSeen.has(tag)) continue; itemSeen.add(tag); }
      countMap.set(tag, (countMap.get(tag) ?? 0) + weight);
    }
  }

  const active: ActiveSynergy[] = [];
  for (const rule of rules) {
    const ruleTags = extractRuleTags(rule);
    const tiers = normalizeTiers(rule.tiers);
    if (ruleTags.length === 0 || tiers.length === 0) continue;
    const count = rule.matchMode === 'all' && ruleTags.length > 1
      ? Math.min(...ruleTags.map((t) => countMap.get(t) ?? 0))
      : ruleTags.reduce((sum, t) => sum + (countMap.get(t) ?? 0), 0);

    const reached: SynergyTier[] = [];
    let nextThreshold: number | null = null;
    for (const tier of tiers) {
      if (count >= tier.threshold) reached.push(tier);
      else if (nextThreshold === null) nextThreshold = tier.threshold;
    }
    const highest = reached[reached.length - 1];
    if (!highest) continue;

    const stackMode = rule.stackMode ?? defaultStackMode;
    const activeTiers = stackMode === 'stacked' ? reached : [highest];
    let chips = 0, addMult = 0, mult = 1;
    const effMap = new Map<string, number>();
    for (const tier of activeTiers) {
      chips += tier.chips ?? 0; addMult += tier.addMult ?? 0; mult *= tier.mult ?? 1;
      addEffects(effMap, tier.effects);
    }
    active.push({
      ruleId: rule.id, name: rule.name ?? rule.id, tags: ruleTags, count, stackMode,
      priority: finite(rule.priority, 0), tierLevel: reached.length, tier: highest,
      activeTiers, nextThreshold, chips, addMult, mult, effects: sortRecord(effMap),
    });
  }

  active.sort(
    (a, b) => b.priority - a.priority || b.tierLevel - a.tierLevel || b.count - a.count ||
      compareCodepoints(a.ruleId, b.ruleId) || compareCodepoints(a.tags.join('\0'), b.tags.join('\0')),
  );

  itemMults.sort((a, b) => a - b);
  let itemMult = 1, synergyChips = 0, synergyAddMult = 0, synergyMult = 1;
  for (const m of itemMults) itemMult *= m;
  const totalEffects = new Map<string, number>();
  for (const syn of active) {
    synergyChips += syn.chips; synergyAddMult += syn.addMult; synergyMult *= syn.mult;
    addEffects(totalEffects, syn.effects);
  }

  const baseChips = finite(options?.baseChips, 0) + itemChips, baseMult = finite(options?.baseMult, 1) + itemAddMult;
  const totalChips = baseChips + synergyChips, totalMult = (baseMult + synergyAddMult) * itemMult * synergyMult;
  return {
    tagCounts: sortRecord(countMap), active, baseChips, synergyChips, totalChips,
    baseMult, itemMult, synergyAddMult, synergyMult, totalMult, totalScore: totalChips * totalMult,
    effects: sortRecord(totalEffects),
  };
}
