/**
 * Pure deterministic 2D grid algorithms: flood-fill, Bresenham line-of-sight,
 * 8-octant recursive shadowcasting FOV, and multi-goal Dijkstra maps.
 * Safe inside `src/sim/` and headless Node `tools/sim.mjs` (zero DOM, zero RNG).
 */

import type { GridPoint } from './pathfinding.ts';

export interface GridCell extends GridPoint { readonly x: number; readonly y: number }
export interface FloodFillOptions {
  readonly width: number; readonly height: number; readonly isBlocked: (x: number, y: number) => boolean;
  readonly diagonal?: boolean; readonly maxCells?: number; readonly maxDistance?: number;
}
export interface LineOfSightOptions {
  readonly width: number; readonly height: number; readonly isOpaque: (x: number, y: number) => boolean;
  readonly includeOrigin?: boolean; readonly includeTarget?: boolean; readonly opaqueTargetVisible?: boolean;
}
export interface LineOfSightResult { readonly clear: boolean; readonly cells: readonly GridCell[]; readonly blockedAt: GridCell | null }
export interface ShadowcastFovOptions {
  readonly width: number; readonly height: number; readonly radius: number;
  readonly isOpaque: (x: number, y: number) => boolean; readonly includeWalls?: boolean;
}
export interface ShadowcastFovResult {
  readonly width: number; readonly height: number; readonly visible: Uint8Array;
  readonly cells: readonly GridCell[]; readonly isVisible: (x: number, y: number) => boolean;
}
export interface DijkstraMapOptions {
  readonly width: number; readonly height: number; readonly isBlocked: (x: number, y: number) => boolean;
  readonly cost?: (x: number, y: number) => number; readonly diagonal?: boolean; readonly maxDistance?: number;
}
export interface DijkstraMapResult {
  readonly width: number; readonly height: number; readonly distances: Float64Array;
  readonly get: (x: number, y: number) => number; readonly downhill: (x: number, y: number) => GridCell | null;
}

const DIRS_4: readonly (readonly [number, number, number])[] = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]];
const DIRS_8: readonly (readonly [number, number, number])[] = [
  ...DIRS_4, [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2],
];
const OCTANTS: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1],
  [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1],
];
const isValidDims = (w: number, h: number): boolean => Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0;
const inBounds = (x: number, y: number, w: number, h: number): boolean =>
  Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < h;

interface HeapNode { readonly key: number; readonly order: number; readonly idx: number }
const heapLess = (a: HeapNode, b: HeapNode): boolean => a.key < b.key || (a.key === b.key && a.order < b.order);

function heapPush(heap: HeapNode[], node: HeapNode): void {
  let i = heap.length; heap.push(node);
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!heapLess(heap[i]!, heap[p]!)) break;
    const tmp = heap[p]!; heap[p] = heap[i]!; heap[i] = tmp; i = p;
  }
}

function heapPop(heap: HeapNode[]): HeapNode | undefined {
  const top = heap[0];
  if (!top) return undefined;
  const last = heap.pop()!;
  if (heap.length > 0) {
    heap[0] = last;
    for (let i = 0, n = heap.length; ; ) {
      const l = i * 2 + 1; const r = l + 1; let s = i;
      if (l < n && heapLess(heap[l]!, heap[s]!)) s = l;
      if (r < n && heapLess(heap[r]!, heap[s]!)) s = r;
      if (s === i) break;
      const tmp = heap[i]!; heap[i] = heap[s]!; heap[s] = tmp; i = s;
    }
  }
  return top;
}

/** Deterministic BFS flood-fill returning connected non-blocked cells in expansion order. */
export function floodFill2D(start: GridPoint, opts: FloodFillOptions): GridCell[] {
  const { width, height, isBlocked } = opts;
  const maxCells = opts.maxCells ?? Infinity; const maxDist = opts.maxDistance ?? Infinity;
  if (!isValidDims(width, height) || !inBounds(start.x, start.y, width, height) || maxCells <= 0 || maxDist < 0 || isBlocked(start.x, start.y)) return [];

  const dirs = opts.diagonal ? DIRS_8 : DIRS_4;
  const visited = new Uint8Array(width * height);
  const startIdx = start.y * width + start.x;
  const qIdx: number[] = [startIdx]; const qDist: number[] = [0];
  visited[startIdx] = 1;
  const out: GridCell[] = [];
  for (let head = 0; head < qIdx.length && out.length < maxCells; head++) {
    const idx = qIdx[head]!; const dist = qDist[head]!;
    const cx = idx % width; const cy = Math.floor(idx / width);
    out.push({ x: cx, y: cy });
    if (dist >= maxDist) continue;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx; const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const nIdx = ny * width + nx;
      if (visited[nIdx] || isBlocked(nx, ny)) continue;
      visited[nIdx] = 1; qIdx.push(nIdx); qDist.push(dist + 1);
    }
  }
  return out;
}

/** Deterministic integer Bresenham line-of-sight trace from `from` to `to`. */
export function lineOfSightBresenham2D(from: GridPoint, to: GridPoint, opts: LineOfSightOptions): LineOfSightResult {
  const { width, height, isOpaque } = opts;
  if (!isValidDims(width, height) || !inBounds(from.x, from.y, width, height) || !inBounds(to.x, to.y, width, height)) {
    return { clear: false, cells: [], blockedAt: null };
  }
  const includeOrigin = opts.includeOrigin ?? true; const includeTarget = opts.includeTarget ?? true;
  const opaqueTargetVisible = opts.opaqueTargetVisible ?? true;
  const cells: GridCell[] = [];
  const dx = Math.abs(to.x - from.x); const dy = Math.abs(to.y - from.y);
  const sx = from.x < to.x ? 1 : -1; const sy = from.y < to.y ? 1 : -1;
  for (let err = dx - dy, x = from.x, y = from.y; ; ) {
    const isOrigin = x === from.x && y === from.y; const isTarget = x === to.x && y === to.y;
    if (isTarget) {
      if (includeTarget && (!isOrigin || includeOrigin)) cells.push({ x, y });
      return !opaqueTargetVisible && isOpaque(x, y) ? { clear: false, cells, blockedAt: { x, y } } : { clear: true, cells, blockedAt: null };
    }
    if (isOrigin) { if (includeOrigin) cells.push({ x, y }); }
    else { cells.push({ x, y }); if (isOpaque(x, y)) return { clear: false, cells, blockedAt: { x, y } }; }
    const e2 = err * 2;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}

/** Deterministic 8-octant recursive shadowcasting field-of-view within Euclidean `radius`. */
export function computeShadowcastFov2D(origin: GridPoint, opts: ShadowcastFovOptions): ShadowcastFovResult {
  const { width, height, radius, isOpaque } = opts;
  if (!isValidDims(width, height)) return { width: 0, height: 0, visible: new Uint8Array(0), cells: [], isVisible: () => false };
  const visible = new Uint8Array(width * height);
  const isVisible = (x: number, y: number): boolean => inBounds(x, y, width, height) && visible[y * width + x] === 1;
  if (!inBounds(origin.x, origin.y, width, height) || !Number.isFinite(radius) || radius < 0) return { width, height, visible, cells: [], isVisible };

  const includeWalls = opts.includeWalls ?? true;
  const ox = origin.x; const oy = origin.y; const maxRow = Math.floor(radius); const radiusSq = radius * radius;
  visible[oy * width + ox] = 1;

  const castOctant = (startDepth: number, minSlope: number, maxSlope: number, xx: number, xy: number, yx: number, yy: number): void => {
    if (minSlope > maxSlope) return;
    for (let depth = startDepth, lo = minSlope; depth <= maxRow; depth++) {
      let prevBlocked = false; let nextLo = lo;
      const startCol = Math.max(0, Math.floor((depth - 0.5) * lo - 0.5));
      const endCol = Math.min(depth, Math.ceil((depth + 0.5) * maxSlope + 0.5));
      for (let col = startCol; col <= endCol; col++) {
        const lSlope = (col - 0.5) / (depth + 0.5); const rSlope = (col + 0.5) / (depth - 0.5);
        if (rSlope <= lo) continue;
        if (lSlope >= maxSlope) break;
        const mx = ox + col * xx + depth * xy; const my = oy + col * yx + depth * yy;
        const inside = mx >= 0 && my >= 0 && mx < width && my < height;
        const blocked = !inside || isOpaque(mx, my);
        if (inside && col * col + depth * depth <= radiusSq && (!blocked || includeWalls)) visible[my * width + mx] = 1;
        if (blocked) {
          if (!prevBlocked) { if (lSlope > lo) castOctant(depth + 1, lo, Math.min(maxSlope, lSlope), xx, xy, yx, yy); prevBlocked = true; }
          nextLo = rSlope;
          if (nextLo > maxSlope) break;
        } else if (prevBlocked) { prevBlocked = false; lo = nextLo; }
      }
      if (prevBlocked) break;
    }
  };

  if (maxRow > 0) for (const [xx, xy, yx, yy] of OCTANTS) castOctant(1, 0, 1, xx, xy, yx, yy);
  const cells: GridCell[] = [];
  for (let y = Math.max(0, oy - maxRow); y <= Math.min(height - 1, oy + maxRow); y++) {
    for (let x = Math.max(0, ox - maxRow); x <= Math.min(width - 1, ox + maxRow); x++) if (visible[y * width + x] === 1) cells.push({ x, y });
  }
  return { width, height, visible, cells, isVisible };
}

/** Deterministic multi-goal Dijkstra distance map with O(1) downhill flow-field queries. */
export function dijkstraMap2D(goals: readonly GridPoint[], opts: DijkstraMapOptions): DijkstraMapResult {
  const { width, height, isBlocked } = opts;
  if (!isValidDims(width, height)) return { width: 0, height: 0, distances: new Float64Array(0), get: () => Infinity, downhill: () => null };
  const distances = new Float64Array(width * height).fill(Infinity);
  const get = (x: number, y: number): number => (inBounds(x, y, width, height) ? distances[y * width + x]! : Infinity);
  const diagonal = opts.diagonal ?? false; const dirs = diagonal ? DIRS_8 : DIRS_4; const maxDist = opts.maxDistance ?? Infinity;

  if (maxDist >= 0) {
    const open: HeapNode[] = []; let seq = 0;
    for (const g of goals) {
      if (!inBounds(g.x, g.y, width, height) || isBlocked(g.x, g.y)) continue;
      const idx = g.y * width + g.x;
      if (0 < distances[idx]!) { distances[idx] = 0; heapPush(open, { key: 0, order: seq++, idx }); }
    }
    while (open.length > 0) {
      const top = heapPop(open)!;
      if (top.key > distances[top.idx]!) continue;
      const cx = top.idx % width; const cy = Math.floor(top.idx / width);
      for (const [dx, dy, baseStep] of dirs) {
        const nx = cx + dx; const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || isBlocked(nx, ny)) continue;
        if (diagonal && dx !== 0 && dy !== 0 && (isBlocked(cx + dx, cy) || isBlocked(cx, cy + dy))) continue;
        const rawCost = opts.cost ? opts.cost(nx, ny) : 1;
        if (!Number.isFinite(rawCost)) continue;
        const nextDist = top.key + Math.max(0.001, rawCost) * baseStep;
        if (nextDist > maxDist + 1e-9) continue;
        const nIdx = ny * width + nx;
        if (nextDist < distances[nIdx]!) { distances[nIdx] = nextDist; heapPush(open, { key: nextDist, order: seq++, idx: nIdx }); }
      }
    }
  }

  const downhill = (x: number, y: number): GridCell | null => {
    if (!inBounds(x, y, width, height)) return null;
    const here = distances[y * width + x]!;
    if (!Number.isFinite(here) || here <= 0) return null;
    let bestDist = here; let best: GridCell | null = null;
    for (const [dx, dy] of dirs) {
      const nx = x + dx; const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (diagonal && dx !== 0 && dy !== 0 && (isBlocked(x + dx, y) || isBlocked(x, y + dy))) continue;
      const d = distances[ny * width + nx]!;
      if (d < bestDist) { bestDist = d; best = { x: nx, y: ny }; }
    }
    return best;
  };
  return { width, height, distances, get, downhill };
}
