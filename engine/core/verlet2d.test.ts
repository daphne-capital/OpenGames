import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createVerletWorld2D,
  type VerletBounds2D,
  type VerletCircleCollider2D,
  type VerletLink2D,
  type VerletPoint2D,
  type VerletWorld2D,
  type VerletWorldConfig2D,
} from './verlet2d.ts';

const approx = (a: number, b: number, eps = 1e-6, msg?: string): void => {
  assert.ok(Math.abs(a - b) <= eps, msg ?? `expected ${a} ≈ ${b} (diff ${Math.abs(a - b)} > ${eps})`);
};

test('gravity integration, applyForce mass scaling, and bit-exact determinism', () => {
  const cfg: VerletWorldConfig2D = { gravityX: 0, gravityY: 100, damping: 1, iterations: 4 };
  const w1: VerletWorld2D = createVerletWorld2D(cfg);
  const w2: VerletWorld2D = createVerletWorld2D(cfg);

  const p1 = w1.addPoint(10, 20, { mass: 1 });
  const p2 = w1.addPoint(10, 20, { mass: 4 });
  w2.addPoint(10, 20, { mass: 1 });
  w2.addPoint(10, 20, { mass: 4 });

  // Apply identical horizontal force F=200: mass=1 gets ax=200, mass=4 gets ax=50
  w1.applyForce(p1, 200, 0);
  w1.applyForce(p2, 200, 0);
  w2.applyForce(0, 200, 0);
  w2.applyForce(1, 200, 0);

  const dt = 0.02;
  w1.step(dt);
  w2.step(dt);

  const pt1: VerletPoint2D = w1.points[p1]!;
  const pt2: VerletPoint2D = w1.points[p2]!;
  // Free fall: y = 20 + 100 * dt^2; x = 10 + (F/m) * dt^2
  approx(pt1.y, 20 + 100 * dt * dt, 1e-9);
  approx(pt2.y, 20 + 100 * dt * dt, 1e-9);
  approx(pt1.x, 10 + 200 * dt * dt, 1e-9);
  approx(pt2.x, 10 + 50 * dt * dt, 1e-9);

  // Forces clear after step; subsequent steps only accelerate under gravity
  for (let i = 0; i < 30; i += 1) {
    w1.step(dt);
    w2.step(dt);
  }
  assert.deepEqual(w1.points, w2.points, 'identical worlds must stay bit-for-bit identical');
  approx(w1.points[p1]!.x - 10, 4 * (w1.points[p2]!.x - 10), 1e-9, '4x lighter mass travels 4x farther horizontally');
});

test('frame-rate-normalized damping matches across 60Hz and 120Hz timesteps', () => {
  // Undamped (damping = 1) preserves constant velocity with zero energy loss
  const undamped = createVerletWorld2D({ gravityY: 0, damping: 1 });
  const id = undamped.addPoint(0, 0);
  undamped.applyForce(id, 600, 0);
  undamped.step(1 / 60); // sets vx = 600 * (1/60)^2 = 1/6 per 60Hz step = 10 u/s
  const v0 = (undamped.points[id]!.x - undamped.points[id]!.prevX) * 60;
  approx(v0, 10, 1e-9);
  for (let i = 0; i < 60; i += 1) undamped.step(1 / 60);
  const v1 = (undamped.points[id]!.x - undamped.points[id]!.prevX) * 60;
  approx(v1, 10, 1e-9);

  // Damped (0.95 per 60Hz frame): compare 60 steps @ 1/60s vs 120 steps @ 1/120s
  const w60 = createVerletWorld2D({ gravityY: 0, damping: 0.95 });
  const w120 = createVerletWorld2D({ gravityY: 0, damping: 0.95 });
  w60.addPoint(0, 0);
  w120.addPoint(0, 0);
  // Give identical initial velocity v = 100 u/s by applying impulse F = v / dt on step 1
  w60.applyForce(0, 100 * 60, 0);
  w60.step(1 / 60);
  w120.applyForce(0, 100 * 120, 0);
  w120.step(1 / 120);

  for (let i = 0; i < 60; i += 1) w60.step(1 / 60);
  for (let i = 0; i < 120; i += 1) w120.step(1 / 120);

  const vel60 = (w60.points[0]!.x - w60.points[0]!.prevX) * 60;
  const vel120 = (w120.points[0]!.x - w120.points[0]!.prevX) * 120;
  const expectedVel = 100 * Math.pow(0.95, 60);
  approx(vel60, expectedVel, 1e-6);
  approx(vel120, expectedVel, 1e-6);
  approx(vel60, vel120, 1e-6, 'frame-rate-normalized damping must match between 60Hz and 120Hz');
});

test('distance links enforce mass-weighted constraints, tearing, and coincident separation', () => {
  const world = createVerletWorld2D({ gravityY: 0, damping: 1, iterations: 12 });
  const heavy = world.addPoint(0, 0, { mass: 3 });
  const light = world.addPoint(20, 0, { mass: 1 });
  const linkIdx = world.addLink(heavy, light, 10, 1);
  assert.equal(linkIdx, 0);
  const link: VerletLink2D = world.links[linkIdx]!;
  assert.equal(link.restLength, 10);
  assert.equal(link.broken, false);

  world.step(1 / 60);
  // Total error = 10; heavy moves 1/4 (+2.5), light moves 3/4 (-7.5)
  approx(world.points[heavy]!.x, 2.5, 1e-6);
  approx(world.points[light]!.x, 12.5, 1e-6);
  approx(world.points[light]!.x - world.points[heavy]!.x, 10, 1e-6);

  // Auto restLength calculation & invalid link guards
  const autoIdx = world.addLink(heavy, light);
  approx(world.links[autoIdx]!.restLength, 10, 1e-6);
  assert.equal(world.addLink(heavy, heavy), -1);
  assert.equal(world.addLink(-1, light), -1);
  assert.equal(world.addLink(heavy, 99), -1);

  // Tearable link snaps when stretched past breakThreshold
  const tearWorld = createVerletWorld2D({ gravityY: 0, damping: 1, iterations: 1 });
  const a = tearWorld.addPoint(0, 0, { pinned: true });
  const b = tearWorld.addPoint(30, 0);
  const tearId = tearWorld.addLink(a, b, 10, 1, 25);
  tearWorld.step(1 / 60);
  assert.equal(tearWorld.links[tearId]!.broken, true);
  approx(tearWorld.points[b]!.x, 30, 1e-9, 'broken link must not pull point back');

  // Coincident points with positive restLength separate deterministically without NaN
  const coinc = createVerletWorld2D({ gravityY: 0, damping: 1, iterations: 4 });
  const c0 = coinc.addPoint(5, 5);
  const c1 = coinc.addPoint(5, 5);
  coinc.addLink(c0, c1, 10, 1);
  coinc.step(1 / 60);
  assert.ok(Number.isFinite(coinc.points[c0]!.x) && Number.isFinite(coinc.points[c1]!.x));
  approx(Math.hypot(coinc.points[c1]!.x - coinc.points[c0]!.x, coinc.points[c1]!.y - coinc.points[c0]!.y), 10, 1e-6);
});

test('pinPoint anchors, repositions, unpins with preserved mass, and rejects invalid indices', () => {
  const world = createVerletWorld2D({ gravityY: 500, damping: 1 });
  const id = world.addPoint(10, 10, { pinned: true, mass: 2 });
  world.applyForce(id, 1000, 1000);
  world.step(1 / 60);
  approx(world.points[id]!.x, 10, 1e-9);
  approx(world.points[id]!.y, 10, 1e-9);

  // Reposition pinned anchor
  assert.equal(world.pinPoint(id, true, 50, 60), true);
  approx(world.points[id]!.x, 50, 1e-9);
  approx(world.points[id]!.y, 60, 1e-9);

  // Unpin restores mass=2 and lets gravity & forces act cleanly from rest
  assert.equal(world.pinPoint(id, false), true);
  assert.equal(world.points[id]!.pinned, false);
  approx(world.points[id]!.invMass, 0.5, 1e-9);
  world.applyForce(id, 200, 0);
  const dt = 0.02;
  world.step(dt);
  approx(world.points[id]!.x, 50 + 100 * dt * dt, 1e-9);
  approx(world.points[id]!.y, 60 + 500 * dt * dt, 1e-9);

  assert.equal(world.pinPoint(-1, true), false);
  assert.equal(world.pinPoint(999, false), false);
});

test('createRope hangs stably under gravity and respects pinStart / pinEnd', () => {
  const world = createVerletWorld2D({ gravityY: 980, damping: 0.98, iterations: 12 });
  const ids = world.createRope(0, 0, 100, 0, 5, { pinStart: true, pinEnd: false, stiffness: 1 });
  assert.equal(ids.length, 6);
  assert.equal(world.links.length, 5);
  assert.equal(world.points[ids[0]!]!.pinned, true);
  assert.equal(world.points[ids[5]!]!.pinned, false);

  for (let i = 0; i < 240; i += 1) world.step(1 / 60);

  // Anchor fixed at origin; rope hangs vertically down under gravity (~100 total length)
  const top = world.points[ids[0]!]!;
  const tip = world.points[ids[5]!]!;
  approx(top.x, 0, 1e-9);
  approx(top.y, 0, 1e-9);
  assert.ok(tip.y > 95 && tip.y < 106, `hanging rope tip should settle near y=100, got ${tip.y}`);
  for (let i = 0; i < 5; i += 1) {
    const a = world.points[ids[i]!]!;
    const b = world.points[ids[i + 1]!]!;
    const segDist = Math.hypot(b.x - a.x, b.y - a.y);
    assert.ok(Math.abs(segDist - 20) < 1.5, `segment ${i} stretched too far: ${segDist}`);
  }
});

test('createClothGrid builds structural + optional shear links and drapes under gravity & wind', () => {
  const cols = 4;
  const rows = 3;
  // Shear-braced grid: verifies structural + diagonal link count and shear resistance
  const braced = createVerletWorld2D({ gravityY: 600, damping: 0.98, iterations: 8 });
  const bracedIds = braced.createClothGrid(0, 0, cols, rows, 20, { pinTopCorners: true, shear: true });
  assert.equal(bracedIds.length, cols * rows);
  // Structural: (cols-1)*rows + cols*(rows-1) = 9 + 8 = 17; Shear: 2*(cols-1)*(rows-1) = 12; Total = 29
  assert.equal(braced.links.length, 29);
  assert.equal(braced.points[bracedIds[0]!]!.pinned, true);
  assert.equal(braced.points[bracedIds[1]!]!.pinned, false);
  assert.equal(braced.points[bracedIds[2]!]!.pinned, false);
  assert.equal(braced.points[bracedIds[3]!]!.pinned, true);

  // Flexible cloth (structural links only): billows right under steady wind while staying tautly draped
  const cloth = createVerletWorld2D({ gravityY: 600, damping: 0.98, iterations: 8 });
  const ids = cloth.createClothGrid(0, 0, cols, rows, 20, { pinTopCorners: true, shear: false });
  assert.equal(cloth.links.length, 17);

  for (let i = 0; i < 90; i += 1) {
    for (const id of ids) cloth.applyForce(id, 240, 0);
    cloth.step(1 / 60);
  }
  approx(cloth.points[ids[0]!]!.x, 0, 1e-9);
  approx(cloth.points[ids[3]!]!.x, 60, 1e-9);
  const bottomLeft = cloth.points[ids[2 * cols]!]!;
  assert.ok(bottomLeft.x > 5, `wind should push flexible cloth right, got x=${bottomLeft.x}`);
  assert.ok(bottomLeft.y > 25 && bottomLeft.y < 65, `cloth should remain tautly draped, got y=${bottomLeft.y}`);
});

test('bounds clamping enforces all walls, point radius, and restitution bounce', () => {
  const bounds: VerletBounds2D = { minX: 0, minY: 0, maxX: 100, maxY: 100, restitution: 0.5 };
  const world = createVerletWorld2D({ gravityY: 0, damping: 1, bounds, iterations: 6 });
  const id = world.addPoint(90, 50, { radius: 5 });
  // Push right toward wall maxX - radius = 95
  world.applyForce(id, 15 * 60 * 60, 0); // moves +15 in first step -> hits x=105 -> clamped to 95
  world.step(1 / 60);
  approx(world.points[id]!.x, 95, 1e-9);
  // Next step bounces left with speed 15 * 0.5 = 7.5
  world.step(1 / 60);
  approx(world.points[id]!.x, 95 - 7.5, 1e-6);

  // Resting floor with restitution=0 settles cleanly without tunneling
  const floorWorld = createVerletWorld2D({
    gravityY: 980,
    damping: 0.99,
    bounds: { minX: 100, minY: 100, maxX: 0, maxY: 0, restitution: 0 }, // inverted bounds handled safely
  });
  const ball = floorWorld.addPoint(50, 50, { radius: 8 });
  for (let i = 0; i < 120; i += 1) floorWorld.step(1 / 60);
  approx(floorWorld.points[ball]!.y, 92, 1e-9, 'ball with radius 8 must rest at maxY - radius = 92');
});

test('circle colliders push out static & per-step circles, bounce, and handle exact center overlap', () => {
  const staticCircle: VerletCircleCollider2D = { x: 0, y: 0, radius: 20, restitution: 1 };
  const world = createVerletWorld2D({ gravityY: 0, damping: 1, colliders: [staticCircle], iterations: 4 });
  const id = world.addPoint(0, -30, { radius: 5 }); // minDist = 25
  // Move down 10 units to y = -20 (penetrating circle surface at y = -25)
  world.applyForce(id, 0, 10 * 60 * 60);
  world.step(1 / 60);
  approx(world.points[id]!.x, 0, 1e-9);
  approx(world.points[id]!.y, -25, 1e-9);
  // Elastic restitution=1 bounces straight back up by 10 units
  world.step(1 / 60);
  approx(world.points[id]!.y, -35, 1e-6);

  // Per-step dynamic collider & exact center coincidence (zero NaN)
  const dyn = createVerletWorld2D({ gravityY: 0, damping: 1, iterations: 2 });
  const cPt = dyn.addPoint(10, 10, { radius: 4 });
  dyn.step(1 / 60, 2, [{ x: 10, y: 10, radius: 6, restitution: 0 }]);
  assert.ok(Number.isFinite(dyn.points[cPt]!.x) && Number.isFinite(dyn.points[cPt]!.y));
  approx(Math.hypot(dyn.points[cPt]!.x - 10, dyn.points[cPt]!.y - 10), 10, 1e-6);
});

test('reset clears state and non-finite/edge inputs stay finite and crash-free', () => {
  const world = createVerletWorld2D({ gravityY: Number.NaN, damping: 5, maxDt: 0.05 });
  world.createRope(Number.NaN, 0, 50, Number.POSITIVE_INFINITY, 3);
  world.applyForce(0, Number.NaN, Number.POSITIVE_INFINITY);
  world.step(0);
  world.step(-1);
  world.step(Number.NaN);
  world.step(10); // clamped to maxDt=0.05
  for (const p of world.points) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.prevX) && Number.isFinite(p.prevY));
  }
  assert.ok(world.points.length > 0 && world.links.length > 0);
  world.reset();
  assert.equal(world.points.length, 0);
  assert.equal(world.links.length, 0);
});
