import assert from 'node:assert/strict';
import test from 'node:test';

import { clamp01, lerp, smoothstep } from './math.ts';
import {
  fbm3D,
  hash3D,
  ridgeNoise3D,
  valueNoise3D,
  type Noise3DOptions,
  type RidgeNoise3DOptions,
} from './noise-3d.ts';

test('hash3D is deterministic, strictly in [0, 1), well-distributed, and NaN-safe', () => {
  assert.equal(hash3D(3, -7, 11, 42), hash3D(3, -7, 11, 42));
  assert.notEqual(hash3D(3, -7, 11, 42), hash3D(4, -7, 11, 42));
  assert.notEqual(hash3D(3, -7, 11, 42), hash3D(3, -6, 11, 42));
  assert.notEqual(hash3D(3, -7, 11, 42), hash3D(3, -7, 12, 42));
  assert.notEqual(hash3D(3, -7, 11, 42), hash3D(3, -7, 11, 43));

  // Origin should not collapse to 0 and default seed equals seed=0
  const origin = hash3D(0, 0, 0);
  assert.equal(origin, hash3D(0, 0, 0, 0));
  assert.ok(origin > 0 && origin < 1);

  // Distribution over 16x16x16 = 4096 lattice points
  const buckets = new Uint32Array(8);
  let sum = 0;
  let count = 0;
  for (let z = -8; z < 8; z += 1) {
    for (let y = -8; y < 8; y += 1) {
      for (let x = -8; x < 8; x += 1) {
        const h = hash3D(x, y, z, 1337);
        assert.ok(Number.isFinite(h) && h >= 0 && h < 1, `out of range hash ${h}`);
        buckets[Math.min(7, Math.floor(h * 8))]! += 1;
        sum += h;
        count += 1;
      }
    }
  }
  const mean = sum / count;
  assert.ok(mean > 0.45 && mean < 0.55, `mean ${mean} should be near 0.5`);
  for (let b = 0; b < buckets.length; b += 1) {
    assert.ok(buckets[b]! > 380 && buckets[b]! < 640, `bucket ${b} count ${buckets[b]} looks biased`);
  }

  // Non-finite inputs coerce safely without NaN
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const v = hash3D(bad, bad, bad, bad);
    assert.ok(Number.isFinite(v) && v >= 0 && v < 1);
  }
});

test('valueNoise3D matches exact lattice hashes and trilinear smoothstep interpolation', () => {
  const seed = 2026;
  for (const [ix, iy, iz] of [
    [0, 0, 0],
    [5, -3, 9],
    [-12, -4, -1],
    [101, 42, -77],
  ] as const) {
    assert.equal(valueNoise3D(ix, iy, iz, seed), hash3D(ix, iy, iz, seed));
  }

  // Analytical trilinear check at fractional point (2.25, -1.75, 4.6)
  const x = 2.25;
  const y = -1.75;
  const z = 4.6;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const sx = smoothstep(0, 1, x - ix);
  const sy = smoothstep(0, 1, y - iy);
  const sz = smoothstep(0, 1, z - iz);
  const expected = lerp(
    lerp(
      lerp(hash3D(ix, iy, iz, seed), hash3D(ix + 1, iy, iz, seed), sx),
      lerp(hash3D(ix, iy + 1, iz, seed), hash3D(ix + 1, iy + 1, iz, seed), sx),
      sy,
    ),
    lerp(
      lerp(hash3D(ix, iy, iz + 1, seed), hash3D(ix + 1, iy, iz + 1, seed), sx),
      lerp(hash3D(ix, iy + 1, iz + 1, seed), hash3D(ix + 1, iy + 1, iz + 1, seed), sx),
      sy,
    ),
    sz,
  );
  assert.ok(Math.abs(valueNoise3D(x, y, z, seed) - expected) < 1e-12);

  // Smooth continuity across integer cell boundary
  const left = valueNoise3D(3.999, -2.5, 1.25, seed);
  const right = valueNoise3D(4.001, -2.5, 1.25, seed);
  assert.ok(Math.abs(left - right) < 0.01, `discontinuity across boundary: ${left} vs ${right}`);
});

test('valueNoise3D supports seamless 3D periodic tiling and NaN/Infinity fallback', () => {
  const seed = 7919;
  const period = 6;
  for (const [x, y, z] of [
    [0.3, 1.7, 4.2],
    [5.85, 0.15, 2.5],
    [-1.4, -3.2, 0.0],
  ] as const) {
    const base = valueNoise3D(x, y, z, seed, period);
    assert.ok(base >= 0 && base <= 1);
    assert.ok(Math.abs(valueNoise3D(x + period, y, z, seed, period) - base) < 1e-12);
    assert.ok(Math.abs(valueNoise3D(x, y + period, z, seed, period) - base) < 1e-12);
    assert.ok(Math.abs(valueNoise3D(x, y, z + period, seed, period) - base) < 1e-12);
    assert.ok(Math.abs(valueNoise3D(x - period * 2, y + period * 3, z - period, seed, period) - base) < 1e-12);
  }

  // Seamless continuity across the wrap seam x = 0 / x = period
  const seamLow = valueNoise3D(0.001, 2.3, 4.1, seed, period);
  const seamHigh = valueNoise3D(period - 0.001, 2.3, 4.1, seed, period);
  assert.ok(Math.abs(seamLow - seamHigh) < 0.01, `periodic seam mismatch: ${seamLow} vs ${seamHigh}`);

  // NaN and Infinity fallback to 0.5
  assert.equal(valueNoise3D(Number.NaN, 1, 2, seed), 0.5);
  assert.equal(valueNoise3D(1, Number.POSITIVE_INFINITY, 2, seed), 0.5);
  assert.equal(valueNoise3D(1, 2, Number.NEGATIVE_INFINITY, seed), 0.5);

  // Non-positive or NaN period disables wrapping cleanly
  assert.equal(valueNoise3D(1.5, 2.5, 3.5, seed, 0), valueNoise3D(1.5, 2.5, 3.5, seed, -4));
  assert.equal(valueNoise3D(1.5, 2.5, 3.5, seed, 0), valueNoise3D(1.5, 2.5, 3.5, seed, Number.NaN));
});

test('fbm3D is deterministic, matches 1-octave valueNoise3D, tiles seamlessly, and stays in [0, 1]', () => {
  const seed = 31415;
  const opts: Noise3DOptions = { octaves: 5, lacunarity: 2, gain: 0.5 };
  assert.equal(fbm3D(1.2, -3.4, 5.6, seed, opts), fbm3D(1.2, -3.4, 5.6, seed, opts));
  assert.notEqual(fbm3D(1.2, -3.4, 5.6, seed, opts), fbm3D(1.2, -3.4, 5.6, seed + 1, opts));

  // 1-octave fBm equals valueNoise3D directly
  assert.equal(fbm3D(2.75, -0.5, 8.125, seed, { octaves: 1 }), valueNoise3D(2.75, -0.5, 8.125, seed));

  // Bounds & multi-octave difference over grid
  let minVal = 1;
  let maxVal = 0;
  let diffSum = 0;
  for (let i = 0; i < 64; i += 1) {
    const x = i * 0.37 - 10;
    const y = i * 0.29 - 8;
    const z = i * 0.41 - 12;
    const v1 = fbm3D(x, y, z, seed, { octaves: 1 });
    const v4 = fbm3D(x, y, z, seed);
    assert.ok(Number.isFinite(v4) && v4 >= 0 && v4 <= 1);
    minVal = Math.min(minVal, v4);
    maxVal = Math.max(maxVal, v4);
    diffSum += Math.abs(v4 - v1);
  }
  assert.ok(maxVal - minVal > 0.2, 'fBm should have healthy dynamic range');
  assert.ok(diffSum > 1, 'multi-octave fBm should differ meaningfully from single octave');

  // Seamless periodic tiling with period=4
  const period = 4;
  const pOpts: Noise3DOptions = { octaves: 4, lacunarity: 2, gain: 0.5, period };
  const base = fbm3D(1.35, 2.65, 0.85, seed, pOpts);
  assert.ok(Math.abs(fbm3D(1.35 + period, 2.65, 0.85, seed, pOpts) - base) < 1e-12);
  assert.ok(Math.abs(fbm3D(1.35, 2.65 - period, 0.85 + period, seed, pOpts) - base) < 1e-12);

  // NaN coordinates and degenerate options
  assert.equal(fbm3D(Number.NaN, 0, 0, seed), 0.5);
  assert.equal(fbm3D(0, Number.POSITIVE_INFINITY, 0, seed), 0.5);
  const safeDegenerate = fbm3D(1.5, 2.5, 3.5, seed, {
    octaves: -2,
    lacunarity: -1,
    gain: Number.NaN,
    period: Number.NEGATIVE_INFINITY,
  });
  assert.ok(Number.isFinite(safeDegenerate) && safeDegenerate >= 0 && safeDegenerate <= 1);
});

test('ridgeNoise3D implements Musgrave ridged multifractal, tiles seamlessly, and handles edge cases', () => {
  const seed = 9001;
  const opts: RidgeNoise3DOptions = { octaves: 4, lacunarity: 2, gain: 0.5, exponent: 2, weightGain: 2, offset: 1 };
  assert.equal(ridgeNoise3D(1.1, 2.2, 3.3, seed, opts), ridgeNoise3D(1.1, 2.2, 3.3, seed, opts));
  assert.notEqual(ridgeNoise3D(1.1, 2.2, 3.3, seed, opts), ridgeNoise3D(1.1, 2.2, 3.3, seed + 7, opts));

  // Single-octave exact mathematical identity check
  for (const [x, y, z] of [
    [0.4, 1.8, -2.3],
    [4.7, -3.1, 6.2],
    [-9.5, 0.25, 1.75],
  ] as const) {
    const raw = valueNoise3D(x, y, z, seed);
    const signed = raw * 2 - 1;
    const expected = Math.pow(clamp01(1 - Math.abs(signed)), 2);
    const actual = ridgeNoise3D(x, y, z, seed, { octaves: 1, exponent: 2, offset: 1 });
    assert.ok(Math.abs(actual - expected) < 1e-12, `1-octave ridge mismatch: ${actual} vs ${expected}`);
  }

  // Higher exponent sharpens ridges (strictly lowers or equals sample values in [0, 1])
  let sumExp1 = 0;
  let sumExp3 = 0;
  let weightDiff = 0;
  for (let i = 0; i < 64; i += 1) {
    const x = i * 0.43 - 5;
    const y = i * 0.31 + 2;
    const z = i * 0.53 - 7;
    const r1 = ridgeNoise3D(x, y, z, seed, { octaves: 4, exponent: 1 });
    const r3 = ridgeNoise3D(x, y, z, seed, { octaves: 4, exponent: 3 });
    const rNoWeight = ridgeNoise3D(x, y, z, seed, { octaves: 4, weightGain: 0 });
    const rWeighted = ridgeNoise3D(x, y, z, seed, { octaves: 4, weightGain: 2 });
    assert.ok(Number.isFinite(r1) && r1 >= 0 && r1 <= 1);
    assert.ok(Number.isFinite(r3) && r3 >= 0 && r3 <= 1);
    assert.ok(Number.isFinite(rNoWeight) && rNoWeight >= 0 && rNoWeight <= 1);
    assert.ok(Number.isFinite(rWeighted) && rWeighted >= 0 && rWeighted <= 1);
    sumExp1 += r1;
    sumExp3 += r3;
    weightDiff += Math.abs(rWeighted - rNoWeight);
  }
  assert.ok(sumExp3 < sumExp1, 'higher exponent should sharpen ridges and lower mean');
  assert.ok(weightDiff > 0.5, 'weightGain should influence higher-octave ridge weighting');

  // Seamless periodic tiling
  const period = 5;
  const tiledOpts: RidgeNoise3DOptions = { octaves: 4, lacunarity: 2, gain: 0.5, period, exponent: 2, weightGain: 2 };
  const base = ridgeNoise3D(2.1, 3.4, 0.7, seed, tiledOpts);
  assert.ok(Math.abs(ridgeNoise3D(2.1 + period, 3.4, 0.7, seed, tiledOpts) - base) < 1e-12);
  assert.ok(Math.abs(ridgeNoise3D(2.1, 3.4 - period, 0.7 + period * 2, seed, tiledOpts) - base) < 1e-12);

  // NaN / Infinity safety & degenerate options
  assert.equal(ridgeNoise3D(Number.NaN, 1, 1, seed), 0.5);
  assert.equal(ridgeNoise3D(1, 1, Number.POSITIVE_INFINITY, seed), 0.5);
  const safeDegenerate = ridgeNoise3D(1.2, 3.4, 5.6, seed, {
    octaves: 99,
    lacunarity: 0,
    gain: -0.5,
    exponent: -2,
    weightGain: Number.NaN,
    offset: 0,
  });
  assert.ok(Number.isFinite(safeDegenerate) && safeDegenerate >= 0 && safeDegenerate <= 1);
});
