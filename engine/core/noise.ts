/**
 * Unified pure deterministic PRNG and tileable 2D procedural noise helpers.
 * Safe in both pure Node (`src/sim/`, tests) and browser texture/terrain bakers.
 */

import { lerp, smoothstep } from './math.ts';

export interface WorleySample {
  readonly f1: number;
  readonly f2: number;
  readonly cellId: number;
}

/** Deterministic Mulberry32 PRNG returning values in `[0, 1)`. */
export function createMulberry32(seed: number): () => number {
  let state = (seed >>> 0) || 0x9e3779b9;
  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Non-negative periodic modulo in `[0, period)` (returns `0` when `period <= 0`). */
export function wrapMod(i: number, period: number): number {
  if (period <= 0) return 0;
  const m = i % period;
  return m < 0 ? m + period : m === 0 ? 0 : m;
}

/** Deterministic 2D integer lattice hash returning `[0, 1)`. */
export function hash2D(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1597334677)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Tileable 2D smooth value noise in `[0, 1]`.
 * `(x, y)` are lattice coordinates wrapping seamlessly every `period` units
 * (for normalized `[0, 1]` UVs, pass `(u * period, v * period, period, seed)`).
 */
export function valueNoiseTileable2D(x: number, y: number, period: number, seed: number): number {
  const p = Math.max(1, Math.floor(period));
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const sx = smoothstep(0, 1, x - ix);
  const sy = smoothstep(0, 1, y - iy);
  const x0 = wrapMod(ix, p);
  const x1 = wrapMod(ix + 1, p);
  const y0 = wrapMod(iy, p);
  const y1 = wrapMod(iy + 1, p);
  const nx0 = lerp(hash2D(x0, y0, seed), hash2D(x1, y0, seed), sx);
  const nx1 = lerp(hash2D(x0, y1, seed), hash2D(x1, y1, seed), sx);
  return lerp(nx0, nx1, sy);
}

/** Tileable 2D fractal Brownian motion (fBm) in `[0, 1]` wrapping every `period` lattice units. */
export function fbmTileable2D(
  x: number,
  y: number,
  period: number,
  seed: number,
  octaves = 4,
): number {
  const count = Math.max(1, Math.floor(octaves));
  const basePeriod = Math.max(1, Math.floor(period));
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < count; o += 1) {
    sum += valueNoiseTileable2D(x * freq, y * freq, basePeriod * freq, seed + o * 1013) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return norm > 0 ? sum / norm : 0.5;
}

/** Tileable 2D Worley / Voronoi cellular noise wrapping every `period` lattice units. */
export function worleyTileable2D(x: number, y: number, period: number, seed: number): WorleySample {
  const p = Math.max(1, Math.floor(period));
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let f1 = 999;
  let f2 = 999;
  let cellId = 0;
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const cx = ix + dx;
      const cy = iy + dy;
      const wx = wrapMod(cx, p);
      const wy = wrapMod(cy, p);
      const px = cx + 0.15 + hash2D(wx, wy, seed) * 0.7;
      const py = cy + 0.15 + hash2D(wx, wy, seed + 7919) * 0.7;
      const dist = Math.hypot(x - px, y - py);
      if (dist < f1) {
        f2 = f1;
        f1 = dist;
        cellId = hash2D(wx, wy, seed + 3571);
      } else if (dist < f2) {
        f2 = dist;
      }
    }
  }
  return { f1, f2, cellId };
}
