/**
 * Pure deterministic status effect, buff/debuff, DoT/HoT tick, and stat-multiplier manager.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

export type StatusStackMode = 'stack' | 'refresh' | 'replace' | 'ignore';

export interface StatusEffectSpec {
  readonly id: string;
  readonly durationSec: number;
  readonly maxStacks?: number;
  readonly stacks?: number;
  readonly stackMode?: StatusStackMode;
  readonly tickIntervalSec?: number;
  readonly tickMagnitude?: number;
  readonly statMultipliers?: Readonly<Record<string, number>>;
  readonly tags?: readonly string[];
  readonly sourceId?: string;
}

export interface ActiveStatusEffect {
  readonly id: string;
  readonly durationSec: number;
  readonly remainingSec: number;
  readonly stacks: number;
  readonly maxStacks: number;
  readonly stackMode: StatusStackMode;
  readonly tickIntervalSec: number;
  readonly tickAccumSec: number;
  readonly tickMagnitude: number;
  readonly statMultipliers: Readonly<Record<string, number>>;
  readonly tags: readonly string[];
  readonly sourceId?: string;
  readonly order: number;
}

export interface StatusTickEvent {
  readonly kind: 'tick' | 'expire';
  readonly id: string;
  readonly stacks: number;
  readonly magnitude: number;
  readonly remainingSec: number;
  readonly tags: readonly string[];
  readonly sourceId?: string;
}

export interface StatusEffectSnapshot {
  readonly nextOrder: number;
  readonly immunities: readonly string[];
  readonly effects: readonly ActiveStatusEffect[];
}
export interface StatusEffectManager {
  apply(spec: StatusEffectSpec): ActiveStatusEffect | null;
  step(dt: number, onEvent?: (event: StatusTickEvent) => void): StatusTickEvent[];
  getStatMultiplier(stat: string): number;
  has(id: string): boolean;
  hasTag(tag: string): boolean;
  stacksOf(id: string): number;
  get(id: string): ActiveStatusEffect | null;
  list(): ActiveStatusEffect[];
  setImmunity(idOrTag: string, immune: boolean): void;
  isImmune(idOrTag: string): boolean;
  cleanse(tag?: string, maxCount?: number, order?: 'oldest' | 'newest'): string[];
  dispel(id: string): boolean;
  clear(clearImmunities?: boolean): void;
  snapshot(): StatusEffectSnapshot;
  restore(data: StatusEffectSnapshot): void;
}
type MutableEffect = { -readonly [K in keyof ActiveStatusEffect]: ActiveStatusEffect[K] };
const EPS = 1e-9;
const posInt = (v: number | undefined, fb: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 1 ? Math.floor(v) : fb);
const nonNeg = (v: number | undefined, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fb);
const normTags = (tags?: readonly string[]): string[] => Array.from(new Set((tags ?? []).filter((t) => t.length > 0)));
const cloneEffect = (e: MutableEffect): ActiveStatusEffect => ({ ...e, statMultipliers: { ...e.statMultipliers }, tags: [...e.tags] });
const normMultipliers = (raw?: Readonly<Record<string, number>>): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const k of raw ? Object.keys(raw).sort() : []) {
    const v = raw?.[k];
    if (k && typeof v === 'number' && Number.isFinite(v)) out[k] = Math.max(0, v);
  }
  return out;
};
const makeEvent = (kind: 'tick' | 'expire', eff: MutableEffect, magnitude: number, remainingSec: number): StatusTickEvent => ({
  kind, id: eff.id, stacks: eff.stacks, magnitude, remainingSec, tags: [...eff.tags], ...(eff.sourceId ? { sourceId: eff.sourceId } : {}),
});

export function createStatusEffectManager(): StatusEffectManager {
  const effects = new Map<string, MutableEffect>();
  const immunities = new Set<string>();
  let nextOrder = 1;
  const sortedActive = (): MutableEffect[] => Array.from(effects.values()).sort((a, b) => a.order - b.order);

  const buildEntry = (spec: StatusEffectSpec, order: number): MutableEffect => {
    const stackMode: StatusStackMode = spec.stackMode ?? 'refresh';
    const initial = posInt(spec.stacks, 1);
    const maxStacks = posInt(spec.maxStacks, stackMode === 'stack' ? Number.MAX_SAFE_INTEGER : initial);
    const entry: MutableEffect = {
      id: spec.id, durationSec: spec.durationSec, remainingSec: spec.durationSec,
      stacks: Math.min(maxStacks, initial), maxStacks, stackMode,
      tickIntervalSec: nonNeg(spec.tickIntervalSec, 0), tickAccumSec: 0,
      tickMagnitude: typeof spec.tickMagnitude === 'number' && Number.isFinite(spec.tickMagnitude) ? spec.tickMagnitude : 0,
      statMultipliers: normMultipliers(spec.statMultipliers), tags: normTags(spec.tags), order,
    };
    if (spec.sourceId) entry.sourceId = spec.sourceId;
    return entry;
  };

  return {
    apply(spec: StatusEffectSpec): ActiveStatusEffect | null {
      if (!spec.id || !Number.isFinite(spec.durationSec) || spec.durationSec <= 0) return null;
      const tags = normTags(spec.tags);
      if (immunities.has(spec.id) || tags.some((t) => immunities.has(t))) return null;
      const existing = effects.get(spec.id);
      if (!existing) { const created = buildEntry(spec, nextOrder++); effects.set(spec.id, created); return cloneEffect(created); }
      const mode: StatusStackMode = spec.stackMode ?? existing.stackMode;
      if (mode === 'ignore') return null;
      if (mode === 'replace') { const replaced = buildEntry(spec, nextOrder++); effects.set(spec.id, replaced); return cloneEffect(replaced); }
      existing.durationSec = spec.durationSec;
      existing.remainingSec = spec.durationSec;
      if (spec.sourceId) existing.sourceId = spec.sourceId;
      if (mode === 'stack') {
        if (spec.maxStacks !== undefined) existing.maxStacks = posInt(spec.maxStacks, existing.maxStacks);
        existing.stacks = Math.min(existing.maxStacks, existing.stacks + posInt(spec.stacks, 1));
        if (spec.tickIntervalSec !== undefined) existing.tickIntervalSec = nonNeg(spec.tickIntervalSec, 0);
        if (spec.tickMagnitude !== undefined && Number.isFinite(spec.tickMagnitude)) existing.tickMagnitude = spec.tickMagnitude;
        if (spec.statMultipliers !== undefined) existing.statMultipliers = normMultipliers(spec.statMultipliers);
        if (spec.tags !== undefined) existing.tags = tags;
      }
      return cloneEffect(existing);
    },

    step(dt: number, onEvent?: (event: StatusTickEvent) => void): StatusTickEvent[] {
      if (!Number.isFinite(dt) || dt <= 0 || effects.size === 0) return [];
      const events: StatusTickEvent[] = [];
      const emit = (ev: StatusTickEvent): void => { events.push(ev); onEvent?.(ev); };
      for (const eff of sortedActive()) {
        if (effects.get(eff.id) !== eff) continue;
        const effectiveDt = Math.min(dt, eff.remainingSec);
        if (eff.tickIntervalSec > 0) {
          eff.tickAccumSec += effectiveDt;
          while (eff.tickAccumSec + EPS >= eff.tickIntervalSec) {
            eff.tickAccumSec = Math.max(0, eff.tickAccumSec - eff.tickIntervalSec);
            const atRem = Math.max(0, eff.remainingSec - effectiveDt + eff.tickAccumSec);
            emit(makeEvent('tick', eff, eff.tickMagnitude * eff.stacks, atRem <= EPS ? 0 : atRem));
            if (effects.get(eff.id) !== eff) break;
          }
        }
        if (effects.get(eff.id) !== eff) continue;
        eff.remainingSec -= dt;
        if (eff.remainingSec <= EPS) { effects.delete(eff.id); emit(makeEvent('expire', eff, 0, 0)); }
      }
      return events;
    },

    getStatMultiplier(stat: string): number {
      if (!stat) return 1;
      let total = 1;
      for (const eff of sortedActive()) {
        const mult = eff.statMultipliers[stat];
        if (typeof mult === 'number' && Number.isFinite(mult)) total *= Math.pow(Math.max(0, mult), eff.stacks);
      }
      return total;
    },
    has: (id: string): boolean => effects.has(id),
    hasTag: (tag: string): boolean => Boolean(tag) && Array.from(effects.values()).some((e) => e.tags.includes(tag)),
    stacksOf: (id: string): number => effects.get(id)?.stacks ?? 0,
    get: (id: string): ActiveStatusEffect | null => { const e = effects.get(id); return e ? cloneEffect(e) : null; },
    list: (): ActiveStatusEffect[] => sortedActive().map(cloneEffect),
    setImmunity(idOrTag: string, immune: boolean): void { if (idOrTag) immune ? immunities.add(idOrTag) : immunities.delete(idOrTag); },
    isImmune: (idOrTag: string): boolean => immunities.has(idOrTag),
    dispel: (id: string): boolean => effects.delete(id),
    clear(clearImmunities = false): void { effects.clear(); if (clearImmunities) immunities.clear(); },
    cleanse(tag?: string, maxCount?: number, order: 'oldest' | 'newest' = 'oldest'): string[] {
      const limit = maxCount === undefined ? Number.MAX_SAFE_INTEGER : Math.max(0, Math.floor(maxCount));
      const list = sortedActive().filter((e) => !tag || e.tags.includes(tag));
      if (order === 'newest') list.reverse();
      return list.slice(0, limit).map((eff) => { effects.delete(eff.id); return eff.id; });
    },
    snapshot(): StatusEffectSnapshot {
      return { nextOrder, immunities: Array.from(immunities).sort(), effects: sortedActive().map(cloneEffect) };
    },
    restore(data: StatusEffectSnapshot): void {
      effects.clear();
      immunities.clear();
      for (const key of data.immunities) if (key) immunities.add(key);
      let maxOrder = 0;
      for (const item of data.effects) {
        if (!item.id || !Number.isFinite(item.durationSec) || item.durationSec <= 0 || !Number.isFinite(item.remainingSec) || item.remainingSec <= 0) continue;
        const order = posInt(item.order, maxOrder + 1);
        if (order > maxOrder) maxOrder = order;
        const entry = buildEntry(item, order);
        entry.remainingSec = Math.min(entry.durationSec, item.remainingSec);
        entry.tickAccumSec = nonNeg(item.tickAccumSec, 0);
        effects.set(entry.id, entry);
      }
      nextOrder = Math.max(posInt(data.nextOrder, 1), maxOrder + 1);
    },
  };
}
