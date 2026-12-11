import assert from 'node:assert/strict';
import test from 'node:test';

import { createRng } from './rng.ts';
import {
  createFogOfWar2D,
  FogCellState,
  type FogOfWar2D,
  type FogOfWar2DSnapshot,
} from './spatial-fog.ts';
import { generateBspDungeon } from './worldgen.ts';

function parseAsciiMap(rows: readonly string[]): {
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

test('1. FogCellState values, constructor overloads, invalid dims, and bounds queries', () => {
  assert.equal(FogCellState.Unseen, 0);
  assert.equal(FogCellState.Explored, 1);
  assert.equal(FogCellState.Visible, 2);

  const fogA: FogOfWar2D = createFogOfWar2D(6, 4);
  const fogB: FogOfWar2D = createFogOfWar2D({ width: 6, height: 4 });
  assert.equal(fogA.width, 6);
  assert.equal(fogA.height, 4);
  assert.equal(fogA.totalCells, 24);
  assert.equal(fogB.totalCells, 24);
  assert.equal(fogA.exploredCount, 0);
  assert.equal(fogA.visibleCount, 0);
  assert.equal(fogA.exploredRatio(), 0);

  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 6; x += 1) {
      assert.equal(fogA.inBounds(x, y), true);
      assert.equal(fogA.get(x, y), FogCellState.Unseen);
      assert.equal(fogA.isVisible(x, y), false);
      assert.equal(fogA.isExplored(x, y), false);
    }
  }

  // Out-of-bounds and non-integer coordinates safely return Unseen / false
  for (const [bx, by] of [[-1, 0], [0, -1], [6, 0], [0, 4], [1.5, 2], [2, Number.NaN], [Number.POSITIVE_INFINITY, 0]] as const) {
    assert.equal(fogA.inBounds(bx, by), false);
    assert.equal(fogA.get(bx, by), FogCellState.Unseen);
    assert.equal(fogA.isVisible(bx, by), false);
    assert.equal(fogA.isExplored(bx, by), false);
  }

  // Invalid dimensions throw RangeError
  for (const [w, h] of [[0, 4], [4, 0], [-2, 4], [4, -1], [2.5, 4], [4, Number.NaN], [Number.POSITIVE_INFINITY, 2]] as const) {
    assert.throws(() => createFogOfWar2D(w, h), RangeError);
    assert.throws(() => createFogOfWar2D({ width: w, height: h }), RangeError);
  }
});

test('2. revealCircle Euclidean mask, clipping, clearVisible, re-exploration, and O(1) exploredRatio', () => {
  const fog = createFogOfWar2D(11, 11);

  // Radius 0 reveals single origin tile
  assert.equal(fog.revealCircle(5, 5, 0), 1);
  assert.equal(fog.get(5, 5), FogCellState.Visible);
  assert.equal(fog.isVisible(5, 5), true);
  assert.equal(fog.isExplored(5, 5), true);
  assert.equal(fog.visibleCount, 1);
  assert.equal(fog.exploredCount, 1);
  assert.equal(fog.exploredRatio(), 1 / 121);

  // Radius 2 centered at (5,5) has exact Euclidean circle count of 13
  const count = fog.revealCircle(5, 5, 2);
  assert.equal(count, 13);
  assert.equal(fog.visibleCount, 13);
  assert.equal(fog.exploredCount, 13);
  assert.equal(fog.exploredRatio(), 13 / 121);
  for (let y = 0; y < 11; y += 1) {
    for (let x = 0; x < 11; x += 1) {
      const inside = (x - 5) * (x - 5) + (y - 5) * (y - 5) <= 4;
      assert.equal(fog.isVisible(x, y), inside);
      assert.equal(fog.isExplored(x, y), inside);
      assert.equal(fog.get(x, y), inside ? FogCellState.Visible : FogCellState.Unseen);
    }
  }

  // Re-revealing identical circle does not double-count explored or visible
  assert.equal(fog.revealCircle(5, 5, 2), 13);
  assert.equal(fog.visibleCount, 13);
  assert.equal(fog.exploredCount, 13);

  // clearVisible downgrades Visible -> Explored without changing exploredCount
  fog.clearVisible();
  assert.equal(fog.visibleCount, 0);
  assert.equal(fog.exploredCount, 13);
  assert.equal(fog.exploredRatio(), 13 / 121);
  assert.equal(fog.get(5, 5), FogCellState.Explored);
  assert.equal(fog.isVisible(5, 5), false);
  assert.equal(fog.isExplored(5, 5), true);
  assert.equal(fog.get(0, 0), FogCellState.Unseen);

  // Idempotent second clearVisible
  fog.clearVisible();
  assert.equal(fog.visibleCount, 0);
  assert.equal(fog.exploredCount, 13);

  // Overlapping circle re-promotes Explored -> Visible without double-counting exploredCount
  fog.revealCircle(0, 0, 1); // clipped corner: (0,0), (1,0), (0,1) => 3 new cells
  assert.equal(fog.visibleCount, 3);
  assert.equal(fog.exploredCount, 16);
  assert.equal(fog.exploredRatio(), 16 / 121);

  // clearBefore option clears previous visible cells first
  fog.revealCircle(5, 5, 0, true);
  assert.equal(fog.isVisible(0, 0), false);
  assert.equal(fog.isExplored(0, 0), true);
  assert.equal(fog.isVisible(5, 5), true);
  assert.equal(fog.visibleCount, 1);
  assert.equal(fog.exploredCount, 16);

  // Invalid circle args are safe no-ops (or clear when clearBefore=true)
  assert.equal(fog.revealCircle(5, 5, -1), 0);
  assert.equal(fog.revealCircle(Number.NaN, 5, 2), 0);
  assert.equal(fog.revealCircle(5, 5, Number.POSITIVE_INFINITY), 0);
  assert.equal(fog.visibleCount, 1);
  assert.equal(fog.revealCircle(5, 5, -1, true), 0);
  assert.equal(fog.visibleCount, 0);
  assert.equal(fog.exploredCount, 16);
});

test('3. revealFov integrates with computeShadowcastFov2D, walls, multi-unit vision, and BSP dungeon', () => {
  const map = parseAsciiMap([
    '.........',
    '.........',
    '.........',
    '.........',
    '####.####',
    '.........',
    '.........',
    '.........',
    '.........',
  ]);
  const fog = createFogOfWar2D(map.width, map.height);

  // Unit 1 stands north of partition wall with doorway at (4,4)
  const fov1 = fog.revealFov({ x: 4, y: 2 }, { radius: 6, isOpaque: map.isWall });
  assert.equal(fov1.isVisible(4, 2), true);
  assert.equal(fog.isVisible(4, 2), true);
  assert.equal(fog.isVisible(4, 4), true); // doorway open
  assert.equal(fog.isVisible(4, 6), true); // sees straight through doorway
  assert.equal(fog.isVisible(3, 4), true); // wall face included by default
  assert.equal(fog.isVisible(1, 6), false); // blocked behind solid wall
  assert.equal(fog.isExplored(1, 6), false);
  assert.equal(fog.visibleCount, fov1.cells.length);
  assert.equal(fog.exploredCount, fov1.cells.length);

  // Second unit in same tick adds visibility without clearing Unit 1
  fog.revealFov({ x: 1, y: 7 }, { radius: 2, isOpaque: map.isWall });
  assert.equal(fog.isVisible(4, 2), true);
  assert.equal(fog.isVisible(1, 7), true);
  assert.equal(fog.isVisible(1, 6), true);

  // Next tick with clearBefore: true leaves previous cells Explored
  const prevExplored = fog.exploredCount;
  const fovNoWalls = fog.revealFov(
    { x: 4, y: 2 },
    { radius: 3, isOpaque: map.isWall, includeWalls: false, clearBefore: true },
  );
  assert.equal(fog.isVisible(1, 7), false);
  assert.equal(fog.isExplored(1, 7), true);
  assert.equal(fog.isVisible(3, 4), false); // wall excluded this tick
  assert.equal(fog.isExplored(3, 4), true); // still remembered from tick 1
  assert.equal(fog.visibleCount, fovNoWalls.cells.length);
  assert.equal(fog.exploredCount, prevExplored);

  // Full dungeon integration + determinism
  const dungeon = generateBspDungeon(createRng(1337), { width: 28, height: 20 });
  const isOpaque = (x: number, y: number): boolean => !dungeon.isWalkable(x, y);
  const dFogA = createFogOfWar2D(dungeon);
  const dFogB = createFogOfWar2D(dungeon.width, dungeon.height);
  for (const fogInst of [dFogA, dFogB]) {
    fogInst.revealFov(dungeon.spawn, { radius: 6, isOpaque });
    fogInst.clearVisible();
    fogInst.revealFov({ x: dungeon.bossRoom.cx, y: dungeon.bossRoom.cy }, { radius: 5, isOpaque });
  }
  assert.ok(dFogA.exploredRatio() > 0 && dFogA.exploredRatio() <= 1);
  assert.equal(dFogA.isExplored(dungeon.spawn.x, dungeon.spawn.y), true);
  assert.equal(dFogA.isVisible(dungeon.bossRoom.cx, dungeon.bossRoom.cy), true);
  assert.deepEqual(dFogA.snapshot(), dFogB.snapshot());
  assert.deepEqual(Array.from(dFogA.cells), Array.from(dFogB.cells));
});

test('4. compact 2-bit-per-cell base64url snapshot/restore covers all 27 cell triples & mod-3 sizes', () => {
  // Exhaustively pack all 27 triples of (0|1|2)^3 into a 9x9 (81 = 27*3) grid
  const fog = createFogOfWar2D(9, 9);
  const expectedStates: FogCellState[] = [];
  for (let a = 0; a <= 2; a += 1) {
    for (let b = 0; b <= 2; b += 1) {
      for (let c = 0; c <= 2; c += 1) {
        expectedStates.push(a as FogCellState, b as FogCellState, c as FogCellState);
      }
    }
  }
  assert.equal(expectedStates.length, 81);

  // Set states through API only: first reveal all Explored (1) or Visible (2), then clearVisible, then re-reveal Visible (2)
  for (let i = 0; i < 81; i += 1) {
    if (expectedStates[i] === FogCellState.Explored) fog.revealCircle(i % 9, Math.floor(i / 9), 0);
  }
  fog.clearVisible();
  for (let i = 0; i < 81; i += 1) {
    if (expectedStates[i] === FogCellState.Visible) fog.revealCircle(i % 9, Math.floor(i / 9), 0);
  }

  const snap = fog.snapshot();
  assert.equal(snap.v, 1);
  assert.equal(snap.width, 9);
  assert.equal(snap.height, 9);
  assert.equal(snap.data.length, 27); // exact 3 cells per base64url char
  assert.match(snap.data, /^[A-Za-z0-9_-]{27}$/);

  // Round-trip through JSON
  const jsonRoundTrip = JSON.parse(JSON.stringify(snap)) as FogOfWar2DSnapshot;
  const restored = createFogOfWar2D(9, 9);
  assert.equal(restored.restore(jsonRoundTrip), true);
  assert.equal(restored.exploredCount, 54);
  assert.equal(restored.visibleCount, 27);
  assert.equal(restored.exploredRatio(), 54 / 81);
  for (let i = 0; i < 81; i += 1) {
    assert.equal(restored.get(i % 9, Math.floor(i / 9)), expectedStates[i]);
  }

  // Verify sparse visibleIndices was rebuilt cleanly during restore()
  restored.clearVisible();
  assert.equal(restored.visibleCount, 0);
  assert.equal(restored.exploredCount, 54);
  for (let i = 0; i < 81; i += 1) {
    const exp = expectedStates[i] === FogCellState.Unseen ? FogCellState.Unseen : FogCellState.Explored;
    assert.equal(restored.get(i % 9, Math.floor(i / 9)), exp);
  }

  // Verify mod-3 remainder sizes: total%3 === 1 (1x1, 2x2) and total%3 === 2 (4x2)
  for (const [w, h] of [[1, 1], [2, 2], [4, 2]] as const) {
    const g = createFogOfWar2D(w, h);
    g.revealCircle(0, 0, 0);
    g.clearVisible();
    g.revealCircle(w - 1, h - 1, 0);
    const s = g.snapshot();
    assert.equal(s.data.length, Math.ceil((w * h) / 3));
    const g2 = createFogOfWar2D(w, h);
    assert.equal(g2.restore(s), true);
    assert.deepEqual(Array.from(g2.cells), Array.from(g.cells));
    assert.equal(g2.exploredCount, g.exploredCount);
    assert.equal(g2.visibleCount, g.visibleCount);
  }
});

test('5. snapshot validation rejects corrupted payloads atomically & reset clears all state', () => {
  const fog = createFogOfWar2D(2, 2); // total=4 => expectedLen=2, last char has 2 padding cell slots
  fog.revealCircle(0, 0, 0);
  fog.clearVisible();
  fog.revealCircle(1, 1, 0);
  const validSnap = fog.snapshot();
  const savedCells = Array.from(fog.cells);

  const badPayloads: readonly unknown[] = [
    null,
    undefined,
    'not-an-object',
    { ...validSnap, v: 2 },
    { ...validSnap, width: 3 },
    { ...validSnap, height: 3 },
    { ...validSnap, data: 12345 },
    { ...validSnap, data: 'A' },        // too short
    { ...validSnap, data: 'AAA' },      // too long
    { ...validSnap, data: 'A+' },       // standard base64 '+' invalid in base64url
    { ...validSnap, data: 'A/' },       // '/' invalid in base64url
    { ...validSnap, data: 'A=' },       // '=' padding invalid
    { ...validSnap, data: 'A\u0100' },  // non-ASCII char
    { ...validSnap, data: 'DA' },       // char 'D' (3) => c0 === 3 (illegal FogCellState)
    { ...validSnap, data: 'MA' },       // char 'M' (12) => c1 === 3 (illegal FogCellState)
    { ...validSnap, data: 'wA' },       // char 'w' (48) => c2 === 3 (illegal FogCellState)
    { ...validSnap, data: 'AE' },       // 2nd char 'E' (4) => c1 === 1 in unused padding slot
    { ...validSnap, data: 'AQ' },       // 2nd char 'Q' (16) => c2 === 1 in unused padding slot
    { ...validSnap, data: 'A_' },       // '_' (63) => illegal state & padding
  ];

  for (const bad of badPayloads) {
    assert.equal(fog.restore(bad as FogOfWar2DSnapshot), false, `expected reject for ${JSON.stringify(bad)}`);
    // Atomic guarantee: state completely untouched on every failed restore
    assert.deepEqual(Array.from(fog.cells), savedCells);
    assert.equal(fog.exploredCount, 2);
    assert.equal(fog.visibleCount, 1);
    assert.equal(fog.exploredRatio(), 0.5);
  }

  // reset() zeroes cells, counters, and ratio
  fog.reset();
  assert.equal(fog.exploredCount, 0);
  assert.equal(fog.visibleCount, 0);
  assert.equal(fog.exploredRatio(), 0);
  assert.deepEqual(Array.from(fog.cells), [0, 0, 0, 0]);
  assert.equal(fog.revealCircle(0, 0, 10), 4);
  assert.equal(fog.exploredRatio(), 1);
});
