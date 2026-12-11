import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createOpticsElement2D,
  reflectDirection2D,
  traceLaserBeam2D,
  type OpticsBeamSegment2D,
  type OpticsElement2D,
  type OpticsElementKind,
  type OpticsTraceOptions2D,
  type OpticsTraceResult2D,
} from './optics2d.ts';

function assertNear(actual: number, expected: number, eps = 1e-6, msg?: string): void {
  assert.ok(Math.abs(actual - expected) <= eps, msg ?? `expected ${actual} ≈ ${expected} (±${eps})`);
}

function assertAllFinite(res: OpticsTraceResult2D): void {
  assert.ok(Number.isFinite(res.totalLength));
  for (const s of res.segments) {
    for (const v of [s.x1, s.y1, s.x2, s.y2, s.dx, s.dy, s.length, s.intensity, s.depth]) {
      assert.ok(Number.isFinite(v), `non-finite segment field: ${JSON.stringify(s)}`);
    }
  }
  for (const hit of Object.values(res.receiverHits)) {
    assert.ok(Number.isFinite(hit.totalIntensity));
    assert.ok(Number.isFinite(hit.maxIntensity));
    assert.ok(Number.isInteger(hit.hitCount) && hit.hitCount > 0);
  }
}

test('1. reflectDirection2D and createOpticsElement2D geometry, normalization, and NaN safety', () => {
  // Horizontal surface normal (0, 1), ray coming diagonally down-right (1, -1)
  const r1 = reflectDirection2D(2, -2, 0, 5);
  assertNear(r1.x, Math.SQRT1_2);
  assertNear(r1.y, Math.SQRT1_2);

  // 45-degree mirror normal (-1, 1), horizontal ray (+1, 0) -> straight +Y (0, 1)
  const r2 = reflectDirection2D(1, 0, -1, 1);
  assertNear(r2.x, 0);
  assertNear(r2.y, 1);

  // Degenerate / NaN inputs stay finite
  assert.deepEqual(reflectDirection2D(0, 0, 0, 1), { x: 0, y: 0 });
  assert.deepEqual(reflectDirection2D(Number.NaN, 1, 0, 1), { x: 0, y: 0 });
  const rNoNorm = reflectDirection2D(3, 4, 0, 0);
  assertNear(rNoNorm.x, 0.6);
  assertNear(rNoNorm.y, 0.8);

  // createOpticsElement2D builds exact segment endpoints & clamps ratios
  const m: OpticsElement2D = createOpticsElement2D({
    id: 'm1',
    kind: 'mirror',
    cx: 10,
    cy: 20,
    length: 4,
    angle: Math.PI / 2,
    reflectance: 1.5,
    transmittance: -0.2,
    oneSided: true,
    color: 'cyan',
  });
  assertNear(m.x1, 10);
  assertNear(m.y1, 18);
  assertNear(m.x2, 10);
  assertNear(m.y2, 22);
  assert.equal(m.reflectance, 1);
  assert.equal(m.transmittance, 0);
  assert.equal(m.oneSided, true);
  assert.equal(m.color, 'cyan');
});

test('2. unobstructed beam, exact maxDistance boundary, and opaque blocker occlusion', () => {
  const openRes = traceLaserBeam2D({
    originX: 0,
    originY: 0,
    dirX: 3,
    dirY: 4,
    elements: [],
    maxDistance: 50,
  });
  assertAllFinite(openRes);
  assert.equal(openRes.segments.length, 1);
  assert.equal(openRes.truncated, false);
  assert.deepEqual(openRes.hitReceiverIds, []);
  const seg: OpticsBeamSegment2D = openRes.segments[0]!;
  assertNear(seg.x2, 30);
  assertNear(seg.y2, 40);
  assertNear(seg.length, 50);
  assertNear(openRes.totalLength, 50);
  assert.equal(seg.hitElementId, null);
  assert.equal(seg.hitKind, null);
  assert.equal(seg.backfaceHit, false);

  // Receiver placed at exact t === maxDistance is hit; receiver beyond maxDistance is missed
  const exactRecv = createOpticsElement2D({ id: 'r-exact', kind: 'receiver', cx: 25, cy: 0, length: 4, angle: Math.PI / 2 });
  const farRecv = createOpticsElement2D({ id: 'r-far', kind: 'receiver', cx: 30, cy: 0, length: 4, angle: Math.PI / 2 });
  const hitExact = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, maxDistance: 25, elements: [exactRecv, farRecv],
  });
  assert.deepEqual(hitExact.hitReceiverIds, ['r-exact']);
  assert.equal(hitExact.segments[0]!.hitElementId, 'r-exact');

  // Blocker in front prevents beam from reaching receiver behind it
  const blocker = createOpticsElement2D({ id: 'wall', kind: 'blocker', cx: 10, cy: 0, length: 6, angle: Math.PI / 2 });
  const blocked = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, maxDistance: 100, elements: [exactRecv, blocker],
  });
  assert.equal(blocked.segments.length, 1);
  assert.equal(blocked.segments[0]!.hitElementId, 'wall');
  assert.equal(blocked.segments[0]!.hitKind, 'blocker');
  assertNear(blocked.segments[0]!.x2, 10);
  assert.deepEqual(blocked.hitReceiverIds, []);
});

test('3. multi-bounce mirror reflection chain, reflectance attenuation, and color forwarding', () => {
  // Emitter at (0,0) -> +X -> 45-deg mirror at (10,0) -> +Y -> -45-deg mirror at (10,10) -> +X -> receiver at (20,10)
  // Wait: tangent +45 deg turns +X to +Y; tangent +45 deg at (10,10) turns +Y back to +X!
  const elements: readonly OpticsElement2D[] = [
    createOpticsElement2D({ id: 'm1', kind: 'mirror', cx: 10, cy: 0, length: 4, angle: Math.PI / 4, reflectance: 0.8 }),
    createOpticsElement2D({ id: 'm2', kind: 'mirror', cx: 10, cy: 10, length: 4, angle: Math.PI / 4, reflectance: 0.5, color: 'emerald' }),
    createOpticsElement2D({ id: 'rx', kind: 'receiver', cx: 20, cy: 10, length: 4, angle: Math.PI / 2 }),
  ];

  const res = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, elements, color: 'ruby',
  });
  assertAllFinite(res);
  assert.equal(res.truncated, false);
  assert.equal(res.segments.length, 3);

  const [s0, s1, s2] = res.segments;
  assert.equal(s0!.hitElementId, 'm1');
  assertNear(s0!.x2, 10); assertNear(s0!.y2, 0);
  assert.equal(s0!.depth, 0); assertNear(s0!.intensity, 1); assert.equal(s0!.color, 'ruby');

  assert.equal(s1!.hitElementId, 'm2');
  assertNear(s1!.dx, 0); assertNear(s1!.dy, 1);
  assertNear(s1!.x2, 10); assertNear(s1!.y2, 10);
  assert.equal(s1!.depth, 1); assertNear(s1!.intensity, 0.8); assert.equal(s1!.color, 'ruby');

  assert.equal(s2!.hitElementId, 'rx');
  assertNear(s2!.dx, 1); assertNear(s2!.dy, 0);
  assertNear(s2!.x2, 20); assertNear(s2!.y2, 10);
  assert.equal(s2!.depth, 2); assertNear(s2!.intensity, 0.4); assert.equal(s2!.color, 'emerald');

  assertNear(res.totalLength, 30);
  assert.deepEqual(res.hitReceiverIds, ['rx']);
  assertNear(res.receiverHits['rx']!.totalIntensity, 0.4);
  assert.equal(res.receiverHits['rx']!.hitCount, 1);
  assertNear(res.receiverHits['rx']!.maxIntensity, 0.4);
});

test('4. one-sided backface absorption for mirrors, splitters, and receivers', () => {
  // Segment at angle 0 (from (-5,0) to (+5,0)) has left-hand front normal = (0, +1).
  // Ray moving -Y from (0, 5) hits front face (dot = -1 < 0).
  // Ray moving +Y from (0, -5) hits back face (dot = +1 > 0).
  const oneSidedMirror = createOpticsElement2D({ id: 'osm', kind: 'mirror', cx: 0, cy: 0, length: 10, angle: 0, oneSided: true });
  const frontHit = traceLaserBeam2D({ originX: 0, originY: 5, dirX: 0, dirY: -1, elements: [oneSidedMirror], maxDistance: 20 });
  assert.equal(frontHit.segments.length, 2);
  assert.equal(frontHit.segments[0]!.backfaceHit, false);
  assertNear(frontHit.segments[1]!.dy, 1);

  const backHit = traceLaserBeam2D({ originX: 0, originY: -5, dirX: 0, dirY: 1, elements: [oneSidedMirror], maxDistance: 20 });
  assert.equal(backHit.segments.length, 1);
  assert.equal(backHit.segments[0]!.hitElementId, 'osm');
  assert.equal(backHit.segments[0]!.backfaceHit, true);

  // One-sided receiver ignores backface hits and activates on frontface hits
  const oneSidedRecv = createOpticsElement2D({ id: 'osr', kind: 'receiver', cx: 0, cy: 0, length: 10, angle: 0, oneSided: true });
  const recvBack = traceLaserBeam2D({ originX: 0, originY: -5, dirX: 0, dirY: 1, elements: [oneSidedRecv] });
  assert.equal(recvBack.segments[0]!.backfaceHit, true);
  assert.deepEqual(recvBack.hitReceiverIds, []);
  assert.equal(recvBack.receiverHits['osr'], undefined);

  const recvFront = traceLaserBeam2D({ originX: 0, originY: 5, dirX: 0, dirY: -1, elements: [oneSidedRecv] });
  assert.equal(recvFront.segments[0]!.backfaceHit, false);
  assert.deepEqual(recvFront.hitReceiverIds, ['osr']);
  assert.equal(recvFront.receiverHits['osr']!.hitCount, 1);

  // One-sided splitter absorbs on backface (neither reflects nor transmits)
  const oneSidedSplit = createOpticsElement2D({ id: 'oss', kind: 'splitter', cx: 0, cy: 0, length: 10, angle: 0, oneSided: true });
  const splitBack = traceLaserBeam2D({ originX: 0, originY: -5, dirX: 0, dirY: 1, elements: [oneSidedSplit] });
  assert.equal(splitBack.segments.length, 1);
  assert.equal(splitBack.segments[0]!.backfaceHit, true);
});

test('5. beam splitters, BFS depth ordering, and multi-beam receiver hit aggregation', () => {
  // Mach-Zehnder style interferometer converging two split branches onto a single receiver!
  // Beam starts at (0,0) -> +X -> hits 45-deg splitter at (10,0):
  //   - Reflected (+Y, 0.6) hits 45-deg mirror at (10,10) -> +X -> hits receiver 'combo' at (20,10)
  //   - Transmitted (+X, 0.4) hits 45-deg mirror at (20,0) -> +Y -> hits receiver 'combo' at (20,10)
  // Place receiver tilted at -45 deg centered at (20,10) so both +X and +Y rays strike it cleanly!
  const elements: readonly OpticsElement2D[] = [
    createOpticsElement2D({ id: 'sp', kind: 'splitter', cx: 10, cy: 0, length: 4, angle: Math.PI / 4, reflectance: 0.6, transmittance: 0.4 }),
    createOpticsElement2D({ id: 'm-top', kind: 'mirror', cx: 10, cy: 10, length: 4, angle: Math.PI / 4 }),
    createOpticsElement2D({ id: 'm-bot', kind: 'mirror', cx: 20, cy: 0, length: 4, angle: Math.PI / 4 }),
    createOpticsElement2D({ id: 'combo', kind: 'receiver', cx: 20, cy: 10, length: 4, angle: -Math.PI / 4 }),
  ];

  const res = traceLaserBeam2D({ originX: 0, originY: 0, dirX: 1, dirY: 0, elements });
  assertAllFinite(res);
  assert.equal(res.truncated, false);
  // 1 initial + 2 depth-1 segments + 2 depth-2 segments = 5 segments in BFS depth order
  assert.equal(res.segments.length, 5);
  assert.deepEqual(res.segments.map((s) => s.depth), [0, 1, 1, 2, 2]);
  assert.deepEqual(res.hitReceiverIds, ['combo']);
  const hit = res.receiverHits['combo']!;
  assert.equal(hit.elementId, 'combo');
  assert.equal(hit.hitCount, 2);
  assertNear(hit.totalIntensity, 1.0);
  assertNear(hit.maxIntensity, 0.6);
});

test('6. infinite cavity termination via maxBounces, maxSegments, minIntensity, and rayEpsilon', () => {
  // Two vertical facing mirrors at x=10 and x=-10
  const cavity: readonly OpticsElement2D[] = [
    createOpticsElement2D({ id: 'right', kind: 'mirror', cx: 10, cy: 0, length: 10, angle: Math.PI / 2, reflectance: 1 }),
    createOpticsElement2D({ id: 'left', kind: 'mirror', cx: -10, cy: 0, length: 10, angle: Math.PI / 2, reflectance: 1 }),
  ];

  // Guard 1: maxBounces = 4 => depths 0,1,2,3,4 (5 segments) & truncated = true
  const byBounce = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, elements: cavity, maxBounces: 4, maxSegments: 100,
  });
  assertAllFinite(byBounce);
  assert.equal(byBounce.segments.length, 5);
  assert.equal(byBounce.segments[4]!.depth, 4);
  assert.equal(byBounce.truncated, true);

  // Guard 2: maxSegments = 3 => exactly 3 segments & truncated = true
  const bySegs = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, elements: cavity, maxBounces: 20, maxSegments: 3,
  });
  assert.equal(bySegs.segments.length, 3);
  assert.equal(bySegs.truncated, true);

  // Guard 3: minIntensity stops decaying cavity cleanly with truncated = false
  const decayingCavity: readonly OpticsElement2D[] = [
    createOpticsElement2D({ id: 'r', kind: 'mirror', cx: 10, cy: 0, length: 10, angle: Math.PI / 2, reflectance: 0.5 }),
    createOpticsElement2D({ id: 'l', kind: 'mirror', cx: -10, cy: 0, length: 10, angle: Math.PI / 2, reflectance: 0.5 }),
  ];
  // Intensities: depth0=1, depth1=0.5, depth2=0.25, depth3=0.125 (< 0.2 so not spawned) => 3 segments, not truncated
  const byIntensity = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, elements: decayingCavity, maxBounces: 50, minIntensity: 0.2,
  });
  assert.equal(byIntensity.segments.length, 3);
  assert.equal(byIntensity.truncated, false);
  assertNear(byIntensity.segments[2]!.intensity, 0.25);

  // Guard 4: rayEpsilon skips micro-distance element right on the emitter
  const tooClose = createOpticsElement2D({ id: 'near', kind: 'blocker', cx: 0.001, cy: 0, length: 4, angle: Math.PI / 2 });
  const target = createOpticsElement2D({ id: 'target', kind: 'receiver', cx: 10, cy: 0, length: 4, angle: Math.PI / 2 });
  const epsRes = traceLaserBeam2D({
    originX: 0, originY: 0, dirX: 1, dirY: 0, elements: [tooClose, target], rayEpsilon: 0.01,
  });
  assert.deepEqual(epsRes.hitReceiverIds, ['target']);
  assert.equal(epsRes.segments[0]!.hitElementId, 'target');
});

test('7. determinism and malformed/degenerate inputs produce zero NaN', () => {
  const kinds: readonly OpticsElementKind[] = ['mirror', 'splitter', 'blocker', 'receiver'];
  assert.equal(kinds.length, 4);

  // Malformed elements & parallel segment are cleanly ignored
  const elements: readonly OpticsElement2D[] = [
    { id: 'nan-el', kind: 'blocker', x1: Number.NaN, y1: 0, x2: 5, y2: 0 },
    { id: 'zero-len', kind: 'mirror', x1: 5, y1: 0, x2: 5, y2: 0 },
    { id: 'parallel', kind: 'blocker', x1: 2, y1: 0, x2: 8, y2: 0 },
    createOpticsElement2D({ id: 'valid-rx', kind: 'receiver', cx: 12, cy: 0, length: 4, angle: Math.PI / 2 }),
  ];
  const opts: OpticsTraceOptions2D = { originX: 0, originY: 0, dirX: 1, dirY: 0, elements };
  const a = traceLaserBeam2D(opts);
  const b = traceLaserBeam2D(opts);
  assertAllFinite(a);
  assert.deepEqual(a, b);
  assert.deepEqual(a.hitReceiverIds, ['valid-rx']);

  // Invalid emitter inputs return empty finite results
  const badCases: readonly OpticsTraceOptions2D[] = [
    { originX: Number.NaN, originY: 0, dirX: 1, dirY: 0, elements },
    { originX: 0, originY: Number.POSITIVE_INFINITY, dirX: 1, dirY: 0, elements },
    { originX: 0, originY: 0, dirX: 0, dirY: 0, elements },
    { originX: 0, originY: 0, dirX: Number.NaN, dirY: 1, elements },
    { originX: 0, originY: 0, dirX: 1, dirY: 0, elements, maxDistance: 0 },
    { originX: 0, originY: 0, dirX: 1, dirY: 0, elements, initialIntensity: 0.005, minIntensity: 0.01 },
  ];
  for (const bad of badCases) {
    const r = traceLaserBeam2D(bad);
    assertAllFinite(r);
    assert.equal(r.segments.length, 0);
    assert.equal(r.totalLength, 0);
    assert.equal(r.truncated, false);
  }
});
