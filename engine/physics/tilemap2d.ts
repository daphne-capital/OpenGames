/**
 * Deterministic 2D Tilemap grid and axis-separated solid/one-way collision resolution.
 */

import { OpenGamesDiagnosticError } from '../core/diagnostics.ts';

export interface AABB2D {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface MoveSlideOptions2D {
  readonly dropThrough?: boolean;
}

export interface MoveSlideResult2D {
  readonly x: number;
  readonly y: number;
  readonly hitX: boolean;
  readonly hitY: boolean;
  readonly grounded: boolean;
  readonly ceiling: boolean;
  readonly wallLeft: boolean;
  readonly wallRight: boolean;
}

export interface Tilemap2DOptions {
  readonly width: number;
  readonly height: number;
  readonly tileSize: number;
  readonly tiles?: ArrayLike<number>;
  readonly isSolid?: (tile: number) => boolean;
  readonly isOneWay?: (tile: number) => boolean;
  readonly originX?: number;
  readonly originY?: number;
}

const SKIN_EPS = 1e-4;
const DEFAULT_ASCII_LEGEND: Readonly<Record<string, number>> = {
  '#': 1,
  '=': 2,
  '-': 2,
  '.': 0,
  ' ': 0,
};

export class Tilemap2D {
  readonly width: number;
  readonly height: number;
  readonly tileSize: number;
  readonly originX: number;
  readonly originY: number;
  private readonly data: Int32Array;
  private readonly isSolidFn: (tile: number) => boolean;
  private readonly isOneWayFn: (tile: number) => boolean;

  constructor(options: Tilemap2DOptions) {
    if (!Number.isFinite(options.tileSize) || options.tileSize <= 0) {
      throw new OpenGamesDiagnosticError({
        code: 'TILEMAP_INVALID_SIZE',
        message: `Tilemap2D tileSize must be > 0, received ${String(options.tileSize)}.`,
        suggestedFix: 'new Tilemap2D({ width: 20, height: 12, tileSize: 32, tiles }) // see docs/API.md',
        docRef: 'docs/API.md#physics2d',
        field: 'tileSize',
      });
    }
    this.width = Math.max(1, Math.trunc(options.width));
    this.height = Math.max(1, Math.trunc(options.height));
    this.tileSize = options.tileSize;
    this.originX = options.originX ?? 0;
    this.originY = options.originY ?? 0;
    this.isOneWayFn = options.isOneWay ?? ((tile: number) => tile === 2);
    this.isSolidFn = options.isSolid ?? ((tile: number) => tile > 0 && !this.isOneWayFn(tile));

    const total = this.width * this.height;
    this.data = new Int32Array(total);
    if (options.tiles !== undefined) {
      const limit = Math.min(total, options.tiles.length);
      for (let i = 0; i < limit; i++) {
        this.data[i] = options.tiles[i] ?? 0;
      }
    }
  }

  static fromAscii(
    rows: readonly string[],
    tileSize: number,
    legend: Readonly<Record<string, number>> = DEFAULT_ASCII_LEGEND,
  ): Tilemap2D {
    const height = Math.max(1, rows.length);
    let width = 1;
    for (let r = 0; r < rows.length; r++) {
      const len = rows[r]!.length;
      if (len > width) width = len;
    }
    const tiles = new Int32Array(width * height);
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r]!;
      for (let c = 0; c < line.length; c++) {
        tiles[r * width + c] = legend[line[c]!] ?? 0;
      }
    }
    return new Tilemap2D({ width, height, tileSize, tiles });
  }

  inBounds(col: number, row: number): boolean {
    return col >= 0 && col < this.width && row >= 0 && row < this.height;
  }

  getTile(col: number, row: number): number {
    if (!this.inBounds(col, row)) return 0;
    return this.data[row * this.width + col] ?? 0;
  }

  setTile(col: number, row: number, tile: number): void {
    if (!this.inBounds(col, row)) return;
    this.data[row * this.width + col] = tile | 0;
  }

  worldToCell(worldX: number, worldY: number): { readonly col: number; readonly row: number } {
    return {
      col: Math.floor((worldX - this.originX) / this.tileSize),
      row: Math.floor((worldY - this.originY) / this.tileSize),
    };
  }

  getTileAtWorld(worldX: number, worldY: number): number {
    const c = Math.floor((worldX - this.originX) / this.tileSize);
    const r = Math.floor((worldY - this.originY) / this.tileSize);
    return this.getTile(c, r);
  }

  isSolidCell(col: number, row: number): boolean {
    return this.isSolidFn(this.getTile(col, row));
  }

  isOneWayCell(col: number, row: number): boolean {
    return this.isOneWayFn(this.getTile(col, row));
  }

  isSolidAtWorld(worldX: number, worldY: number): boolean {
    const c = Math.floor((worldX - this.originX) / this.tileSize);
    const r = Math.floor((worldY - this.originY) / this.tileSize);
    return this.isSolidCell(c, r);
  }

  querySolidOverlap(box: AABB2D): boolean {
    const minCol = Math.floor((box.x + SKIN_EPS - this.originX) / this.tileSize);
    const maxCol = Math.floor((box.x + box.w - SKIN_EPS - this.originX) / this.tileSize);
    const minRow = Math.floor((box.y + SKIN_EPS - this.originY) / this.tileSize);
    const maxRow = Math.floor((box.y + box.h - SKIN_EPS - this.originY) / this.tileSize);
    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        if (this.isSolidCell(c, r)) return true;
      }
    }
    return false;
  }

  moveAndSlideTilemap(box: AABB2D, dx: number, dy: number, opts?: MoveSlideOptions2D): MoveSlideResult2D {
    let x = box.x;
    let y = box.y;
    let hitX = false;
    let hitY = false;
    let grounded = false;
    let ceiling = false;
    let wallLeft = false;
    let wallRight = false;

    const dropThrough = Boolean(opts?.dropThrough);
    const maxDelta = Math.max(Math.abs(dx), Math.abs(dy));
    const steps = Math.max(1, Math.ceil(maxDelta / (this.tileSize * 0.45)));
    const stepDx = dx / steps;
    const stepDy = dy / steps;

    for (let s = 0; s < steps; s++) {
      if (!hitX && stepDx !== 0) {
        let nextX = x + stepDx;
        const minRow = Math.floor((y + SKIN_EPS - this.originY) / this.tileSize);
        const maxRow = Math.floor((y + box.h - SKIN_EPS - this.originY) / this.tileSize);
        if (stepDx > 0) {
          const startCol = Math.floor((x + box.w - SKIN_EPS - this.originX) / this.tileSize);
          const endCol = Math.floor((nextX + box.w - SKIN_EPS - this.originX) / this.tileSize);
          for (let c = startCol; c <= endCol && !hitX; c++) {
            const tileLeft = this.originX + c * this.tileSize;
            if (x + box.w > tileLeft + SKIN_EPS * 2 && c === startCol) continue;
            for (let r = minRow; r <= maxRow; r++) {
              if (this.isSolidCell(c, r)) {
                nextX = tileLeft - box.w;
                hitX = true;
                wallRight = true;
                break;
              }
            }
          }
        } else {
          const startCol = Math.floor((x + SKIN_EPS - this.originX) / this.tileSize);
          const endCol = Math.floor((nextX + SKIN_EPS - this.originX) / this.tileSize);
          for (let c = startCol; c >= endCol && !hitX; c--) {
            const tileRight = this.originX + (c + 1) * this.tileSize;
            if (x < tileRight - SKIN_EPS * 2 && c === startCol) continue;
            for (let r = minRow; r <= maxRow; r++) {
              if (this.isSolidCell(c, r)) {
                nextX = tileRight;
                hitX = true;
                wallLeft = true;
                break;
              }
            }
          }
        }
        x = nextX;
      }

      if (!hitY && stepDy !== 0) {
        let nextY = y + stepDy;
        const minCol = Math.floor((x + SKIN_EPS - this.originX) / this.tileSize);
        const maxCol = Math.floor((x + box.w - SKIN_EPS - this.originX) / this.tileSize);
        if (stepDy > 0) {
          const startRow = Math.floor((y + box.h - SKIN_EPS - this.originY) / this.tileSize);
          const endRow = Math.floor((nextY + box.h - SKIN_EPS - this.originY) / this.tileSize);
          for (let r = startRow; r <= endRow && !hitY; r++) {
            const tileTop = this.originY + r * this.tileSize;
            const aboveTop = y + box.h <= tileTop + SKIN_EPS * 2;
            for (let c = minCol; c <= maxCol; c++) {
              const solid = this.isSolidCell(c, r) && (aboveTop || r > startRow);
              const oneWay = !dropThrough && aboveTop && this.isOneWayCell(c, r);
              if (solid || oneWay) {
                nextY = tileTop - box.h;
                hitY = true;
                grounded = true;
                break;
              }
            }
          }
        } else {
          const startRow = Math.floor((y + SKIN_EPS - this.originY) / this.tileSize);
          const endRow = Math.floor((nextY + SKIN_EPS - this.originY) / this.tileSize);
          for (let r = startRow; r >= endRow && !hitY; r--) {
            const tileBottom = this.originY + (r + 1) * this.tileSize;
            if (y < tileBottom - SKIN_EPS * 2 && r === startRow) continue;
            for (let c = minCol; c <= maxCol; c++) {
              if (this.isSolidCell(c, r)) {
                nextY = tileBottom;
                hitY = true;
                ceiling = true;
                break;
              }
            }
          }
        }
        y = nextY;
      }
    }

    return { x, y, hitX, hitY, grounded, ceiling, wallLeft, wallRight };
  }
}
