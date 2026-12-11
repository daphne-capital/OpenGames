/**
 * Pure deterministic 3D procedural noise helpers for volumetric worlds, caves,
 * clouds, and 3D terrain. Safe in pure Node (`src/sim/`, tests) and browsers.
 */

import { clamp01, lerp, smoothstep } from './math.ts';
import { wrapMod } from './noise.ts';

const HASH_PRIME_X = 374761393;
const HASH_PRIME_Y = 668265263;
const HASH_PRIME_Z = 2246822519;
const HASH_PRIME_SEED = 1597334677;
const HASH_BIAS = 0x9e3779b9;
const HASH_MIX_1 = 0x85ebca6b;
const HASH_MIX_2 = 0xc2b2ae35;
const OCTAVE_SEED_STRIDE = 1013;
const MAX_OCTAVES = 16;

export interface Noise3DOptions {
  readonly octaves?: number;
  readonly lacunarity?: number;
  readonly gain?: number;
  readonly period?: number;
}

export interface RidgeNoise3DOptions extends Noise3DOptions {
  readonly exponent?: number;
  readonly weightGain?: number;
  readonly offset?: number;
}

function sanitizePositive(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : fallback;
}

function sanitizeNonNegative(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function sanitizePeriod(period: number | undefined): number {
  return period !== undefined && Number.isFinite(period) && period >= 1 ? Math.floor(period) : 0;
}

function resolveFractalParams(options?: Noise3DOptions): {
  readonly octaves: number;
  readonly lacunarity: number;
  readonly gain: number;
  readonly basePeriod: number;
} {
  const rawOct = options?.octaves;
  const octaves =
    rawOct !== undefined && Number.isFinite(rawOct)
      ? Math.max(1, Math.min(MAX_OCTAVES, Math.floor(rawOct)))
      : 4;
  return {
    octaves,
    lacunarity: sanitizePositive(options?.lacunarity, 2),
    gain: sanitizeNonNegative(options?.gain, 0.5),
    basePeriod: sanitizePeriod(options?.period),
  };
}

/** Deterministic 3D integer lattice hash returning values in `[0, 1)`. */
export function hash3D(ix: number, iy: number, iz: number, seed = 0): number {
  let h = (
    Math.imul(ix | 0, HASH_PRIME_X) +
    Math.imul(iy | 0, HASH_PRIME_Y) +
    Math.imul(iz | 0, HASH_PRIME_Z) +
    Math.imul(seed | 0, HASH_PRIME_SEED) +
    HASH_BIAS
  ) | 0;
  h = Math.imul(h ^ (h >>> 16), HASH_MIX_1);
  h = Math.imul(h ^ (h >>> 13), HASH_MIX_2);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Smooth trilinear 3D value noise in `[0, 1]`.
 * Wraps seamlessly every `period` lattice units when `period >= 1`.
 * Returns `0.5` if any coordinate is non-finite.
 */
export function valueNoise3D(x: number, y: number, z: number, seed = 0, period = 0): number {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return 0.5;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const sx = smoothstep(0, 1, x - ix);
  const sy = smoothstep(0, 1, y - iy);
  const sz = smoothstep(0, 1, z - iz);

  const p = sanitizePeriod(period);
  const x0 = p >= 1 ? wrapMod(ix, p) : ix;
  const x1 = p >= 1 ? wrapMod(ix + 1, p) : ix + 1;
  const y0 = p >= 1 ? wrapMod(iy, p) : iy;
  const y1 = p >= 1 ? wrapMod(iy + 1, p) : iy + 1;
  const z0 = p >= 1 ? wrapMod(iz, p) : iz;
  const z1 = p >= 1 ? wrapMod(iz + 1, p) : iz + 1;

  const nx00 = lerp(hash3D(x0, y0, z0, seed), hash3D(x1, y0, z0, seed), sx);
  const nx10 = lerp(hash3D(x0, y1, z0, seed), hash3D(x1, y1, z0, seed), sx);
  const nx01 = lerp(hash3D(x0, y0, z1, seed), hash3D(x1, y0, z1, seed), sx);
  const nx11 = lerp(hash3D(x0, y1, z1, seed), hash3D(x1, y1, z1, seed), sx);

  return clamp01(lerp(lerp(nx00, nx10, sy), lerp(nx01, nx11, sy), sz));
}

/** Multi-octave 3D fractal Brownian motion (fBm) normalized to `[0, 1]`. */
export function fbm3D(x: number, y: number, z: number, seed = 0, options?: Noise3DOptions): number {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return 0.5;
  const { octaves, lacunarity, gain, basePeriod } = resolveFractalParams(options);
  const baseSeed = seed | 0;
  let sum = 0;
  let norm = 0;
  let amp = 1;
  let freq = 1;
  for (let o = 0; o < octaves; o += 1) {
    const octavePeriod = basePeriod >= 1 ? Math.max(1, Math.round(basePeriod * freq)) : 0;
    const octaveSeed = (baseSeed + Math.imul(o, OCTAVE_SEED_STRIDE)) | 0;
    sum += valueNoise3D(x * freq, y * freq, z * freq, octaveSeed, octavePeriod) * amp;
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return norm > 0 ? clamp01(sum / norm) : 0.5;
}

/** Musgrave 3D ridged multifractal noise normalized to `[0, 1]`. */
export function ridgeNoise3D(x: number, y: number, z: number, seed = 0, options?: RidgeNoise3DOptions): number {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return 0.5;
  const { octaves, lacunarity, gain, basePeriod } = resolveFractalParams(options);
  const exponent = sanitizePositive(options?.exponent, 2);
  const weightGain = sanitizeNonNegative(options?.weightGain, 2);
  const offset = sanitizePositive(options?.offset, 1);
  const baseSeed = seed | 0;
  let sum = 0;
  let norm = 0;
  let amp = 1;
  let freq = 1;
  let weight = 1;
  for (let o = 0; o < octaves; o += 1) {
    const octavePeriod = basePeriod >= 1 ? Math.max(1, Math.round(basePeriod * freq)) : 0;
    const octaveSeed = (baseSeed + Math.imul(o, OCTAVE_SEED_STRIDE)) | 0;
    const signed = valueNoise3D(x * freq, y * freq, z * freq, octaveSeed, octavePeriod) * 2 - 1;
    const ridge = clamp01(offset - Math.abs(signed));
    const shaped = exponent === 2 ? ridge * ridge : Math.pow(ridge, exponent);
    const signal = shaped * weight;
    sum += signal * amp;
    norm += weight * amp;
    weight = clamp01(signal * weightGain);
    amp *= gain;
    freq *= lacunarity;
  }
  return norm > 0 ? clamp01(sum / norm) : 0.5;
}
