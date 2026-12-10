import { fbmTileable2D, hash2D, valueNoiseTileable2D, wrapMod } from '../core/noise.ts';

export type TerrainPainter2D = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) => void;

export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function hashGrid(ix: number, iy: number, period: number, seed: number): number {
  return hash2D(wrapMod(ix, period), wrapMod(iy, period), seed);
}

export function periodicNoise(u: number, v: number, period: number, seed: number): number {
  return valueNoiseTileable2D(u * period, v * period, period, seed);
}

export function periodicFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  return fbmTileable2D(u * basePeriod, v * basePeriod, basePeriod, seed, octaves);
}

export function mix3(
  rA: number,
  gA: number,
  bA: number,
  rB: number,
  gB: number,
  bB: number,
  t: number,
): [number, number, number] {
  const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return [rA + (rB - rA) * k, gA + (gB - gA) * k, bA + (bB - bA) * k];
}

export function drawWrapped(
  w: number,
  h: number,
  x: number,
  y: number,
  pad: number,
  fn: (ox: number, oy: number) => void,
): void {
  const xs = [x];
  const ys = [y];
  if (x < pad) xs.push(x + w);
  else if (x > w - pad) xs.push(x - w);
  if (y < pad) ys.push(y + h);
  else if (y > h - pad) ys.push(y - h);
  for (const ox of xs) {
    for (const oy of ys) fn(ox, oy);
  }
}
