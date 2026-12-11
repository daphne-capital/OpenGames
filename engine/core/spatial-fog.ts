/**
 * Pure deterministic 2D Fog-of-War grid (`engine/core/spatial-fog.ts`).
 * Tracks three cell states (`0 = Unseen`, `1 = Explored`, `2 = Visible`), integrates with
 * `computeShadowcastFov2D` via `revealFov`, keeps O(1) `exploredRatio` & sparse `clearVisible`,
 * and serializes to a compact 2-bit-per-cell (3 cells per base64url char) JSON snapshot.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

import { computeShadowcastFov2D, type ShadowcastFovResult } from './grid-algo.ts';
import type { GridPoint } from './pathfinding.ts';

export const FogCellState = { Unseen: 0, Explored: 1, Visible: 2 } as const;
export type FogCellState = (typeof FogCellState)[keyof typeof FogCellState];

export interface FogOfWar2DOptions { readonly width: number; readonly height: number }
export interface FogRevealFovOptions {
  readonly radius: number; readonly isOpaque: (x: number, y: number) => boolean;
  readonly includeWalls?: boolean; readonly clearBefore?: boolean;
}
export interface FogOfWar2DSnapshot {
  readonly v: 1; readonly width: number; readonly height: number; readonly data: string;
}
export interface FogOfWar2D {
  readonly width: number; readonly height: number; readonly totalCells: number;
  readonly exploredCount: number; readonly visibleCount: number;
  /** Row-major cell state buffer (`0 | 1 | 2`). Treat as read-only; mutate via API methods. */
  readonly cells: Uint8Array;
  inBounds(x: number, y: number): boolean;
  get(x: number, y: number): FogCellState;
  isVisible(x: number, y: number): boolean;
  isExplored(x: number, y: number): boolean;
  clearVisible(): void;
  revealCircle(cx: number, cy: number, radius: number, clearBefore?: boolean): number;
  revealFov(origin: GridPoint, opts: FogRevealFovOptions): ShadowcastFovResult;
  exploredRatio(): number;
  reset(): void;
  snapshot(): FogOfWar2DSnapshot;
  restore(snap: FogOfWar2DSnapshot): boolean;
}

const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64URL_DECODE = new Int8Array(128).fill(-1);
for (let i = 0; i < B64URL.length; i += 1) B64URL_DECODE[B64URL.charCodeAt(i)] = i;

const isValidDim = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0;

function encodeCells(cells: Uint8Array): string {
  const total = cells.length;
  const chars = new Array<string>(Math.ceil(total / 3));
  for (let i = 0, out = 0; i < total; i += 3, out += 1) {
    const c0 = cells[i]! & 3;
    const c1 = i + 1 < total ? cells[i + 1]! & 3 : 0;
    const c2 = i + 2 < total ? cells[i + 2]! & 3 : 0;
    chars[out] = B64URL[c0 | (c1 << 2) | (c2 << 4)]!;
  }
  return chars.join('');
}

function decodeCells(data: string, total: number): Uint8Array | null {
  const expectedLen = Math.ceil(total / 3);
  if (data.length !== expectedLen) return null;
  const decoded = new Uint8Array(total);
  for (let k = 0, base = 0; k < expectedLen; k += 1, base += 3) {
    const code = data.charCodeAt(k);
    const packed = code < 128 ? B64URL_DECODE[code]! : -1;
    if (packed < 0) return null;
    const c0 = packed & 3, c1 = (packed >> 2) & 3, c2 = (packed >> 4) & 3;
    if (c0 > FogCellState.Visible) return null;
    decoded[base] = c0;
    if (base + 1 < total) {
      if (c1 > FogCellState.Visible) return null;
      decoded[base + 1] = c1;
    } else if (c1 !== 0) return null;
    if (base + 2 < total) {
      if (c2 > FogCellState.Visible) return null;
      decoded[base + 2] = c2;
    } else if (c2 !== 0) return null;
  }
  return decoded;
}

/** Creates a deterministic 2D Fog-of-War grid with O(1) exploration ratio and compact snapshots. */
export function createFogOfWar2D(width: number, height: number): FogOfWar2D;
export function createFogOfWar2D(options: FogOfWar2DOptions): FogOfWar2D;
export function createFogOfWar2D(widthOrOpts: number | FogOfWar2DOptions, heightArg?: number): FogOfWar2D {
  const width = typeof widthOrOpts === 'number' ? widthOrOpts : widthOrOpts?.width;
  const height = typeof widthOrOpts === 'number' ? heightArg : widthOrOpts?.height;
  if (!isValidDim(width) || !isValidDim(height)) {
    throw new RangeError(`createFogOfWar2D requires positive integer dimensions, received (${String(width)}, ${String(height)}).`);
  }

  const total = width * height;
  const cells = new Uint8Array(total);
  const visibleIndices = new Int32Array(total);
  let exploredCount = 0;
  let visibleCount = 0;

  const inBounds = (x: number, y: number): boolean =>
    Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < width && y < height;

  const markVisible = (idx: number): void => {
    const prev = cells[idx]!;
    if (prev === FogCellState.Visible) return;
    if (prev === FogCellState.Unseen) exploredCount += 1;
    cells[idx] = FogCellState.Visible;
    visibleIndices[visibleCount++] = idx;
  };

  const clearVisible = (): void => {
    for (let i = 0; i < visibleCount; i += 1) {
      const idx = visibleIndices[i]!;
      if (cells[idx] === FogCellState.Visible) cells[idx] = FogCellState.Explored;
    }
    visibleCount = 0;
  };

  return {
    width, height, totalCells: total, cells, inBounds, clearVisible,
    get exploredCount() { return exploredCount; },
    get visibleCount() { return visibleCount; },
    get: (x, y) => (inBounds(x, y) ? (cells[y * width + x] as FogCellState) : FogCellState.Unseen),
    isVisible: (x, y) => inBounds(x, y) && cells[y * width + x] === FogCellState.Visible,
    isExplored: (x, y) => inBounds(x, y) && cells[y * width + x]! >= FogCellState.Explored,
    revealCircle(cx, cy, radius, clearBefore = false): number {
      if (clearBefore) clearVisible();
      if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(radius) || radius < 0) return 0;
      const rSq = radius * radius;
      const minX = Math.max(0, Math.floor(cx - radius)), maxX = Math.min(width - 1, Math.ceil(cx + radius));
      const minY = Math.max(0, Math.floor(cy - radius)), maxY = Math.min(height - 1, Math.ceil(cy + radius));
      let revealed = 0;
      for (let y = minY; y <= maxY; y += 1) {
        const dySq = (y - cy) * (y - cy), row = y * width;
        for (let x = minX; x <= maxX; x += 1) {
          const dx = x - cx;
          if (dx * dx + dySq <= rSq) { markVisible(row + x); revealed += 1; }
        }
      }
      return revealed;
    },
    revealFov(origin, opts): ShadowcastFovResult {
      if (opts.clearBefore) clearVisible();
      const fov = computeShadowcastFov2D(origin, {
        width, height, radius: opts.radius, isOpaque: opts.isOpaque,
        ...(opts.includeWalls !== undefined ? { includeWalls: opts.includeWalls } : {}),
      });
      for (let i = 0; i < fov.cells.length; i += 1) {
        const c = fov.cells[i]!;
        markVisible(c.y * width + c.x);
      }
      return fov;
    },
    exploredRatio: () => exploredCount / total,
    reset(): void { cells.fill(FogCellState.Unseen); exploredCount = 0; visibleCount = 0; },
    snapshot: () => ({ v: 1, width, height, data: encodeCells(cells) }),
    restore(snap): boolean {
      if (!snap || typeof snap !== 'object') return false;
      if (snap.v !== 1 || snap.width !== width || snap.height !== height || typeof snap.data !== 'string') return false;
      const decoded = decodeCells(snap.data, total);
      if (!decoded) return false;
      cells.set(decoded);
      exploredCount = 0; visibleCount = 0;
      for (let i = 0; i < total; i += 1) {
        const st = cells[i]!;
        if (st >= FogCellState.Explored) exploredCount += 1;
        if (st === FogCellState.Visible) visibleIndices[visibleCount++] = i;
      }
      return true;
    },
  };
}
