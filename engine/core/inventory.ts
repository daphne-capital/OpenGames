/**
 * Pure deterministic stackable inventory & atomic crafting system.
 * Safe inside `src/sim/` for RPGs, survival crafters, builders, and economy loops.
 */

export interface CraftingRecipe {
  readonly id?: string;
  readonly inputs: Readonly<Record<string, number>>;
  readonly outputs: Readonly<Record<string, number>>;
}

export interface InventoryEntry {
  readonly id: string;
  readonly qty: number;
}

export interface InventoryOptions {
  readonly maxStack?: number;
  readonly initial?: Readonly<Record<string, number>>;
}

export interface Inventory {
  add(id: string, qty?: number): number;
  remove(id: string, qty?: number): number;
  count(id: string): number;
  has(costs: Readonly<Record<string, number>>): boolean;
  spend(costs: Readonly<Record<string, number>>): boolean;
  canCraft(recipe: CraftingRecipe): boolean;
  craft(recipe: CraftingRecipe): boolean;
  entries(): ReadonlyArray<InventoryEntry>;
  clear(): void;
  snapshot(): Record<string, number>;
  restore(data: Readonly<Record<string, number>>): void;
}

function normalizePositiveInt(qty: number): number {
  if (!Number.isFinite(qty) || qty <= 0) return 0;
  return Math.floor(qty);
}

export function createInventory(opts?: InventoryOptions): Inventory {
  const rawMax = opts?.maxStack ?? Number.MAX_SAFE_INTEGER;
  const maxStack = Number.isFinite(rawMax) ? Math.max(1, Math.floor(rawMax)) : Number.MAX_SAFE_INTEGER;
  const items = new Map<string, number>();

  const add = (id: string, qty = 1): number => {
    if (!id) return 0;
    const amount = normalizePositiveInt(qty);
    if (amount <= 0) return 0;
    const prev = items.get(id) ?? 0;
    const next = Math.min(maxStack, prev + amount);
    const added = next - prev;
    if (next > 0) items.set(id, next);
    return added;
  };

  const remove = (id: string, qty = 1): number => {
    if (!id) return 0;
    const amount = normalizePositiveInt(qty);
    if (amount <= 0) return 0;
    const prev = items.get(id) ?? 0;
    const removed = Math.min(prev, amount);
    const next = prev - removed;
    if (next <= 0) items.delete(id);
    else items.set(id, next);
    return removed;
  };

  const has = (costs: Readonly<Record<string, number>>): boolean => {
    for (const [id, rawQty] of Object.entries(costs)) {
      if (!Number.isFinite(rawQty) || rawQty < 0) return false;
      const req = Math.floor(rawQty);
      if (req > 0 && (items.get(id) ?? 0) < req) return false;
    }
    return true;
  };

  const spend = (costs: Readonly<Record<string, number>>): boolean => {
    if (!has(costs)) return false;
    for (const [id, rawQty] of Object.entries(costs)) {
      const req = Math.floor(rawQty);
      if (req > 0) remove(id, req);
    }
    return true;
  };

  const canCraft = (recipe: CraftingRecipe): boolean => {
    if (!has(recipe.inputs)) return false;
    for (const [id, rawOut] of Object.entries(recipe.outputs)) {
      if (!Number.isFinite(rawOut) || rawOut < 0) return false;
      const outQty = Math.floor(rawOut);
      if (outQty <= 0) continue;
      const consumed = normalizePositiveInt(recipe.inputs[id] ?? 0);
      const after = (items.get(id) ?? 0) - consumed + outQty;
      if (after > maxStack) return false;
    }
    return true;
  };

  const craft = (recipe: CraftingRecipe): boolean => {
    if (!canCraft(recipe)) return false;
    spend(recipe.inputs);
    for (const [id, rawOut] of Object.entries(recipe.outputs)) {
      const outQty = Math.floor(rawOut);
      if (outQty > 0) add(id, outQty);
    }
    return true;
  };

  const restore = (data: Readonly<Record<string, number>>): void => {
    items.clear();
    for (const [id, rawQty] of Object.entries(data)) {
      add(id, rawQty);
    }
  };

  if (opts?.initial) restore(opts.initial);

  return {
    add,
    remove,
    count(id: string): number {
      return items.get(id) ?? 0;
    },
    has,
    spend,
    canCraft,
    craft,
    entries(): ReadonlyArray<InventoryEntry> {
      return Array.from(items.entries())
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([id, qty]) => ({ id, qty }));
    },
    clear(): void {
      items.clear();
    },
    snapshot(): Record<string, number> {
      const out: Record<string, number> = {};
      const sorted = Array.from(items.entries()).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
      for (const [id, qty] of sorted) {
        out[id] = qty;
      }
      return out;
    },
    restore,
  };
}
