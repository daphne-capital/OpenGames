import assert from 'node:assert/strict';
import test from 'node:test';

import { createRng } from './rng.ts';
import {
  arrive2D,
  flee2D,
  flocking2D,
  patrolRoute2D,
  pursue2D,
  seek2D,
  visionConeCheck2D,
  wander2D,
  type SteerAgent2D,
  type Vec2,
} from './steering.ts';

function approx(actual: number, expected: number, eps = 1e-6): void {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `expected ${actual} to be within ${eps} of ${expected}`,
  );
}

function isFiniteVec(v: Vec2): boolean {
  return Number.isFinite(v.x) && Number.isFinite(v.y);
}

test('seek2D & flee2D: direction, force clamping, panicRadius, and NaN safety', () => {
  const idle: SteerAgent2D = { x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 10, maxForce: 4 };
  const s1 = seek2D(idle, { x: 30, y: 40 });
  approx(Math.hypot(s1.x, s1.y), 4);
  approx(s1.x, 2.4);
  approx(s1.y, 3.2);

  // Already moving at maxSpeed toward target -> zero steering force
  const cruise: SteerAgent2D = { x: 0, y: 0, vx: 10, vy: 0, maxSpeed: 10, maxForce: 5 };
  assert.deepEqual(seek2D(cruise, { x: 50, y: 0 }), { x: 0, y: 0 });

  // Coincident target & invalid inputs produce zero force without NaN
  assert.deepEqual(seek2D(idle, { x: 0, y: 0 }), { x: 0, y: 0 });
  assert.deepEqual(seek2D({ ...idle, maxSpeed: 0 }, { x: 10, y: 0 }), { x: 0, y: 0 });
  assert.deepEqual(seek2D({ ...idle, maxForce: -2 }, { x: 10, y: 0 }), { x: 0, y: 0 });
  assert.deepEqual(seek2D(idle, { x: Number.NaN, y: 5 }), { x: 0, y: 0 });

  // Flee steers directly away from threat
  const f1 = flee2D(idle, { x: 10, y: 0 });
  approx(f1.x, -4);
  approx(f1.y, 0);

  // Panic radius gating
  assert.deepEqual(flee2D(idle, { x: 25, y: 0 }, 20), { x: 0, y: 0 });
  const fInside = flee2D(idle, { x: 20, y: 0 }, 20);
  approx(fInside.x, -4);
  approx(fInside.y, 0);
  assert.deepEqual(flee2D(idle, { x: 5, y: 0 }, 0), { x: 0, y: 0 });
  assert.deepEqual(flee2D(idle, { x: 5, y: 0 }, Number.NaN), { x: 0, y: 0 });
  const fInf = flee2D(idle, { x: 1000, y: 0 }, Number.POSITIVE_INFINITY);
  approx(fInf.x, -4);
  assert.deepEqual(flee2D(idle, { x: 0, y: 0 }, 50), { x: 0, y: 0 });
});

test('arrive2D: full speed outside slowRadius, linear ramp inside, braking inside stopRadius', () => {
  const base: SteerAgent2D = { x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 20 };

  // Outside slowRadius -> identical to seek2D
  const far = arrive2D(base, { x: 100, y: 0 }, 50, 10);
  assert.deepEqual(far, seek2D(base, { x: 100, y: 0 }));

  // Midpoint between stopRadius (10) and slowRadius (50) is dist=30 -> scale=0.5 -> desired speed 10
  const mid = arrive2D(base, { x: 30, y: 0 }, 50, 10);
  approx(mid.x, 10);
  approx(mid.y, 0);

  // Inside stopRadius while moving -> applies braking force opposite velocity (clamped to maxForce)
  const movingInside: SteerAgent2D = { x: 0, y: 0, vx: 12, vy: 0, maxSpeed: 20, maxForce: 5 };
  const brake = arrive2D(movingInside, { x: 4, y: 0 }, 50, 10);
  approx(brake.x, -5);
  approx(brake.y, 0);

  // Stationary inside stopRadius -> zero
  assert.deepEqual(arrive2D(base, { x: 3, y: 4 }, 50, 10), { x: 0, y: 0 });

  // Closed-loop approach converges smoothly without NaN
  let x = 0;
  let vx = 0;
  const dt = 1 / 60;
  for (let i = 0; i < 240; i += 1) {
    const f = arrive2D({ x, y: 0, vx, vy: 0, maxSpeed: 100, maxForce: 100 }, { x: 120, y: 0 }, 40, 2);
    assert.ok(isFiniteVec(f));
    vx += f.x * 6 * dt;
    x += vx * dt;
  }
  assert.ok(Math.abs(120 - x) <= 3, `expected agent near 120, got ${x}`);
  assert.ok(Math.abs(vx) <= 2, `expected low residual speed, got ${vx}`);
});

test('pursue2D: leads moving targets, clamps prediction, and matches seek2D for stationary targets', () => {
  const chaser: SteerAgent2D = { x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 10 };
  const target = { x: 20, y: 0, vx: 0, vy: 10 };

  // dist=20, maxSpeed=10 -> uncapped lookAhead=2s, capped at 1s -> predicted (20, 10)
  const f = pursue2D(chaser, target, 1);
  assert.ok(f.x > 0 && f.y > 0, 'pursuit should lead upward in +y');
  const expected = seek2D(chaser, { x: 20, y: 10 });
  approx(f.x, expected.x);
  approx(f.y, expected.y);

  // Stationary target matches seek2D
  assert.deepEqual(pursue2D(chaser, { x: 20, y: 5, vx: 0, vy: 0 }, 2), seek2D(chaser, { x: 20, y: 5 }));

  // Zero or negative maxPredictionSec disables lead
  assert.deepEqual(pursue2D(chaser, target, 0), seek2D(chaser, target));
  assert.deepEqual(pursue2D(chaser, target, -3), seek2D(chaser, target));

  // NaN guard
  assert.deepEqual(pursue2D(chaser, { x: Number.NaN, y: 0, vx: 1, vy: 1 }), { x: 0, y: 0 });
});

test('wander2D: deterministic with seeded rng, respects jitter & maxForce, works from standstill', () => {
  const agent: SteerAgent2D = { x: 10, y: -5, vx: 0, vy: 0, maxSpeed: 15, maxForce: 6 };
  const rngA = createRng(9001);
  const rngB = createRng(9001);
  const rngC = createRng(4242);

  let angleA = 0.25;
  let angleB = 0.25;
  let angleC = 0.25;
  for (let i = 0; i < 40; i += 1) {
    const stepA = wander2D(agent, angleA, rngA, { circleDistance: 30, circleRadius: 15, jitter: 0.4 });
    const stepB = wander2D(agent, angleB, rngB, { circleDistance: 30, circleRadius: 15, jitter: 0.4 });
    const stepC = wander2D(agent, angleC, rngC, { circleDistance: 30, circleRadius: 15, jitter: 0.4 });
    assert.deepEqual(stepA, stepB);
    assert.ok(isFiniteVec(stepA));
    assert.ok(Math.hypot(stepA.x, stepA.y) <= 6 + 1e-6);
    assert.ok(stepA.angle >= -Math.PI && stepA.angle <= Math.PI);
    angleA = stepA.angle;
    angleB = stepB.angle;
    angleC = stepC.angle;
  }
  assert.notEqual(angleA, angleC);

  // Zero jitter keeps angle exact
  const fixed = wander2D(agent, 1.0, { next: () => 0.99 }, { jitter: 0 });
  approx(fixed.angle, 1.0);
  assert.ok(Math.hypot(fixed.x, fixed.y) > 0);
});

test('flocking2D: separation, alignment, cohesion, self-skip, and force bounds', () => {
  const self: SteerAgent2D = { x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 10, maxForce: 5 };

  // Empty or self-only yields zero force
  assert.deepEqual(flocking2D(self, []), { x: 0, y: 0 });
  assert.deepEqual(flocking2D(self, [self]), { x: 0, y: 0 });

  // Pure separation pushes away from close neighbor on +x -> negative x force
  const closeRight = { x: 10, y: 0, vx: 0, vy: 0 };
  const sep = flocking2D(self, [self, closeRight], {
    separationRadius: 25,
    neighborRadius: 60,
    separationWeight: 1,
    alignmentWeight: 0,
    cohesionWeight: 0,
  });
  approx(sep.x, -5);
  approx(sep.y, 0);

  // Pure alignment matches neighbors moving +y
  const flockMates = [
    { x: 40, y: 0, vx: 0, vy: 8 },
    { x: -40, y: 0, vx: 0, vy: 12 },
  ];
  const align = flocking2D(self, flockMates, {
    neighborRadius: 80,
    separationRadius: 10,
    separationWeight: 0,
    alignmentWeight: 1,
    cohesionWeight: 0,
  });
  approx(align.x, 0);
  approx(align.y, 5);

  // Pure cohesion pulls toward centroid (40, 20)
  const coh = flocking2D(self, [{ x: 30, y: 10, vx: 0, vy: 0 }, { x: 50, y: 30, vx: 0, vy: 0 }], {
    neighborRadius: 100,
    separationRadius: 0,
    separationWeight: 0,
    alignmentWeight: 0,
    cohesionWeight: 1,
  });
  assert.ok(coh.x > 0 && coh.y > 0);
  approx(Math.hypot(coh.x, coh.y), 5);

  // Neighbors outside radius + NaN neighbor are safely ignored
  assert.deepEqual(
    flocking2D(self, [{ x: 500, y: 0, vx: 5, vy: 5 }, { x: Number.NaN, y: 0, vx: 0, vy: 0 }], { neighborRadius: 50 }),
    { x: 0, y: 0 },
  );
});

test('patrolRoute2D: loop, pingpong, once modes, arrival transitions, and edge cases', () => {
  const route: readonly Vec2[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];

  // Empty route completes immediately
  assert.deepEqual(
    patrolRoute2D({ x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 10 }, [], 0),
    { x: 0, y: 0, waypointIndex: 0, direction: 1, arrived: false, completed: true },
  );

  // Loop wraps from last waypoint back to 0 on arrival
  const loopWrap = patrolRoute2D({ x: 100, y: 98, vx: 0, vy: 0, maxSpeed: 10 }, route, 2, {
    mode: 'loop',
    arrivalRadius: 5,
  });
  assert.equal(loopWrap.arrived, true);
  assert.equal(loopWrap.completed, false);
  assert.equal(loopWrap.waypointIndex, 0);
  assert.ok(loopWrap.x < 0 && loopWrap.y < 0, 'should steer back toward origin');

  // Pingpong bounces cleanly at both ends
  const bounceEnd = patrolRoute2D({ x: 100, y: 100, vx: 0, vy: 0, maxSpeed: 10 }, route, 2, {
    mode: 'pingpong',
    direction: 1,
    arrivalRadius: 5,
  });
  assert.equal(bounceEnd.waypointIndex, 1);
  assert.equal(bounceEnd.direction, -1);

  const bounceStart = patrolRoute2D({ x: 0, y: 0, vx: 0, vy: 0, maxSpeed: 10 }, route, 0, {
    mode: 'pingpong',
    direction: -1,
    arrivalRadius: 5,
  });
  assert.equal(bounceStart.waypointIndex, 1);
  assert.equal(bounceStart.direction, 1);

  // Once mode completes at final waypoint and brakes velocity
  const done = patrolRoute2D({ x: 100, y: 100, vx: 6, vy: 0, maxSpeed: 10, maxForce: 4 }, route, 2, {
    mode: 'once',
    arrivalRadius: 5,
  });
  assert.equal(done.arrived, true);
  assert.equal(done.completed, true);
  assert.equal(done.waypointIndex, 2);
  approx(done.x, -4);
  approx(done.y, 0);

  // Out-of-bounds index clamps safely & slowRadius smooths approach
  const slowed = patrolRoute2D({ x: 50, y: 0, vx: 0, vy: 0, maxSpeed: 20 }, route, 1, {
    arrivalRadius: 5,
    slowRadius: 100,
  });
  assert.equal(slowed.arrived, false);
  approx(slowed.x, 10);
});

test('visionConeCheck2D: angle & vector facing, range/FOV boundaries, full 360, and invalid inputs', () => {
  const origin: Vec2 = { x: 0, y: 0 };
  const fov90 = Math.PI / 2;

  // Directly ahead, inside range
  assert.equal(visionConeCheck2D(origin, { x: 5, y: 0 }, { x: 50, y: 0 }, 100, fov90), true);
  assert.equal(visionConeCheck2D(origin, 0, { x: 50, y: 0 }, 100, fov90), true);

  // Exact 45 deg boundary inside 90 deg cone (inclusive) vs just outside
  assert.equal(visionConeCheck2D(origin, { x: 1, y: 0 }, { x: 10, y: 10 }, 20, fov90), true);
  assert.equal(visionConeCheck2D(origin, { x: 1, y: 0 }, { x: 9.9, y: 10 }, 20, fov90), false);

  // Exact range boundary vs out of range
  assert.equal(visionConeCheck2D(origin, Math.PI / 2, { x: 0, y: 100 }, 100, fov90), true);
  assert.equal(visionConeCheck2D(origin, Math.PI / 2, { x: 0, y: 100.1 }, 100, fov90), false);

  // Behind observer
  assert.equal(visionConeCheck2D(origin, 0, { x: -10, y: 0 }, 100, fov90), false);

  // Full 360 deg FOV sees behind within range
  assert.equal(visionConeCheck2D(origin, 0, { x: -10, y: 0 }, 100, Math.PI * 2), true);

  // Coincident target is visible when facing/range/fov are valid, false otherwise
  assert.equal(visionConeCheck2D(origin, { x: 1, y: 0 }, { x: 0, y: 0 }, 10, fov90), true);
  assert.equal(visionConeCheck2D(origin, { x: 0, y: 0 }, { x: 0, y: 0 }, 10, fov90), false);
  assert.equal(visionConeCheck2D(origin, Number.NaN, { x: 1, y: 0 }, 10, fov90), false);
  assert.equal(visionConeCheck2D(origin, 0, { x: 1, y: 0 }, -1, fov90), false);
  assert.equal(visionConeCheck2D(origin, 0, { x: 1, y: 0 }, 10, 0), false);
});
