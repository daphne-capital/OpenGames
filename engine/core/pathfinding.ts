/**
 * Pure deterministic grid & hex pathfinding (A* + Dijkstra/BFS reachability).
 * Safe inside `src/sim/` and headless Node `tools/sim.mjs` (zero DOM, deterministic tie-breaking).
 */

export interface GridPoint {
  readonly x: number;
  readonly y: number;
}

export interface GridPathOptions {
  readonly width: number;
  readonly height: number;
  readonly isWalkable: (x: number, y: number) => boolean;
  readonly cost?: (x: number, y: number) => number;
  readonly diagonal?: boolean;
  readonly maxIterations?: number;
}

export interface HexPoint {
  readonly q: number;
  readonly r: number;
}

export interface HexPathOptions {
  readonly isWalkable: (q: number, r: number) => boolean;
  readonly cost?: (q: number, r: number) => number;
  readonly maxIterations?: number;
}

export interface ReachableCell {
  readonly x: number;
  readonly y: number;
  readonly cost: number;
}

const DIRS_4: readonly (readonly [number, number, number])[] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
];

const DIRS_8: readonly (readonly [number, number, number])[] = [
  ...DIRS_4,
  [1, 1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

const HEX_DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

class MinHeap<T> {
  private readonly items: { key: number; order: number; value: T }[] = [];
  private seq = 0;

  get size(): number {
    return this.items.length;
  }

  push(key: number, value: T): void {
    const node = { key, order: this.seq++, value };
    this.items.push(node);
    let i = this.items.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      const parent = this.items[p]!;
      const cur = this.items[i]!;
      if (parent.key < cur.key || (parent.key === cur.key && parent.order < cur.order)) break;
      this.items[p] = cur;
      this.items[i] = parent;
      i = p;
    }
  }

  pop(): T | undefined {
    const top = this.items[0];
    if (!top) return undefined;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < n) {
          const a = this.items[l]!;
          const b = this.items[smallest]!;
          if (a.key < b.key || (a.key === b.key && a.order < b.order)) smallest = l;
        }
        if (r < n) {
          const a = this.items[r]!;
          const b = this.items[smallest]!;
          if (a.key < b.key || (a.key === b.key && a.order < b.order)) smallest = r;
        }
        if (smallest === i) break;
        const tmp = this.items[i]!;
        this.items[i] = this.items[smallest]!;
        this.items[smallest] = tmp;
        i = smallest;
      }
    }
    return top.value;
  }
}

/** Deterministic A* pathfinding on a 2D integer grid. Returns path including start and goal, or null if unreachable. */
export function findPathGrid(start: GridPoint, goal: GridPoint, opts: GridPathOptions): GridPoint[] | null {
  const { width, height, isWalkable } = opts;
  const inBounds = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < width && y < height;
  if (!inBounds(start.x, start.y) || !inBounds(goal.x, goal.y) || !isWalkable(goal.x, goal.y)) return null;
  if (start.x === goal.x && start.y === goal.y) return [{ x: start.x, y: start.y }];

  const dirs = opts.diagonal ? DIRS_8 : DIRS_4;
  const maxIter = opts.maxIterations ?? Math.max(256, width * height * 2);
  const keyOf = (x: number, y: number): number => y * width + x;
  const heuristic = (x: number, y: number): number => {
    const dx = Math.abs(goal.x - x);
    const dy = Math.abs(goal.y - y);
    return opts.diagonal ? Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy) : dx + dy;
  };

  const open = new MinHeap<number>();
  const gScore = new Map<number, number>();
  const cameFrom = new Map<number, number>();
  const startKey = keyOf(start.x, start.y);
  const goalKey = keyOf(goal.x, goal.y);

  gScore.set(startKey, 0);
  open.push(heuristic(start.x, start.y), startKey);

  let iter = 0;
  while (open.size > 0 && iter++ < maxIter) {
    const cur = open.pop()!;
    if (cur === goalKey) {
      const path: GridPoint[] = [];
      let k: number | undefined = cur;
      while (k !== undefined) {
        path.push({ x: k % width, y: Math.floor(k / width) });
        k = cameFrom.get(k);
      }
      path.reverse();
      return path;
    }

    const cx = cur % width;
    const cy = Math.floor(cur / width);
    const curG = gScore.get(cur) ?? Infinity;

    for (const [dx, dy, baseStep] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inBounds(nx, ny) || !isWalkable(nx, ny)) continue;
      if (opts.diagonal && dx !== 0 && dy !== 0) {
        if (!isWalkable(cx + dx, cy) || !isWalkable(cx, cy + dy)) continue;
      }
      const stepCost = Math.max(0.001, (opts.cost ? opts.cost(nx, ny) : 1) * baseStep);
      const nk = keyOf(nx, ny);
      const nextG = curG + stepCost;
      if (nextG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, cur);
        gScore.set(nk, nextG);
        open.push(nextG + heuristic(nx, ny), nk);
      }
    }
  }
  return null;
}

/** Axial hex distance between two `(q, r)` hex tiles. */
export function hexDistance(a: HexPoint, b: HexPoint): number {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) * 0.5;
}

/** Deterministic A* pathfinding on an axial `(q, r)` hex grid. */
export function findPathHex(start: HexPoint, goal: HexPoint, opts: HexPathOptions): HexPoint[] | null {
  if (!opts.isWalkable(goal.q, goal.r)) return null;
  if (start.q === goal.q && start.r === goal.r) return [{ q: start.q, r: start.r }];

  const maxIter = opts.maxIterations ?? 4096;
  const keyOf = (q: number, r: number): string => `${q},${r}`;
  const startKey = keyOf(start.q, start.r);
  const goalKey = keyOf(goal.q, goal.r);

  const open = new MinHeap<HexPoint>();
  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, HexPoint>();
  open.push(hexDistance(start, goal), start);

  let iter = 0;
  while (open.size > 0 && iter++ < maxIter) {
    const cur = open.pop()!;
    const curKey = keyOf(cur.q, cur.r);
    if (curKey === goalKey) {
      const path: HexPoint[] = [];
      let p: HexPoint | undefined = cur;
      while (p) {
        path.push(p);
        p = cameFrom.get(keyOf(p.q, p.r));
      }
      path.reverse();
      return path;
    }
    const curG = gScore.get(curKey) ?? Infinity;
    for (const [dq, dr] of HEX_DIRS) {
      const nq = cur.q + dq;
      const nr = cur.r + dr;
      if (!opts.isWalkable(nq, nr)) continue;
      const stepCost = Math.max(0.001, opts.cost ? opts.cost(nq, nr) : 1);
      const nk = keyOf(nq, nr);
      const nextG = curG + stepCost;
      if (nextG < (gScore.get(nk) ?? Infinity)) {
        const np = { q: nq, r: nr };
        cameFrom.set(nk, cur);
        gScore.set(nk, nextG);
        open.push(nextG + hexDistance(np, goal), np);
      }
    }
  }
  return null;
}

/** Dijkstra/BFS flood-fill returning all grid cells reachable within `maxCost` movement points. */
export function bfsReachable(start: GridPoint, maxCost: number, opts: GridPathOptions): ReachableCell[] {
  const { width, height, isWalkable } = opts;
  const inBounds = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < width && y < height;
  if (!inBounds(start.x, start.y) || maxCost < 0) return [];

  const dirs = opts.diagonal ? DIRS_8 : DIRS_4;
  const keyOf = (x: number, y: number): number => y * width + x;
  const best = new Map<number, number>();
  const open = new MinHeap<number>();
  const startKey = keyOf(start.x, start.y);
  best.set(startKey, 0);
  open.push(0, startKey);

  const out: ReachableCell[] = [];
  const visited = new Set<number>();
  while (open.size > 0) {
    const cur = open.pop()!;
    if (visited.has(cur)) continue;
    visited.add(cur);
    const curCost = best.get(cur) ?? Infinity;
    const cx = cur % width;
    const cy = Math.floor(cur / width);
    out.push({ x: cx, y: cy, cost: curCost });

    for (const [dx, dy, baseStep] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!inBounds(nx, ny) || !isWalkable(nx, ny)) continue;
      const stepCost = Math.max(0.001, (opts.cost ? opts.cost(nx, ny) : 1) * baseStep);
      const nextCost = curCost + stepCost;
      if (nextCost > maxCost + 1e-9) continue;
      const nk = keyOf(nx, ny);
      if (nextCost < (best.get(nk) ?? Infinity)) {
        best.set(nk, nextCost);
        open.push(nextCost, nk);
      }
    }
  }
  return out;
}
