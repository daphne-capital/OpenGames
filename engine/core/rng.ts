/**
 * Deterministic Mulberry32 PRNG and seeded 2D value noise.
 * Pure TypeScript — 100% seed-driven deterministic generation.
 */

import { OpenGamesDiagnosticError } from './diagnostics.ts';
import type { RngInterface } from './types.ts';

const TWO_PI = Math.PI * 2;

function latticeHash2D(seed: number, ix: number, iy: number): number {
  let h = (seed ^ Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iy | 0, 0x165667b1)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  const u = (h ^ (h >>> 15)) >>> 0;
  return u / 4294967295;
}

/**
 * Pure deterministic 2D smooth value noise in [-1, 1] for a given seed and coordinates.
 */
export function valueNoise2D(seed: number, x: number, y: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return 0;
  }
  const baseSeed = seed >>> 0;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const n00 = latticeHash2D(baseSeed, x0, y0);
  const n10 = latticeHash2D(baseSeed, x0 + 1, y0);
  const n01 = latticeHash2D(baseSeed, x0, y0 + 1);
  const n11 = latticeHash2D(baseSeed, x0 + 1, y0 + 1);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  const val01 = nx0 + (nx1 - nx0) * uy;
  return val01 * 2 - 1;
}

export function createRng(seed: number): RngInterface {
  const normalizedSeed = (Number.isFinite(seed) ? Math.trunc(seed) : 0) >>> 0;
  let state = normalizedSeed;

  function next(): number {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function range(min: number, max: number): number {
    return min + (max - min) * next();
  }

  function int(minIncl: number, maxIncl: number): number {
    const lo = Math.ceil(Math.min(minIncl, maxIncl));
    const hi = Math.floor(Math.max(minIncl, maxIncl));
    if (hi <= lo) {
      next();
      return lo;
    }
    return Math.floor(next() * (hi - lo + 1)) + lo;
  }

  function chance(probability: number): boolean {
    const roll = next();
    return roll < probability;
  }

  function pick<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new OpenGamesDiagnosticError({
        code: 'RNG_EMPTY_PICK',
        message: 'Cannot call rng.pick() on an empty array.',
        suggestedFix: 'if (items.length > 0) { const item = rng.pick(items); } // see docs/API.md',
        docRef: 'docs/API.md#rng',
      });
    }
    const index = Math.floor(next() * items.length);
    return items[index]!;
  }

  function weighted<T>(items: readonly { readonly item: T; readonly weight: number }[]): T {
    if (items.length === 0) {
      throw new OpenGamesDiagnosticError({
        code: 'RNG_EMPTY_WEIGHTED',
        message: 'Cannot call rng.weighted() on an empty array.',
        suggestedFix: 'Ensure weighted items list is non-empty and has positive weights (see docs/API.md).',
        docRef: 'docs/API.md#rng',
      });
    }
    let totalWeight = 0;
    let lastValidIndex = -1;
    for (let i = 0; i < items.length; i++) {
      const entry = items[i]!;
      const w = Number.isFinite(entry.weight) && entry.weight > 0 ? entry.weight : 0;
      if (w > 0) {
        totalWeight += w;
        lastValidIndex = i;
      }
    }
    if (totalWeight <= 0 || lastValidIndex < 0) {
      throw new OpenGamesDiagnosticError({
        code: 'RNG_INVALID_WEIGHTS',
        message: 'rng.weighted() requires at least one entry with weight > 0.',
        suggestedFix: 'Provide positive finite weights, e.g. [{ item: "coin", weight: 1 }] (see docs/API.md).',
        docRef: 'docs/API.md#rng',
      });
    }
    let threshold = next() * totalWeight;
    for (let i = 0; i < items.length; i++) {
      const entry = items[i]!;
      const w = Number.isFinite(entry.weight) && entry.weight > 0 ? entry.weight : 0;
      if (w <= 0) continue;
      if (threshold < w) {
        return entry.item;
      }
      threshold -= w;
    }
    return items[lastValidIndex]!.item;
  }

  function shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const tmp = items[i]!;
      items[i] = items[j]!;
      items[j] = tmp;
    }
    return items;
  }

  function angle(): number {
    return next() * TWO_PI;
  }

  function sign(): -1 | 1 {
    return next() < 0.5 ? -1 : 1;
  }

  function noise2D(x: number, y: number): number {
    return valueNoise2D(normalizedSeed, x, y);
  }

  return {
    seed: normalizedSeed,
    next,
    range,
    int,
    chance,
    pick,
    weighted,
    shuffle,
    angle,
    sign,
    noise2D,
  };
}
