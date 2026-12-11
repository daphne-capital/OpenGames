/**
 * Pure deterministic 2D procedural world generators (BSP Dungeon, Cellular Cave, Island/Archipelago).
 * Row-major `Uint8Array` tiles align with `Tilemap2D` (`0 = floor`, `1 = wall`; `IslandBiome` `0..5`)
 * and `GridMap2D` plugs directly into `findPathGrid`.
 */

import { clamp, clamp01 } from './math.ts';
import type { GridPoint } from './pathfinding.ts';
import type { RngInterface } from './types.ts';

export const IslandBiome = { DeepWater: 0, ShallowWater: 1, Sand: 2, Grass: 3, Forest: 4, Highland: 5 } as const;
export type IslandBiomeId = (typeof IslandBiome)[keyof typeof IslandBiome];

export interface GridMap2D {
  readonly width: number; readonly height: number; readonly tiles: Uint8Array;
  readonly inBounds: (x: number, y: number) => boolean;
  readonly get: (x: number, y: number) => number;
  readonly isWalkable: (x: number, y: number) => boolean;
}
export interface RoomRect { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly cx: number; readonly cy: number }
export interface BspDungeonOptions {
  readonly width?: number; readonly height?: number; readonly minLeafSize?: number;
  readonly maxLeafSize?: number; readonly minRoomSize?: number; readonly corridorWidth?: number; readonly extraLoopChance?: number;
}
export interface BspDungeonResult extends GridMap2D {
  readonly rooms: readonly RoomRect[]; readonly spawn: GridPoint; readonly bossRoom: RoomRect; readonly treasureRooms: readonly RoomRect[];
}
export interface CellularCaveOptions {
  readonly width?: number; readonly height?: number; readonly fillProbability?: number;
  readonly steps?: number; readonly birthLimit?: number; readonly deathLimit?: number; readonly ensureConnected?: boolean;
}
export interface CellularCaveResult extends GridMap2D {
  readonly spawn: GridPoint; readonly goal: GridPoint; readonly regionCount: number; readonly walkableCount: number;
}
export interface IslandMapOptions {
  readonly width?: number; readonly height?: number; readonly scale?: number;
  readonly octaves?: number; readonly seaLevel?: number; readonly archipelagoIslands?: number;
}
export interface IslandMapResult extends GridMap2D {
  readonly elevation: Float32Array; readonly moisture: Float32Array; readonly spawn: GridPoint; readonly peak: GridPoint; readonly landCount: number;
}

const DIRS4: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const isFloorTile = (t: number): boolean => t === 0;
const isLandTile = (t: number): boolean => t >= IslandBiome.Sand;
const intOpt = (v: number | undefined, def: number, lo: number, hi = 4096): number => clamp(Math.trunc(Number.isFinite(v) ? v! : def), lo, hi);
const numOpt = (v: number | undefined, def: number, lo: number, hi: number): number => clamp(Number.isFinite(v) ? v! : def, lo, hi);
const manhattan = (ax: number, ay: number, bx: number, by: number): number => Math.abs(ax - bx) + Math.abs(ay - by);

function createGridMap(width: number, height: number, tiles: Uint8Array, walkable: (t: number) => boolean, oobTile: number): GridMap2D {
  const inBounds = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < width && y < height;
  return { width, height, tiles, inBounds, get: (x, y) => (inBounds(x, y) ? tiles[y * width + x]! : oobTile), isWalkable: (x, y) => inBounds(x, y) && walkable(tiles[y * width + x]!) };
}

function carveCorridor(tiles: Uint8Array, w: number, h: number, a: GridPoint, b: GridPoint, cw: number, horizFirst: boolean): void {
  const half = (cw - 1) >> 1;
  const walk = (x0: number, y0: number, x1: number, y1: number): void => {
    for (let x = x0, y = y0; ; ) {
      for (let dy = 0; dy < cw; dy++) for (let dx = 0; dx < cw; dx++) tiles[clamp(y + dy - half, 1, h - 2) * w + clamp(x + dx - half, 1, w - 2)] = 0;
      if (x === x1 && y === y1) break;
      if (x !== x1) x += x < x1 ? 1 : -1; else y += y < y1 ? 1 : -1;
    }
  };
  if (horizFirst) { walk(a.x, a.y, b.x, a.y); walk(b.x, a.y, b.x, b.y); } else { walk(a.x, a.y, a.x, b.y); walk(a.x, b.y, b.x, b.y); }
}

function bfsComponent(
  tiles: Uint8Array, w: number, h: number, start: GridPoint, walkable: (t: number) => boolean, visited = new Uint8Array(w * h),
): { cells: GridPoint[]; farthest: GridPoint } {
  const startIdx = start.y * w + start.x; const cells: GridPoint[] = [];
  if (!walkable(tiles[startIdx]!)) return { cells, farthest: start };
  const queue: number[] = [startIdx]; visited[startIdx] = 1;
  let head = 0; let farthest = start;
  while (head < queue.length) {
    const idx = queue[head++]!; const cx = idx % w; const cy = Math.floor(idx / w);
    farthest = { x: cx, y: cy }; cells.push(farthest);
    for (const [dx, dy] of DIRS4) {
      const nx = cx + dx; const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (!visited[nIdx] && walkable(tiles[nIdx]!)) { visited[nIdx] = 1; queue.push(nIdx); }
    }
  }
  return { cells, farthest };
}

/** Generate a deterministic BSP dungeon (`0 = floor`, `1 = wall`) with connected rooms and spawn/boss/treasure assignment. */
export function generateBspDungeon(rng: RngInterface, opts?: BspDungeonOptions): BspDungeonResult {
  const width = intOpt(opts?.width, 48, 12); const height = intOpt(opts?.height, 36, 12);
  const minRoom = intOpt(opts?.minRoomSize, 4, 3); const minLeaf = intOpt(opts?.minLeafSize, 10, minRoom + 2);
  const maxLeaf = intOpt(opts?.maxLeafSize, 18, minLeaf); const corridorW = intOpt(opts?.corridorWidth, 1, 1, 3);
  const extraLoopChance = numOpt(opts?.extraLoopChance, 0.15, 0, 1);
  const tiles = new Uint8Array(width * height).fill(1); const rooms: RoomRect[] = [];

  const partition = (x: number, y: number, w: number, h: number): RoomRect[] => {
    const canV = w >= minLeaf * 2; const canH = h >= minLeaf * 2;
    if ((canV || canH) && !(w <= maxLeaf && h <= maxLeaf && rng.chance(0.2))) {
      const splitV = canV && (!canH || (w === h ? rng.chance(0.5) : w > h));
      const cut = splitV ? rng.int(minLeaf, w - minLeaf) : rng.int(minLeaf, h - minLeaf);
      const left = splitV ? partition(x, y, cut, h) : partition(x, y, w, cut);
      const right = splitV ? partition(x + cut, y, w - cut, h) : partition(x, y + cut, w, h - cut);
      let bestA = left[0]!; let bestB = right[0]!; let bestD = Infinity;
      for (const a of left) for (const b of right) {
        const d = manhattan(a.cx, a.cy, b.cx, b.cy);
        if (d < bestD) { bestD = d; bestA = a; bestB = b; }
      }
      carveCorridor(tiles, width, height, { x: bestA.cx, y: bestA.cy }, { x: bestB.cx, y: bestB.cy }, corridorW, rng.chance(0.5));
      return [...left, ...right];
    }
    const padX = w >= minRoom + 2 ? 1 : 0; const padY = h >= minRoom + 2 ? 1 : 0;
    const aw = Math.max(1, w - padX * 2); const ah = Math.max(1, h - padY * 2);
    const rw = rng.int(Math.min(minRoom, aw), aw); const rh = rng.int(Math.min(minRoom, ah), ah);
    const rx = x + padX + rng.int(0, aw - rw); const ry = y + padY + rng.int(0, ah - rh);
    for (let py = ry; py < ry + rh; py++) for (let px = rx; px < rx + rw; px++) tiles[py * width + px] = 0;
    const room: RoomRect = { x: rx, y: ry, w: rw, h: rh, cx: rx + (rw >> 1), cy: ry + (rh >> 1) };
    rooms.push(room);
    return [room];
  };
  partition(1, 1, width - 2, height - 2);

  if (extraLoopChance > 0 && rooms.length > 2) {
    for (let i = 0; i < rooms.length; i++) {
      if (!rng.chance(extraLoopChance)) continue;
      const a = rooms[i]!; const b = rooms[(i + 1 + rng.int(0, rooms.length - 2)) % rooms.length]!;
      carveCorridor(tiles, width, height, { x: a.cx, y: a.cy }, { x: b.cx, y: b.cy }, corridorW, rng.chance(0.5));
    }
  }
  const spawnRoom = rooms[0]!;
  const spawn: GridPoint = { x: spawnRoom.cx, y: spawnRoom.cy };
  const byDist = rooms.slice(1).sort((a, b) => manhattan(b.cx, b.cy, spawn.x, spawn.y) - manhattan(a.cx, a.cy, spawn.x, spawn.y) || a.y - b.y || a.x - b.x);
  const treasureCount = byDist.length > 1 ? Math.min(3, Math.max(1, Math.floor((byDist.length - 1) / 2))) : 0;
  return { ...createGridMap(width, height, tiles, isFloorTile, 1), rooms, spawn, bossRoom: byDist[0] ?? spawnRoom, treasureRooms: byDist.slice(1, 1 + treasureCount) };
}

/** Generate a deterministic cellular-automata cave (`0 = floor`, `1 = wall`) with connected caverns and geodesic spawn/goal. */
export function generateCellularCave(rng: RngInterface, opts?: CellularCaveOptions): CellularCaveResult {
  const width = intOpt(opts?.width, 48, 8); const height = intOpt(opts?.height, 36, 8);
  const fillProb = numOpt(opts?.fillProbability, 0.45, 0.1, 0.85); const steps = intOpt(opts?.steps, 5, 0, 12);
  const birthLimit = intOpt(opts?.birthLimit, 5, 1, 8); const deathLimit = intOpt(opts?.deathLimit, 4, 1, 8);
  const ensureConnected = opts?.ensureConnected ?? true;
  let cur = new Uint8Array(width * height).fill(1); let next = new Uint8Array(width * height).fill(1);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) cur[y * width + x] = rng.chance(fillProb) ? 1 : 0;

  for (let s = 0; s < steps; s++) {
    next.fill(1);
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      let walls = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && cur[(y + dy) * width + x + dx] === 1) walls++;
      const idx = y * width + x;
      next[idx] = cur[idx] === 1 ? (walls >= deathLimit ? 1 : 0) : (walls >= birthLimit ? 1 : 0);
    }
    [cur, next] = [next, cur];
  }

  const visited = new Uint8Array(width * height); const regions: GridPoint[][] = [];
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    if (cur[y * width + x] === 0 && !visited[y * width + x]) regions.push(bfsComponent(cur, width, height, { x, y }, isFloorTile, visited).cells);
  }
  if (regions.length === 0) {
    const fallback: GridPoint[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const px = clamp((width >> 1) + dx, 1, width - 2); const py = clamp((height >> 1) + dy, 1, height - 2);
      cur[py * width + px] = 0; fallback.push({ x: px, y: py });
    }
    regions.push(fallback);
  }
  regions.sort((a, b) => b.length - a.length);
  if (ensureConnected && regions.length > 1) {
    const main = regions[0]!;
    for (let i = 1; i < regions.length; i++) {
      const src = regions[i]![0]!; let best = main[0]!; let bestD = Infinity;
      for (const m of main) { const d = manhattan(m.x, m.y, src.x, src.y); if (d < bestD) { bestD = d; best = m; } }
      carveCorridor(cur, width, height, src, best, 1, rng.chance(0.5));
    }
  }
  const spawn = bfsComponent(cur, width, height, regions[0]![0]!, isFloorTile).farthest;
  const goal = bfsComponent(cur, width, height, spawn, isFloorTile).farthest;
  let walkableCount = 0; for (let i = 0; i < cur.length; i++) if (cur[i] === 0) walkableCount++;
  return { ...createGridMap(width, height, cur, isFloorTile, 1), spawn, goal, regionCount: ensureConnected ? 1 : regions.length, walkableCount };
}

/** Generate a deterministic fBm island or archipelago map (`IslandBiome` `0..5`) with coastal spawn and highest peak. */
export function generateIslandMap(rng: RngInterface, opts?: IslandMapOptions): IslandMapResult {
  const width = intOpt(opts?.width, 64, 8); const height = intOpt(opts?.height, 48, 8);
  const scale = numOpt(opts?.scale, 0.08, 0.01, 2); const octaves = intOpt(opts?.octaves, 4, 1, 6);
  const seaLevel = numOpt(opts?.seaLevel, 0.36, 0.1, 0.75); const islandCount = intOpt(opts?.archipelagoIslands, 1, 1, 8);
  const ox = rng.range(-1000, 1000); const oy = rng.range(-1000, 1000); const mx = rng.range(-1000, 1000); const my = rng.range(-1000, 1000);
  const centers = islandCount === 1 ? [{ u: 0.5, v: 0.5, r: 0.48 }] : Array.from({ length: islandCount }, () => ({
    u: rng.range(0.22, 0.78), v: rng.range(0.22, 0.78), r: clamp(0.42 / Math.sqrt(islandCount), 0.18, 0.38) * rng.range(0.85, 1.15),
  }));
  const fbm = (x: number, y: number): number => {
    let sum = 0; let amp = 0.5; let norm = 0; let freq = 1;
    for (let o = 0; o < octaves; o++) { sum += rng.noise2D(x * freq, y * freq) * amp; norm += amp; amp *= 0.5; freq *= 2; }
    return clamp01(0.5 + 0.5 * (sum / norm));
  };

  const tiles = new Uint8Array(width * height); const elevation = new Float32Array(width * height); const moisture = new Float32Array(width * height);
  let peak: GridPoint = { x: width >> 1, y: height >> 1 }; let peakElev = -1; let landCount = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const u = (x + 0.5) / width; const v = (y + 0.5) / height;
    let mask = 0;
    for (const c of centers) mask = Math.max(mask, clamp01(1 - Math.pow(Math.hypot(u - c.u, v - c.v) / c.r, 1.75)));
    const elev = clamp01((fbm(x * scale + ox, y * scale + oy) * 0.55 + mask * 0.65 - 0.12) * clamp01(Math.min(u, 1 - u, v, 1 - v) / 0.14));
    const moist = fbm(x * scale * 1.15 + mx, y * scale * 1.15 + my);
    const idx = y * width + x;
    elevation[idx] = elev; moisture[idx] = moist;
    const biome: IslandBiomeId =
      elev < seaLevel * 0.62 ? IslandBiome.DeepWater : elev < seaLevel ? IslandBiome.ShallowWater
      : elev < seaLevel + 0.08 ? IslandBiome.Sand : elev >= Math.max(0.74, seaLevel + 0.36) ? IslandBiome.Highland
      : moist >= 0.52 ? IslandBiome.Forest : IslandBiome.Grass;
    tiles[idx] = biome;
    if (biome >= IslandBiome.Sand) landCount++;
    if (elev > peakElev) { peakElev = elev; peak = { x, y }; }
  }
  if (landCount === 0) { const p = peak.y * width + peak.x; tiles[p] = IslandBiome.Sand; elevation[p] = Math.max(elevation[p]!, seaLevel + 0.02); landCount = 1; }

  let spawn = peak; let bestTier = 3; let bestElev = Infinity;
  for (const pt of bfsComponent(tiles, width, height, peak, isLandTile).cells) {
    const idx = pt.y * width + pt.x;
    const bordersWater = DIRS4.some(([dx, dy]) => pt.x + dx < 0 || pt.y + dy < 0 || pt.x + dx >= width || pt.y + dy >= height || tiles[(pt.y + dy) * width + pt.x + dx]! < IslandBiome.Sand);
    const tier = bordersWater ? (tiles[idx] === IslandBiome.Sand ? 0 : 1) : 2;
    if (tier < bestTier || (tier === bestTier && elevation[idx]! < bestElev)) { bestTier = tier; bestElev = elevation[idx]!; spawn = pt; }
  }
  return { ...createGridMap(width, height, tiles, isLandTile, IslandBiome.DeepWater), elevation, moisture, spawn, peak, landCount };
}
