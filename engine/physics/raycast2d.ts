/**
 * Deterministic 2D DDA grid raycaster against Tilemap2D.
 */

import { normalizeSafe2D } from '../core/math.ts';
import type { Tilemap2D } from './tilemap2d.ts';

export interface RaycastHit2D {
  readonly distance: number;
  readonly x: number;
  readonly y: number;
  readonly normalX: number;
  readonly normalY: number;
  readonly col: number;
  readonly row: number;
  readonly tile: number;
}

export function raycastTilemap2D(
  tilemap: Tilemap2D,
  startX: number,
  startY: number,
  dirX: number,
  dirY: number,
  maxDist: number,
): RaycastHit2D | null {
  if (!Number.isFinite(maxDist) || maxDist <= 0) return null;
  const dir = normalizeSafe2D(dirX, dirY);
  if (dir.len === 0) return null;

  const ts = tilemap.tileSize;
  const lx = startX - tilemap.originX;
  const ly = startY - tilemap.originY;
  let col = Math.floor(lx / ts);
  let row = Math.floor(ly / ts);

  if (tilemap.isSolidCell(col, row)) {
    return {
      distance: 0,
      x: startX,
      y: startY,
      normalX: -dir.x,
      normalY: -dir.y,
      col,
      row,
      tile: tilemap.getTile(col, row),
    };
  }

  const stepCol = dir.x > 0 ? 1 : dir.x < 0 ? -1 : 0;
  const stepRow = dir.y > 0 ? 1 : dir.y < 0 ? -1 : 0;
  const tDeltaX = stepCol !== 0 ? Math.abs(ts / dir.x) : Number.POSITIVE_INFINITY;
  const tDeltaY = stepRow !== 0 ? Math.abs(ts / dir.y) : Number.POSITIVE_INFINITY;

  const nextGridX = stepCol > 0 ? (col + 1) * ts : col * ts;
  const nextGridY = stepRow > 0 ? (row + 1) * ts : row * ts;
  let tMaxX = stepCol !== 0 ? (nextGridX - lx) / dir.x : Number.POSITIVE_INFINITY;
  let tMaxY = stepRow !== 0 ? (nextGridY - ly) / dir.y : Number.POSITIVE_INFINITY;

  let dist = 0;
  let normalX = 0;
  let normalY = 0;
  const maxSteps = Math.min(
    Math.ceil(maxDist / ts) * 3 + 8,
    (tilemap.width + tilemap.height) * 4 + 64,
  );

  for (let i = 0; i < maxSteps; i++) {
    if (tMaxX < tMaxY) {
      dist = tMaxX;
      tMaxX += tDeltaX;
      col += stepCol;
      normalX = -stepCol;
      normalY = 0;
    } else {
      dist = tMaxY;
      tMaxY += tDeltaY;
      row += stepRow;
      normalX = 0;
      normalY = -stepRow;
    }
    if (dist > maxDist) return null;
    if (tilemap.isSolidCell(col, row)) {
      return {
        distance: dist,
        x: startX + dir.x * dist,
        y: startY + dir.y * dist,
        normalX,
        normalY,
        col,
        row,
        tile: tilemap.getTile(col, row),
      };
    }
  }
  return null;
}
