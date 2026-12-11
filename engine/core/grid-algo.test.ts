import assert from 'node:assert/strict';
import test from 'node:test';

import {
  computeShadowcastFov2D,
  dijkstraMap2D,
  floodFill2D,
  lineOfSightBresenham2D,
  type GridCell,
} from './grid-algo.ts';
import { findPathGrid, type GridPoint } from './pathfinding.ts';
import { createRng } from './rng.ts';
import { generateBspDungeon } from './worldgen.ts';

function parseAsciiGrid(rows: readonly string[]): {
  width: number;
  height: number;
  isWall: (x: number, y: number) => boolean;
} {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  return {
    width,
    height,
    isWall: (x, y) => x < 0 || y < 0 || x >= width || y >= height || rows[y]![x] === '#',
  };
}

test('floodFill2D respects 4-way vs 8-way connectivity, determinism, and GridPoint interop', () => {
  const g = parseAsciiGrid([
    '..#..',
    '.#...',
    '#...#',
    '...#.',
  ]);
  const start: GridPoint = { x: 0, y: 0 };
  const fourWay: GridCell[] = floodFill2D(start, { width: g.width, height: g.height, isBlocked: g.isWall });
  const fourWayAgain = floodFill2D(start, { width: g.width, height: g.height, isBlocked: g.isWall });
  assert.deepEqual(fourWay, fourWayAgain);
  assert.deepEqual(fourWay, [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ]);

  // 8-way crosses diagonal gap between (1,0) and (2,1) and between (2,2)/(3,2) and (4,3)
  const eightWay = floodFill2D(start, {
    width: g.width,
    height: g.height,
    isBlocked: g.isWall,
    diagonal: true,
  });
  assert.equal(eightWay.length, 15);
  assert.ok(eightWay.some((c) => c.x === 4 && c.y === 3));
  assert.ok(eightWay.every((c) => !g.isWall(c.x, c.y)));

  // GridCell is assignable back to GridPoint
  const asPoint: GridPoint = eightWay[0]!;
  assert.deepEqual(asPoint, { x: 0, y: 0 });
});

test('floodFill2D enforces maxCells, maxDistance, and invalid input guards', () => {
  const open = { width: 9, height: 9, isBlocked: () => false };
  const byDist = floodFill2D({ x: 4, y: 4 }, { ...open, maxDistance: 2 });
  assert.equal(byDist.length, 13); // Manhattan diamond of radius 2: 1 + 4 + 8
  for (const c of byDist) {
    assert.ok(Math.abs(c.x - 4) + Math.abs(c.y - 4) <= 2);
  }

  const distZero = floodFill2D({ x: 4, y: 4 }, { ...open, maxDistance: 0 });
  assert.deepEqual(distZero, [{ x: 4, y: 4 }]);

  const capped = floodFill2D({ x: 4, y: 4 }, { ...open, maxCells: 5 });
  assert.equal(capped.length, 5);
  assert.deepEqual(capped[0], { x: 4, y: 4 });

  assert.deepEqual(floodFill2D({ x: -1, y: 0 }, open), []);
  assert.deepEqual(floodFill2D({ x: 1.5, y: 2 }, open), []);
  assert.deepEqual(floodFill2D({ x: Number.NaN, y: 0 }, open), []);
  assert.deepEqual(floodFill2D({ x: 0, y: 0 }, { width: 0, height: 5, isBlocked: () => false }), []);
  assert.deepEqual(floodFill2D({ x: 2, y: 2 }, { width: 5, height: 5, isBlocked: () => true }), []);
  assert.deepEqual(floodFill2D({ x: 2, y: 2 }, { ...open, maxCells: 0 }), []);
  assert.deepEqual(floodFill2D({ x: 2, y: 2 }, { ...open, maxDistance: -1 }), []);
});

test('lineOfSightBresenham2D traces all 8 octants deterministically and stops at opaque cells', () => {
  const open = { width: 15, height: 15, isOpaque: () => false };
  const origin: GridPoint = { x: 7, y: 7 };
  const targets: readonly GridPoint[] = [
    { x: 12, y: 7 },  // +x
    { x: 2, y: 7 },   // -x
    { x: 7, y: 12 },  // +y
    { x: 7, y: 2 },   // -y
    { x: 12, y: 10 }, // octant 0 shallow
    { x: 10, y: 12 }, // octant 1 steep
    { x: 3, y: 11 },  // NW/SW
    { x: 2, y: 5 },
    { x: 4, y: 2 },
    { x: 11, y: 3 },
  ];
  for (const t of targets) {
    const res = lineOfSightBresenham2D(origin, t, open);
    assert.equal(res.clear, true);
    assert.equal(res.blockedAt, null);
    assert.deepEqual(res.cells[0], origin);
    assert.deepEqual(res.cells[res.cells.length - 1], t);
    // Every consecutive step is 8-adjacent
    for (let i = 1; i < res.cells.length; i++) {
      const prev = res.cells[i - 1]!;
      const cur = res.cells[i]!;
      assert.ok(Math.abs(cur.x - prev.x) <= 1 && Math.abs(cur.y - prev.y) <= 1);
      assert.ok(cur.x !== prev.x || cur.y !== prev.y);
    }
    assert.deepEqual(res, lineOfSightBresenham2D(origin, t, open));
  }

  // Intermediate blocker
  const wallAt = (x: number, y: number): boolean => x === 4 && y === 2;
  const blocked = lineOfSightBresenham2D({ x: 1, y: 2 }, { x: 7, y: 2 }, { width: 10, height: 5, isOpaque: wallAt });
  assert.equal(blocked.clear, false);
  assert.deepEqual(blocked.blockedAt, { x: 4, y: 2 });
  assert.deepEqual(blocked.cells, [
    { x: 1, y: 2 },
    { x: 2, y: 2 },
    { x: 3, y: 2 },
    { x: 4, y: 2 },
  ]);
});

test('lineOfSightBresenham2D handles opaqueTargetVisible, includeOrigin/Target, self-LOS, and OOB', () => {
  const targetWall = (x: number, y: number): boolean => x === 5 && y === 2;
  const seeWall = lineOfSightBresenham2D(
    { x: 2, y: 2 },
    { x: 5, y: 2 },
    { width: 8, height: 5, isOpaque: targetWall },
  );
  assert.equal(seeWall.clear, true);
  assert.equal(seeWall.blockedAt, null);
  assert.equal(seeWall.cells.length, 4);

  const blockWall = lineOfSightBresenham2D(
    { x: 2, y: 2 },
    { x: 5, y: 2 },
    { width: 8, height: 5, isOpaque: targetWall, opaqueTargetVisible: false },
  );
  assert.equal(blockWall.clear, false);
  assert.deepEqual(blockWall.blockedAt, { x: 5, y: 2 });

  const interiorOnly = lineOfSightBresenham2D(
    { x: 2, y: 2 },
    { x: 5, y: 2 },
    { width: 8, height: 5, isOpaque: () => false, includeOrigin: false, includeTarget: false },
  );
  assert.equal(interiorOnly.clear, true);
  assert.deepEqual(interiorOnly.cells, [{ x: 3, y: 2 }, { x: 4, y: 2 }]);

  const self = lineOfSightBresenham2D({ x: 3, y: 3 }, { x: 3, y: 3 }, { width: 8, height: 8, isOpaque: () => true });
  assert.equal(self.clear, true);
  assert.deepEqual(self.cells, [{ x: 3, y: 3 }]);

  const oob = lineOfSightBresenham2D({ x: 0, y: 0 }, { x: 9, y: 0 }, { width: 8, height: 8, isOpaque: () => false });
  assert.equal(oob.clear, false);
  assert.deepEqual(oob.cells, []);
  assert.equal(oob.blockedAt, null);
});

test('computeShadowcastFov2D computes exact circular open FOV with zero duplicates and row-major order', () => {
  const fov = computeShadowcastFov2D(
    { x: 6, y: 6 },
    { width: 13, height: 13, radius: 4, isOpaque: () => false },
  );
  let expectedCount = 0;
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 13; x++) {
      const insideCircle = (x - 6) * (x - 6) + (y - 6) * (y - 6) <= 16;
      assert.equal(fov.isVisible(x, y), insideCircle, `cell (${x},${y}) mismatch`);
      assert.equal(fov.visible[y * 13 + x], insideCircle ? 1 : 0);
      if (insideCircle) expectedCount++;
    }
  }
  assert.equal(fov.cells.length, expectedCount);
  // Strict row-major ordering (also guarantees zero duplicates)
  for (let i = 1; i < fov.cells.length; i++) {
    const prev = fov.cells[i - 1]!;
    const cur = fov.cells[i]!;
    assert.ok(prev.y < cur.y || (prev.y === cur.y && prev.x < cur.x));
  }
});

test('computeShadowcastFov2D casts clean shadows behind pillars, partitions, and down 1-tile corridors', () => {
  // Partition wall across y=4 with zero gap -> nothing at y>4 should be visible
  const partitioned = parseAsciiGrid([
    '.........',
    '.........',
    '.........',
    '.........',
    '#########',
    '.........',
    '.........',
    '.........',
    '.........',
  ]);
  const fovPart = computeShadowcastFov2D(
    { x: 4, y: 2 },
    { width: partitioned.width, height: partitioned.height, radius: 6, isOpaque: partitioned.isWall },
  );
  assert.equal(fovPart.isVisible(4, 4), true);
  for (let y = 5; y < 9; y++) {
    for (let x = 0; x < 9; x++) {
      assert.equal(fovPart.isVisible(x, y), false, `light leaked past solid wall to (${x},${y})`);
    }
  }

  // Same partition with includeWalls: false hides the wall row too
  const fovNoWalls = computeShadowcastFov2D(
    { x: 4, y: 2 },
    { width: partitioned.width, height: partitioned.height, radius: 6, isOpaque: partitioned.isWall, includeWalls: false },
  );
  for (let x = 0; x < 9; x++) {
    assert.equal(fovNoWalls.isVisible(x, 4), false);
  }
  assert.equal(fovNoWalls.isVisible(4, 3), true);

  // Single pillar casts shadow directly behind it in cardinal & diagonal directions
  const pillar = (x: number, y: number): boolean =>
    (x === 5 && y === 3) || (x === 7 && y === 7);
  const fovPillar = computeShadowcastFov2D({ x: 5, y: 5 }, { width: 11, height: 11, radius: 5, isOpaque: pillar });
  assert.equal(fovPillar.isVisible(5, 3), true);  // pillar itself visible
  assert.equal(fovPillar.isVisible(5, 2), false); // directly behind north pillar
  assert.equal(fovPillar.isVisible(5, 1), false);
  assert.equal(fovPillar.isVisible(7, 7), true);  // diagonal pillar visible
  assert.equal(fovPillar.isVisible(8, 8), false); // behind diagonal pillar

  // 1-tile vertical corridor sees straight down corridor & walls, zero leak outside
  const corridor = parseAsciiGrid([
    '..#.#..',
    '..#.#..',
    '..#.#..',
    '..#.#..',
    '..#.#..',
    '..#.#..',
  ]);
  const fovCorr = computeShadowcastFov2D(
    { x: 3, y: 0 },
    { width: corridor.width, height: corridor.height, radius: 5, isOpaque: corridor.isWall },
  );
  for (let y = 0; y <= 5; y++) {
    assert.equal(fovCorr.isVisible(3, y), true);
    assert.equal(fovCorr.isVisible(0, y), false);
    assert.equal(fovCorr.isVisible(1, y), false);
    assert.equal(fovCorr.isVisible(5, y), false);
    assert.equal(fovCorr.isVisible(6, y), false);
  }
  assert.equal(fovCorr.isVisible(2, 2), true);
  assert.equal(fovCorr.isVisible(4, 2), true);

  // Edge cases: radius=0, negative radius, OOB origin, invalid dims
  const r0 = computeShadowcastFov2D({ x: 2, y: 2 }, { width: 5, height: 5, radius: 0, isOpaque: () => false });
  assert.deepEqual(r0.cells, [{ x: 2, y: 2 }]);
  const neg = computeShadowcastFov2D({ x: 2, y: 2 }, { width: 5, height: 5, radius: -2, isOpaque: () => false });
  assert.deepEqual(neg.cells, []);
  const oob = computeShadowcastFov2D({ x: 9, y: 2 }, { width: 5, height: 5, radius: 3, isOpaque: () => false });
  assert.deepEqual(oob.cells, []);
  const bad = computeShadowcastFov2D({ x: 0, y: 0 }, { width: -1, height: 5, radius: 3, isOpaque: () => false });
  assert.equal(bad.visible.length, 0);
  assert.equal(bad.isVisible(0, 0), false);
});

test('dijkstraMap2D computes exact 4-way/8-way distances, multi-goal Voronoi, and weighted flow fields', () => {
  // Unweighted 4-way single goal
  const d4 = dijkstraMap2D([{ x: 2, y: 2 }], { width: 5, height: 5, isBlocked: () => false });
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      assert.equal(d4.get(x, y), Math.abs(x - 2) + Math.abs(y - 2));
    }
  }
  assert.equal(d4.downhill(2, 2), null);
  assert.equal(d4.get(-1, 0), Infinity);
  assert.equal(d4.downhill(-1, 0), null);

  // 8-way with diagonal corner-cutting blocked by checkerboard walls
  const corner = parseAsciiGrid([
    '.#.',
    '#..',
    '...',
  ]);
  const d8 = dijkstraMap2D([{ x: 0, y: 0 }], {
    width: corner.width,
    height: corner.height,
    isBlocked: corner.isWall,
    diagonal: true,
  });
  // (0,0) is sealed off by (1,0) and (0,1), so (1,1) MUST NOT be reachable via corner cut
  assert.equal(d8.get(0, 0), 0);
  assert.equal(d8.get(1, 1), Infinity);
  assert.equal(d8.downhill(1, 1), null);

  // Multi-goal Voronoi + downhill determinism
  const multi = dijkstraMap2D([{ x: 0, y: 0 }, { x: 6, y: 0 }], { width: 7, height: 3, isBlocked: () => false });
  assert.equal(multi.get(0, 0), 0);
  assert.equal(multi.get(6, 0), 0);
  assert.equal(multi.get(2, 0), 2);
  assert.equal(multi.get(3, 0), 3);
  assert.equal(multi.get(4, 0), 2);
  assert.deepEqual(multi.downhill(4, 0), { x: 5, y: 0 });
  assert.deepEqual(multi.downhill(2, 0), { x: 1, y: 0 });
  // Deterministic tie-breaking at equidistant cell (3,0): +x checked before -x in DIRS_4
  assert.deepEqual(multi.downhill(3, 0), { x: 4, y: 0 });

  // Weighted swamp: direct middle row costs 10 per tile; top & bottom detours cost 1 per tile
  const cost = (x: number, y: number): number => (y === 1 && x >= 1 && x <= 3 ? 10 : 1);
  const weighted = dijkstraMap2D([{ x: 0, y: 1 }], { width: 5, height: 3, isBlocked: () => false, cost });
  assert.equal(weighted.get(4, 1), 6);
  // Symmetric top/bottom detours both cost 5; DIRS_4 breaks ties deterministically (+y before -y -> (4,2))
  assert.deepEqual(weighted.downhill(4, 1), { x: 4, y: 2 });

  // Asymmetric cost: when bottom row is also costly, downhill routes cleanly around the top row
  const topOnlyCost = (x: number, y: number): number => (y >= 1 && x >= 1 && x <= 3 ? 10 : 1);
  const topDetour = dijkstraMap2D([{ x: 0, y: 1 }], { width: 5, height: 3, isBlocked: () => false, cost: topOnlyCost });
  assert.deepEqual(topDetour.downhill(4, 1), { x: 4, y: 0 });

  // Follow downhill all the way to goal (0,1)
  let cur: GridCell = { x: 4, y: 1 };
  let steps = 0;
  while (weighted.get(cur.x, cur.y) > 0) {
    const next = weighted.downhill(cur.x, cur.y);
    assert.ok(next !== null);
    assert.ok(weighted.get(next.x, next.y) < weighted.get(cur.x, cur.y));
    cur = next;
    steps++;
    assert.ok(steps < 20);
  }
  assert.deepEqual(cur, { x: 0, y: 1 });
});

test('dijkstraMap2D handles maxDistance, empty/blocked goals, Infinity cost, and BSP dungeon integration', () => {
  const capped = dijkstraMap2D([{ x: 0, y: 0 }, { x: 0, y: 0 }], {
    width: 6,
    height: 1,
    isBlocked: () => false,
    maxDistance: 3,
  });
  assert.equal(capped.get(3, 0), 3);
  assert.equal(capped.get(4, 0), Infinity);

  const infCost = dijkstraMap2D([{ x: 0, y: 0 }], {
    width: 5,
    height: 1,
    isBlocked: () => false,
    cost: (x) => (x === 2 ? Infinity : 1),
  });
  assert.equal(infCost.get(1, 0), 1);
  assert.equal(infCost.get(2, 0), Infinity);
  assert.equal(infCost.get(3, 0), Infinity);

  const noGoals = dijkstraMap2D([], { width: 4, height: 4, isBlocked: () => false });
  assert.equal(noGoals.get(0, 0), Infinity);
  const badDims = dijkstraMap2D([{ x: 0, y: 0 }], { width: 0, height: 4, isBlocked: () => false });
  assert.equal(badDims.distances.length, 0);
  assert.equal(badDims.downhill(0, 0), null);

  // Integration with generateBspDungeon + findPathGrid
  const dungeon = generateBspDungeon(createRng(4242), { width: 32, height: 24 });
  const isBlocked = (x: number, y: number): boolean => !dungeon.isWalkable(x, y);
  const goal: GridPoint = { x: dungeon.bossRoom.cx, y: dungeon.bossRoom.cy };

  const dmap = dijkstraMap2D([goal], { width: dungeon.width, height: dungeon.height, isBlocked });
  const astar = findPathGrid(dungeon.spawn, goal, dungeon);
  assert.ok(astar !== null);
  assert.equal(dmap.get(dungeon.spawn.x, dungeon.spawn.y), astar.length - 1);

  const filled = floodFill2D(dungeon.spawn, { width: dungeon.width, height: dungeon.height, isBlocked });
  assert.ok(filled.some((c) => c.x === goal.x && c.y === goal.y));

  const fov = computeShadowcastFov2D(dungeon.spawn, {
    width: dungeon.width,
    height: dungeon.height,
    radius: 6,
    isOpaque: isBlocked,
  });
  assert.equal(fov.isVisible(dungeon.spawn.x, dungeon.spawn.y), true);
  assert.ok(fov.cells.length >= 4);
});
