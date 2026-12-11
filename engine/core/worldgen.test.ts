import assert from 'node:assert/strict';
import test from 'node:test';

import { findPathGrid } from './pathfinding.ts';
import { createRng } from './rng.ts';
import {
  IslandBiome,
  generateBspDungeon,
  generateCellularCave,
  generateIslandMap,
  type BspDungeonResult,
  type GridMap2D,
  type RoomRect,
} from './worldgen.ts';
import { Tilemap2D } from '../physics/tilemap2d.ts';

function assertSolidBorder(map: GridMap2D): void {
  for (let x = 0; x < map.width; x++) {
    assert.equal(map.get(x, 0), 1, `top border (${x}, 0) must be wall`);
    assert.equal(map.get(x, map.height - 1), 1, `bottom border (${x}, ${map.height - 1}) must be wall`);
  }
  for (let y = 0; y < map.height; y++) {
    assert.equal(map.get(0, y), 1, `left border (0, ${y}) must be wall`);
    assert.equal(map.get(map.width - 1, y), 1, `right border (${map.width - 1}, ${y}) must be wall`);
  }
}

function assertBoundsHelpers(map: GridMap2D, expectedOobTile: number): void {
  assert.equal(map.inBounds(0, 0), true);
  assert.equal(map.inBounds(map.width - 1, map.height - 1), true);
  assert.equal(map.inBounds(-1, 0), false);
  assert.equal(map.inBounds(0, -1), false);
  assert.equal(map.inBounds(map.width, 0), false);
  assert.equal(map.inBounds(0, map.height), false);
  assert.equal(map.get(-5, -5), expectedOobTile);
  assert.equal(map.get(map.width + 2, map.height + 2), expectedOobTile);
  assert.equal(map.isWalkable(-1, 0), false);
  assert.equal(map.isWalkable(map.width, map.height), false);
}

test('generateBspDungeon is deterministic and differs across seeds', () => {
  const a: BspDungeonResult = generateBspDungeon(createRng(4242), { width: 48, height: 36 });
  const b: BspDungeonResult = generateBspDungeon(createRng(4242), { width: 48, height: 36 });
  const c: BspDungeonResult = generateBspDungeon(createRng(9001), { width: 48, height: 36 });

  assert.deepEqual(Array.from(a.tiles), Array.from(b.tiles));
  assert.deepEqual(a.rooms, b.rooms);
  assert.deepEqual(a.spawn, b.spawn);
  assert.deepEqual(a.bossRoom, b.bossRoom);
  assert.deepEqual(a.treasureRooms, b.treasureRooms);
  assert.notDeepEqual(Array.from(a.tiles), Array.from(c.tiles));
  assertBoundsHelpers(a, 1);
});

test('generateBspDungeon guarantees valid rooms, solid border, boss/treasure distance, and full connectivity', () => {
  for (let seed = 1; seed <= 16; seed++) {
    const d = generateBspDungeon(createRng(seed * 7919), {
      width: 52,
      height: 38,
      corridorWidth: (seed % 3) + 1,
      extraLoopChance: seed % 2 === 0 ? 0.25 : 0,
    });
    assertSolidBorder(d);
    assert.ok(d.rooms.length >= 2, `seed ${seed} should carve multiple rooms`);
    assert.equal(d.isWalkable(d.spawn.x, d.spawn.y), true);

    const distToSpawn = (r: RoomRect): number => Math.abs(r.cx - d.spawn.x) + Math.abs(r.cy - d.spawn.y);
    const maxDist = Math.max(...d.rooms.map(distToSpawn));
    assert.equal(distToSpawn(d.bossRoom), maxDist, 'bossRoom must be furthest from spawn');

    const spawnRoom = d.rooms[0]!;
    for (const tr of d.treasureRooms) {
      assert.notDeepEqual(tr, spawnRoom);
      assert.notDeepEqual(tr, d.bossRoom);
    }

    for (const room of d.rooms) {
      assert.ok(room.x >= 1 && room.y >= 1);
      assert.ok(room.x + room.w <= d.width - 1 && room.y + room.h <= d.height - 1);
      assert.ok(room.cx >= room.x && room.cx < room.x + room.w);
      assert.ok(room.cy >= room.y && room.cy < room.y + room.h);
      for (let y = room.y; y < room.y + room.h; y++) {
        for (let x = room.x; x < room.x + room.w; x++) {
          assert.equal(d.get(x, y), 0);
          assert.equal(d.isWalkable(x, y), true);
        }
      }
      const path = findPathGrid(d.spawn, { x: room.cx, y: room.cy }, d);
      assert.ok(path !== null && path.length >= 1, `room (${room.cx},${room.cy}) must be reachable on seed ${seed}`);
    }
  }
});

test('generateBspDungeon handles minimum dimensions, NaN opts, and plugs directly into Tilemap2D', () => {
  const tiny = generateBspDungeon(createRng(7), { width: 4, height: Number.NaN, minRoomSize: 1, minLeafSize: 2 });
  assert.equal(tiny.width, 12);
  assert.equal(tiny.height, 36);
  assertSolidBorder(tiny);
  assert.ok(tiny.rooms.length >= 1);
  assert.equal(tiny.isWalkable(tiny.spawn.x, tiny.spawn.y), true);

  const tm = new Tilemap2D({ width: tiny.width, height: tiny.height, tileSize: 32, tiles: tiny.tiles });
  for (let y = 0; y < tiny.height; y++) {
    for (let x = 0; x < tiny.width; x++) {
      assert.equal(tm.isSolidCell(x, y), !tiny.isWalkable(x, y));
    }
  }
});

test('generateCellularCave is deterministic, border-walled, and fully connected when ensureConnected=true', () => {
  const a = generateCellularCave(createRng(1337), { width: 48, height: 36 });
  const b = generateCellularCave(createRng(1337), { width: 48, height: 36 });
  const c = generateCellularCave(createRng(7331), { width: 48, height: 36 });

  assert.deepEqual(Array.from(a.tiles), Array.from(b.tiles));
  assert.deepEqual(a.spawn, b.spawn);
  assert.deepEqual(a.goal, b.goal);
  assert.notDeepEqual(Array.from(a.tiles), Array.from(c.tiles));
  assertBoundsHelpers(a, 1);

  for (let seed = 1; seed <= 12; seed++) {
    const cave = generateCellularCave(createRng(seed * 3571), { width: 40, height: 30, ensureConnected: true });
    assertSolidBorder(cave);
    assert.equal(cave.regionCount, 1);
    assert.ok(cave.walkableCount > 0);
    assert.equal(cave.isWalkable(cave.spawn.x, cave.spawn.y), true);
    assert.equal(cave.isWalkable(cave.goal.x, cave.goal.y), true);

    const path = findPathGrid(cave.spawn, cave.goal, cave);
    assert.ok(path !== null && path.length >= 2, `cave spawn->goal must be pathfindable on seed ${seed}`);

    // Verify zero unreachable pockets: BFS from spawn visits every single floor tile
    let countedFloor = 0;
    for (let i = 0; i < cave.tiles.length; i++) if (cave.tiles[i] === 0) countedFloor++;
    assert.equal(countedFloor, cave.walkableCount);

    const visited = new Uint8Array(cave.width * cave.height);
    const q: number[] = [cave.spawn.y * cave.width + cave.spawn.x];
    visited[q[0]!] = 1;
    let reached = 0;
    for (let h = 0; h < q.length; h++) {
      const idx = q[h]!;
      reached++;
      const cx = idx % cave.width;
      const cy = Math.floor(idx / cave.width);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = cx + dx;
        const ny = cy + dy;
        const nIdx = ny * cave.width + nx;
        if (cave.isWalkable(nx, ny) && !visited[nIdx]) {
          visited[nIdx] = 1;
          q.push(nIdx);
        }
      }
    }
    assert.equal(reached, cave.walkableCount, `all floor cells must belong to one connected cavern on seed ${seed}`);
  }
});

test('generateCellularCave handles extreme dense fill fallback and ensureConnected=false', () => {
  const dense = generateCellularCave(createRng(99), {
    width: 14,
    height: 14,
    fillProbability: 0.85,
    steps: 12,
    birthLimit: 1,
    deathLimit: 1,
  });
  assertSolidBorder(dense);
  assert.ok(dense.walkableCount >= 1);
  assert.equal(dense.isWalkable(dense.spawn.x, dense.spawn.y), true);
  assert.equal(dense.isWalkable(dense.goal.x, dense.goal.y), true);
  assert.ok(findPathGrid(dense.spawn, dense.goal, dense) !== null);

  const raw = generateCellularCave(createRng(5150), {
    width: 44,
    height: 32,
    fillProbability: 0.52,
    steps: 4,
    ensureConnected: false,
  });
  assertSolidBorder(raw);
  assert.ok(raw.regionCount >= 1);
  assert.ok(findPathGrid(raw.spawn, raw.goal, raw) !== null);

  const tm = new Tilemap2D({ width: raw.width, height: raw.height, tileSize: 16, tiles: raw.tiles });
  assert.equal(tm.isSolidCell(raw.spawn.x, raw.spawn.y), false);
  assert.equal(tm.isSolidCell(0, 0), true);
});

test('generateIslandMap is deterministic, classifies valid biomes, and connects coastal spawn to peak', () => {
  const a = generateIslandMap(createRng(2026), { width: 64, height: 48 });
  const b = generateIslandMap(createRng(2026), { width: 64, height: 48 });
  const c = generateIslandMap(createRng(2027), { width: 64, height: 48 });

  assert.deepEqual(Array.from(a.tiles), Array.from(b.tiles));
  assert.deepEqual(Array.from(a.elevation), Array.from(b.elevation));
  assert.deepEqual(Array.from(a.moisture), Array.from(b.moisture));
  assert.deepEqual(a.spawn, b.spawn);
  assert.deepEqual(a.peak, b.peak);
  assert.notDeepEqual(Array.from(a.tiles), Array.from(c.tiles));
  assertBoundsHelpers(a, IslandBiome.DeepWater);

  for (let seed = 1; seed <= 12; seed++) {
    const island = generateIslandMap(createRng(seed * 1009), {
      width: 56,
      height: 44,
      archipelagoIslands: seed % 3 === 0 ? 4 : 1,
    });
    assert.ok(island.landCount > 0, `seed ${seed} must have land`);
    assert.equal(island.isWalkable(island.spawn.x, island.spawn.y), true);
    assert.equal(island.isWalkable(island.peak.x, island.peak.y), true);

    let countedLand = 0;
    let maxElev = -1;
    const seenBiomes = new Set<number>();
    for (let i = 0; i < island.tiles.length; i++) {
      const tile = island.tiles[i]!;
      const elev = island.elevation[i]!;
      const moist = island.moisture[i]!;
      assert.ok(tile >= IslandBiome.DeepWater && tile <= IslandBiome.Highland);
      assert.ok(Number.isFinite(elev) && elev >= 0 && elev <= 1);
      assert.ok(Number.isFinite(moist) && moist >= 0 && moist <= 1);
      seenBiomes.add(tile);
      if (tile >= IslandBiome.Sand) countedLand++;
      if (elev > maxElev) maxElev = elev;
    }
    assert.equal(countedLand, island.landCount);
    assert.equal(island.elevation[island.peak.y * island.width + island.peak.x], maxElev);
    assert.ok(seenBiomes.has(IslandBiome.DeepWater), 'island should be surrounded by ocean');
    assert.ok(seenBiomes.size >= 4, 'island should contain multiple distinct biomes');

    const bordersWater = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(
      ([dx, dy]) => !island.isWalkable(island.spawn.x + dx, island.spawn.y + dy),
    );
    assert.equal(bordersWater, true, `spawn on seed ${seed} should be coastal`);

    const path = findPathGrid(island.spawn, island.peak, island);
    assert.ok(path !== null && path.length >= 1, `coastal spawn must reach peak on seed ${seed}`);
  }
});

test('generateIslandMap handles extreme seaLevel, minimum size, and custom Tilemap2D solidity predicate', () => {
  const highSea = generateIslandMap(createRng(88), { width: 8, height: 8, seaLevel: 0.75, octaves: 2 });
  assert.equal(highSea.width, 8);
  assert.equal(highSea.height, 8);
  assert.ok(highSea.landCount >= 1);
  assert.equal(highSea.isWalkable(highSea.spawn.x, highSea.spawn.y), true);
  assert.equal(highSea.isWalkable(highSea.peak.x, highSea.peak.y), true);
  assert.ok(findPathGrid(highSea.spawn, highSea.peak, highSea) !== null);

  const tm = new Tilemap2D({
    width: highSea.width,
    height: highSea.height,
    tileSize: 32,
    tiles: highSea.tiles,
    isSolid: (tile) => tile < IslandBiome.Sand,
    isOneWay: () => false,
  });
  assert.equal(tm.isSolidCell(highSea.spawn.x, highSea.spawn.y), false);
  assert.equal(tm.isSolidCell(highSea.peak.x, highSea.peak.y), false);
});
