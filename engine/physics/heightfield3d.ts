/**
 * Deterministic 3D Heightfield with bilinear height sampling and ground snapping.
 */

import { OpenGamesDiagnosticError } from '../core/diagnostics.ts';
import { clamp, lerp } from '../core/math.ts';

export interface Heightfield3DOptions {
  readonly cols: number;
  readonly rows: number;
  readonly cellSize: number;
  readonly heights: ArrayLike<number>;
  readonly originX?: number;
  readonly originZ?: number;
}

export class Heightfield3D {
  readonly cols: number;
  readonly rows: number;
  readonly cellSize: number;
  readonly originX: number;
  readonly originZ: number;
  private readonly data: Float64Array;

  constructor(options: Heightfield3DOptions) {
    if (!Number.isFinite(options.cellSize) || options.cellSize <= 0) {
      throw new OpenGamesDiagnosticError({
        code: 'HEIGHTFIELD_INVALID_CELL_SIZE',
        message: `Heightfield3D cellSize must be > 0, received ${String(options.cellSize)}.`,
        suggestedFix: 'new Heightfield3D({ cols: 16, rows: 16, cellSize: 2, heights }) // see docs/API.md',
        docRef: 'docs/API.md#physics3d',
        field: 'cellSize',
      });
    }
    this.cols = Math.max(1, Math.trunc(options.cols));
    this.rows = Math.max(1, Math.trunc(options.rows));
    this.cellSize = options.cellSize;
    this.originX = options.originX ?? 0;
    this.originZ = options.originZ ?? 0;

    const total = this.cols * this.rows;
    this.data = new Float64Array(total);
    const limit = Math.min(total, options.heights.length);
    for (let i = 0; i < limit; i++) {
      const h = options.heights[i] ?? 0;
      this.data[i] = Number.isFinite(h) ? h : 0;
    }
  }

  private vertexHeight(col: number, row: number): number {
    const c = clamp(col, 0, this.cols - 1);
    const r = clamp(row, 0, this.rows - 1);
    return this.data[r * this.cols + c] ?? 0;
  }

  sampleHeight(x: number, z: number): number {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
    const gx = clamp((x - this.originX) / this.cellSize, 0, Math.max(0, this.cols - 1));
    const gz = clamp((z - this.originZ) / this.cellSize, 0, Math.max(0, this.rows - 1));

    const ix0 = Math.min(Math.floor(gx), Math.max(0, this.cols - 2));
    const iz0 = Math.min(Math.floor(gz), Math.max(0, this.rows - 2));
    const tx = clamp(gx - ix0, 0, 1);
    const tz = clamp(gz - iz0, 0, 1);

    const h00 = this.vertexHeight(ix0, iz0);
    const h10 = this.vertexHeight(ix0 + 1, iz0);
    const h01 = this.vertexHeight(ix0, iz0 + 1);
    const h11 = this.vertexHeight(ix0 + 1, iz0 + 1);

    const hx0 = lerp(h00, h10, tx);
    const hx1 = lerp(h01, h11, tx);
    return lerp(hx0, hx1, tz);
  }

  snapToGround(target: { x: number; y: number; z: number }, yOffset?: number): number;
  snapToGround(x: number, z: number, yOffset?: number): number;
  snapToGround(
    targetOrX: { x: number; y: number; z: number } | number,
    yOffsetOrZ = 0,
    maybeOffset = 0,
  ): number {
    if (typeof targetOrX === 'number') {
      return this.sampleHeight(targetOrX, yOffsetOrZ) + maybeOffset;
    }
    const snappedY = this.sampleHeight(targetOrX.x, targetOrX.z) + yOffsetOrZ;
    targetOrX.y = snappedY;
    return snappedY;
  }
}
