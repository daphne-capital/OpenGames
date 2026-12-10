import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CharacterMover2D,
  computeSeparation2D,
  overlapAABB2D,
  overlapCircle2D,
  overlapCircleAABB2D,
  raycastTilemap2D,
  resolveCircleAABBBounce2D,
  resolveCircleCircleBounce2D,
  sweepAABB2D,
  Tilemap2D,
} from './physics2d.ts';
import {
  Heightfield3D,
  overlapAABB3D,
  overlapSphere3D,
  overlapSphereAABB3D,
  raycastPlaneY,
  raycastSphere3D,
  resolveSphereAABB3D,
} from './physics3d.ts';

test('2D overlap primitives and sweepAABB2D compute accurate contact and normals', () => {
  assert.equal(
    overlapAABB2D({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }),
    true,
  );
  // Shared edge must not overlap so adjacent tiles do not snag
  assert.equal(
    overlapAABB2D({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }),
    false,
  );
  assert.equal(overlapCircle2D({ x: 0, y: 0, r: 5 }, { x: 8, y: 0, radius: 4 }), true);
  assert.equal(overlapCircle2D({ x: 0, y: 0, r: 3 }, { x: 10, y: 0, r: 3 }), false);
  assert.equal(
    overlapCircleAABB2D({ x: 12, y: 5, r: 3 }, { x: 0, y: 0, w: 10, h: 10 }),
    true,
  );

  const hit = sweepAABB2D(
    { x: 0, y: 0, w: 10, h: 10 },
    20,
    0,
    { x: 15, y: 0, w: 10, h: 10 },
  );
  assert.ok(hit !== null);
  assert.ok(Math.abs(hit.t - 0.25) < 1e-6);
  assert.equal(hit.normalX, -1);
  assert.equal(hit.normalY, 0);
  assert.ok(Math.abs(hit.contactX - 5) < 1e-6);
});

test('Tilemap2D grid collision, anti-tunneling, one-way platforms, and DDA raycast', () => {
  const map = Tilemap2D.fromAscii(
    [
      '........',
      '.....#..',
      '..===#..',
      '########',
    ],
    32,
  );

  assert.equal(map.isSolidCell(0, 3), true);
  assert.equal(map.isOneWayCell(2, 2), true);

  // High-speed horizontal move stops cleanly at wall col=5 (x = 5 * 32 = 160)
  const wallSlide = map.moveAndSlideTilemap({ x: 16, y: 36, w: 20, h: 20 }, 300, 0);
  assert.equal(wallSlide.hitX, true);
  assert.equal(wallSlide.wallRight, true);
  assert.ok(Math.abs(wallSlide.x - (160 - 20)) < 1e-3);

  // Moving upward through one-way platform row=2 (top y=64) passes freely
  const jumpUp = map.moveAndSlideTilemap({ x: 70, y: 72, w: 16, h: 20 }, 0, -30);
  assert.equal(jumpUp.hitY, false);
  assert.ok(jumpUp.y < 50);

  // Falling onto one-way platform lands on y = 64 - 20 = 44
  const landOneWay = map.moveAndSlideTilemap({ x: 70, y: 40, w: 16, h: 20 }, 0, 12);
  assert.equal(landOneWay.grounded, true);
  assert.ok(Math.abs(landOneWay.y - 44) < 1e-3);

  // Drop-through bypasses one-way platform
  const drop = map.moveAndSlideTilemap(
    { x: 70, y: 44, w: 16, h: 20 },
    0,
    12,
    { dropThrough: true },
  );
  assert.equal(drop.grounded, false);
  assert.ok(drop.y > 50);

  // Raycast rightward from (16, 48) hits solid tile at col=5 (x=160, dist=144)
  const ray = raycastTilemap2D(map, 16, 48, 1, 0, 300);
  assert.ok(ray !== null);
  assert.equal(ray.col, 5);
  assert.equal(ray.normalX, -1);
  assert.ok(Math.abs(ray.distance - 144) < 1e-4);
});

test('CharacterMover2D handles landing, jump buffer, coyote time, and wall flags', () => {
  const map = Tilemap2D.fromAscii(
    [
      '..........',
      '..........',
      '####....#.',
      '#########' + '#',
    ],
    32,
  );
  const dt = 1 / 60;
  // Spawn above ledge (row=2, top y=64)
  const mover = new CharacterMover2D({ x: 80, y: 20, w: 20, h: 24, coyoteTimeSec: 0.12 });

  // Buffer jump slightly before landing, or land first:
  for (let i = 0; i < 30 && !mover.grounded; i++) {
    mover.step(map, { moveX: 0 }, dt);
  }
  assert.equal(mover.grounded, true);
  assert.ok(Math.abs(mover.y - (64 - 24)) < 1e-3);

  // Walk right off ledge at col=4 (x=128) until airborne, then trigger coyote jump!
  for (let i = 0; i < 40 && mover.x < 132; i++) {
    mover.step(map, { moveX: 1 }, dt);
  }
  assert.equal(mover.grounded, false);
  assert.ok(mover.coyoteTimer > 0);

  mover.step(map, { moveX: 1, jumpPressed: true, jumpHeld: true }, dt);
  assert.equal(mover.jumpedThisStep, true);
  assert.ok(mover.vy < 0);

  // Test jump buffer: fall toward floor row=3 (top y=96), press jump just before impact
  const jumper = new CharacterMover2D({ x: 160, y: 69, w: 20, h: 24 });
  jumper.vy = 220;
  jumper.step(map, { moveX: 0, jumpPressed: true, jumpHeld: true }, dt);
  for (let i = 0; i < 4 && !jumper.jumpedThisStep; i++) {
    jumper.step(map, { moveX: 0, jumpHeld: true }, dt);
  }
  assert.equal(jumper.jumpedThisStep, true);
  assert.ok(jumper.vy < 0);
});

test('3D sphere/AABB overlaps, resolveSphereAABB3D, raycasts, and Heightfield3D', () => {
  assert.equal(
    overlapSphere3D({ x: 0, y: 0, z: 0, r: 2 }, { x: 3, y: 0, z: 0, radius: 1.5 }),
    true,
  );
  const box = { minX: -2, minY: 0, minZ: -2, maxX: 2, maxY: 4, maxZ: 2 };
  assert.equal(
    overlapAABB3D(box, { minX: 1, minY: 1, minZ: 1, maxX: 5, maxY: 5, maxZ: 5 }),
    true,
  );
  assert.equal(overlapSphereAABB3D({ x: 2.5, y: 2, z: 0, r: 1 }, box), true);

  // Exterior penetration push-out
  const resolved = resolveSphereAABB3D({ x: 2.6, y: 2, z: 0, r: 1 }, box);
  assert.equal(resolved.collided, true);
  assert.equal(resolved.normalX, 1);
  assert.ok(Math.abs(resolved.x - 3) < 1e-6);

  // Embedded sphere center inside box pushes out with zero NaN
  const embedded = resolveSphereAABB3D({ x: 1.8, y: 2, z: 0, r: 0.5 }, box);
  assert.equal(embedded.collided, true);
  assert.ok(Number.isFinite(embedded.x) && embedded.x >= 2.5 - 1e-6);

  const raySphere = raycastSphere3D({ x: 0, y: 0, z: -10 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 0, r: 2 });
  assert.ok(raySphere !== null);
  assert.ok(Math.abs(raySphere.distance - 8) < 1e-6);
  assert.equal(raySphere.normalZ, -1);

  const rayPlane = raycastPlaneY({ x: 1, y: 5, z: 2 }, { x: 0, y: -1, z: 0 }, 0);
  assert.ok(rayPlane !== null);
  assert.ok(Math.abs(rayPlane.distance - 5) < 1e-6);
  assert.equal(rayPlane.y, 0);

  // 2x2 heightfield cellSize=10: corners (0,0)=0, (10,0)=10, (0,10)=20, (10,10)=30
  const hf = new Heightfield3D({ cols: 2, rows: 2, cellSize: 10, heights: [0, 10, 20, 30] });
  assert.ok(Math.abs(hf.sampleHeight(5, 5) - 15) < 1e-6);

  const actor = { x: 5, y: 99, z: 5 };
  const snapped = hf.snapToGround(actor, 1.5);
  assert.ok(Math.abs(snapped - 16.5) < 1e-6);
  assert.ok(Math.abs(actor.y - 16.5) < 1e-6);
  assert.ok(Math.abs(hf.snapToGround(5, 5, 1.5) - 16.5) < 1e-6);
});

test('2D elastic bounce resolution and swarm separation steering work cleanly without NaN', () => {
  const ball = { x: 8, y: 5, vx: 100, vy: 0, radius: 5 };
  const bumper = { x: 14, y: 5, vx: 0, vy: 0, radius: 5, invMass: 0 };
  const hit1 = resolveCircleCircleBounce2D(ball, bumper, 1.0);
  assert.equal(hit1.hit, true);
  assert.ok(ball.vx < -95, `Expected reflected vx < -95, got ${ball.vx}`);
  assert.ok(ball.x <= 4.01);

  const puck = { x: 18, y: 15, vx: 60, vy: 0, radius: 5 };
  const hit2 = resolveCircleAABBBounce2D(puck, { x: 20, y: 0, w: 10, h: 40 }, 1.0);
  assert.equal(hit2.hit, true);
  assert.equal(hit2.normalX, -1);
  assert.ok(puck.vx < -55 && puck.x <= 15.01);

  const steer = computeSeparation2D(10, 10, [{ x: 15, y: 10 }, { x: 10, y: 15 }], 20, 1);
  assert.ok(steer.x < 0 && steer.y < 0);
  assert.ok(Math.hypot(steer.x, steer.y) <= 1.0001);
});
