/**
 * Deterministic zero-GC-bucket 2D and 3D uniform grid spatial hashes.
 */

import { OpenGamesDiagnosticError } from './diagnostics.ts';
import { clamp } from './math.ts';

const BIAS_2D = 0x2000000; // 2^25 (33,554,432)
const SPAN_2D = 0x4000000; // 2^26 (67,108,864) — 2^52 max key < MAX_SAFE_INTEGER
const MAX_COORD_2D = BIAS_2D - 1;

const BIAS_3D = 0x10000; // 2^16 (65,536)
const SPAN_3D = 0x20000; // 2^17 (131,072) — 2^51 max key < MAX_SAFE_INTEGER
const MAX_COORD_3D = BIAS_3D - 1;

function validateCellSize(cellSize: number): number {
  if (typeof cellSize !== 'number' || !Number.isFinite(cellSize) || cellSize <= 0) {
    throw new OpenGamesDiagnosticError({
      code: 'SPATIAL_HASH_INVALID_CELL_SIZE',
      message: `SpatialHash cellSize must be a finite positive number, received ${String(cellSize)}.`,
      suggestedFix: 'new SpatialHash2D(64) // pass cellSize > 0 (see docs/API.md)',
      docRef: 'docs/API.md#spatial-hash',
      field: 'cellSize',
    });
  }
  return cellSize;
}

function packKey2D(cx: number, cy: number): number {
  const sx = clamp(cx, -MAX_COORD_2D, MAX_COORD_2D) + BIAS_2D;
  const sy = clamp(cy, -MAX_COORD_2D, MAX_COORD_2D) + BIAS_2D;
  return sx * SPAN_2D + sy;
}

function packKey3D(cx: number, cy: number, cz: number): number {
  const sx = clamp(cx, -MAX_COORD_3D, MAX_COORD_3D) + BIAS_3D;
  const sy = clamp(cy, -MAX_COORD_3D, MAX_COORD_3D) + BIAS_3D;
  const sz = clamp(cz, -MAX_COORD_3D, MAX_COORD_3D) + BIAS_3D;
  return (sx * SPAN_3D + sy) * SPAN_3D + sz;
}

const MAX_CELL_SPAN_2D = 128;
const MAX_CELL_SPAN_3D = 32;

function clampRadius(radius: number, cellSize: number, maxSpan: number): number {
  if (radius <= 0) return 0;
  const maxR = cellSize * maxSpan * 0.5;
  return radius > maxR ? maxR : radius;
}

export class SpatialHash2D<T> {
  readonly cellSize: number;
  private readonly invCellSize: number;
  private readonly cells = new Map<number, T[]>();
  private readonly bucketPool: T[][] = [];
  private readonly seen = new Set<T>();

  constructor(cellSize = 64) {
    this.cellSize = validateCellSize(cellSize);
    this.invCellSize = 1 / this.cellSize;
  }

  clear(): void {
    for (const bucket of this.cells.values()) {
      bucket.length = 0;
      this.bucketPool.push(bucket);
    }
    this.cells.clear();
  }

  insert(item: T, x: number, y: number, radius = 0): void {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius)) {
      return;
    }
    const r = clampRadius(radius, this.cellSize, MAX_CELL_SPAN_2D);
    const minCx = Math.floor((x - r) * this.invCellSize);
    const maxCx = Math.floor((x + r) * this.invCellSize);
    const minCy = Math.floor((y - r) * this.invCellSize);
    const maxCy = Math.floor((y + r) * this.invCellSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = packKey2D(cx, cy);
        let bucket = this.cells.get(key);
        if (bucket === undefined) {
          bucket = this.bucketPool.pop() ?? [];
          this.cells.set(key, bucket);
        }
        bucket.push(item);
      }
    }
  }

  query(x: number, y: number, radius = 0, out?: T[]): T[] {
    const result = out ?? [];
    result.length = 0;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius)) {
      return result;
    }
    const r = clampRadius(radius, this.cellSize, MAX_CELL_SPAN_2D);
    const minCx = Math.floor((x - r) * this.invCellSize);
    const maxCx = Math.floor((x + r) * this.invCellSize);
    const minCy = Math.floor((y - r) * this.invCellSize);
    const maxCy = Math.floor((y + r) * this.invCellSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.cells.get(packKey2D(cx, cy));
        if (bucket === undefined) continue;
        for (let i = 0; i < bucket.length; i++) {
          const item = bucket[i]!;
          if (!this.seen.has(item)) {
            this.seen.add(item);
            result.push(item);
          }
        }
      }
    }
    this.seen.clear();
    return result;
  }
}

export class SpatialHash3D<T> {
  readonly cellSize: number;
  private readonly invCellSize: number;
  private readonly cells = new Map<number, T[]>();
  private readonly bucketPool: T[][] = [];
  private readonly seen = new Set<T>();

  constructor(cellSize = 64) {
    this.cellSize = validateCellSize(cellSize);
    this.invCellSize = 1 / this.cellSize;
  }

  clear(): void {
    for (const bucket of this.cells.values()) {
      bucket.length = 0;
      this.bucketPool.push(bucket);
    }
    this.cells.clear();
  }

  insert(item: T, x: number, y: number, z: number, radius = 0): void {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(radius)) {
      return;
    }
    const r = clampRadius(radius, this.cellSize, MAX_CELL_SPAN_3D);
    const minCx = Math.floor((x - r) * this.invCellSize);
    const maxCx = Math.floor((x + r) * this.invCellSize);
    const minCy = Math.floor((y - r) * this.invCellSize);
    const maxCy = Math.floor((y + r) * this.invCellSize);
    const minCz = Math.floor((z - r) * this.invCellSize);
    const maxCz = Math.floor((z + r) * this.invCellSize);

    for (let cz = minCz; cz <= maxCz; cz++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          const key = packKey3D(cx, cy, cz);
          let bucket = this.cells.get(key);
          if (bucket === undefined) {
            bucket = this.bucketPool.pop() ?? [];
            this.cells.set(key, bucket);
          }
          bucket.push(item);
        }
      }
    }
  }

  query(x: number, y: number, z: number, radius = 0, out?: T[]): T[] {
    const result = out ?? [];
    result.length = 0;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(radius)) {
      return result;
    }
    const r = clampRadius(radius, this.cellSize, MAX_CELL_SPAN_3D);
    const minCx = Math.floor((x - r) * this.invCellSize);
    const maxCx = Math.floor((x + r) * this.invCellSize);
    const minCy = Math.floor((y - r) * this.invCellSize);
    const maxCy = Math.floor((y + r) * this.invCellSize);
    const minCz = Math.floor((z - r) * this.invCellSize);
    const maxCz = Math.floor((z + r) * this.invCellSize);

    for (let cz = minCz; cz <= maxCz; cz++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          const bucket = this.cells.get(packKey3D(cx, cy, cz));
          if (bucket === undefined) continue;
          for (let i = 0; i < bucket.length; i++) {
            const item = bucket[i]!;
            if (!this.seen.has(item)) {
              this.seen.add(item);
              result.push(item);
            }
          }
        }
      }
    }
    this.seen.clear();
    return result;
  }
}
