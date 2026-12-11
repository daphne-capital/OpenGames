import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createSpline2D,
  createSpline3D,
  type Spline2D,
  type Spline3D,
  type SplinePoint2D,
  type SplinePoint3D,
} from './spline.ts';

const approx = (a: number, b: number, eps = 1e-6, msg?: string): void => {
  assert.ok(Math.abs(a - b) <= eps, msg ?? `expected ${a} ≈ ${b} (diff ${Math.abs(a - b)} > ${eps})`);
};

test('createSpline2D open Catmull-Rom interpolates knots, straight lines, C1 continuity, and clamps bounds', () => {
  // 2-point straight line: exact linear speed & length
  const line: Spline2D = createSpline2D([
    { x: 0, y: 0 },
    { x: 6, y: 8 },
  ]);
  assert.equal(line.closed, false);
  approx(line.totalLength, 10, 1e-9);
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const p = line.sampleAtT(t);
    approx(p.x, 6 * t, 1e-9);
    approx(p.y, 8 * t, 1e-9);
    const tg = line.tangentAtT(t);
    approx(tg.x, 0.6, 1e-9);
    approx(tg.y, 0.8, 1e-9);
  }

  // Curved 4-point open spline: interpolates every control point & has C1 continuity at interior knots
  const pts: SplinePoint2D[] = [
    { x: 0, y: 0 },
    { x: 2, y: 4 },
    { x: 6, y: -2 },
    { x: 10, y: 3 },
  ];
  const curve = createSpline2D(pts, { lutStepsPerSegment: 32 });
  assert.equal(curve.points.length, 4);
  for (let i = 0; i < pts.length; i += 1) {
    const p = curve.sampleAtT(i / (pts.length - 1));
    approx(p.x, pts[i]!.x, 1e-9);
    approx(p.y, pts[i]!.y, 1e-9);
  }

  // C1 tangent continuity across interior knot t = 1/3
  const knotT = 1 / 3;
  const tgLeft = curve.tangentAtT(knotT - 1e-5);
  const tgRight = curve.tangentAtT(knotT + 1e-5);
  approx(tgLeft.x, tgRight.x, 1e-3);
  approx(tgLeft.y, tgRight.y, 1e-3);

  // Clamping out-of-range t and distance on open splines
  const start = curve.sampleAtT(-0.5);
  approx(start.x, 0, 1e-9);
  approx(start.y, 0, 1e-9);
  const end = curve.sampleAtT(2.5);
  approx(end.x, 10, 1e-9);
  approx(end.y, 3, 1e-9);
  const startD = curve.sampleAtDistance(-50);
  approx(startD.x, 0, 1e-9);
  approx(startD.y, 0, 1e-9);
  const endD = curve.sampleAtDistance(curve.totalLength + 50);
  approx(endD.x, 10, 1e-9);
  approx(endD.y, 3, 1e-9);
});

test('createSpline2D closed Catmull-Rom wraps t and distance seamlessly with C1 seam continuity', () => {
  const r = 10;
  const count = 16;
  const ring: SplinePoint2D[] = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  const loop = createSpline2D(ring, { closed: true, lutStepsPerSegment: 32 });
  assert.equal(loop.closed, true);
  approx(loop.totalLength, 2 * Math.PI * r, 0.1, '16-point closed circle perimeter should match 2*pi*r');

  // Wrapping in t
  const p0 = loop.sampleAtT(0);
  const p1 = loop.sampleAtT(1);
  approx(p0.x, p1.x, 1e-9);
  approx(p0.y, p1.y, 1e-9);
  const pQuarter = loop.sampleAtT(0.25);
  const pWrapPos = loop.sampleAtT(2.25);
  const pWrapNeg = loop.sampleAtT(-0.75);
  approx(pQuarter.x, pWrapPos.x, 1e-9);
  approx(pQuarter.y, pWrapPos.y, 1e-9);
  approx(pQuarter.x, pWrapNeg.x, 1e-9);
  approx(pQuarter.y, pWrapNeg.y, 1e-9);

  // C1 tangent continuity across the t = 0 / 1 wrap seam
  const tgBefore = loop.tangentAtT(1 - 1e-5);
  const tgAfter = loop.tangentAtT(1e-5);
  approx(tgBefore.x, tgAfter.x, 1e-3);
  approx(tgBefore.y, tgAfter.y, 1e-3);

  // Wrapping in distance (negative and multi-lap)
  const dSample = loop.sampleAtDistance(loop.totalLength * 0.3);
  const dMulti = loop.sampleAtDistance(loop.totalLength * 2.3);
  const dNeg = loop.sampleAtDistance(-loop.totalLength * 0.7);
  approx(dSample.x, dMulti.x, 1e-6);
  approx(dSample.y, dMulti.y, 1e-6);
  approx(dSample.x, dNeg.x, 1e-6);
  approx(dSample.y, dNeg.y, 1e-6);
});

test('arc-length LUT provides uniform-speed sampling on highly non-uniform segments', () => {
  // Asymmetric monotonic segments (len 25 + len 75) along x-axis: parametric t=0.5 is at x=25, arc-length d=50 is at x=50
  const spline = createSpline2D(
    [
      { x: 0, y: 0 },
      { x: 25, y: 0 },
      { x: 100, y: 0 },
    ],
    { lutStepsPerSegment: 64 },
  );
  approx(spline.totalLength, 100, 1e-6);
  approx(spline.sampleAtT(0.5).x, 25, 1e-9);
  approx(spline.sampleAtDistance(50).x, 50, 0.05);

  // Curved spline: uniform arc-length samples produce nearly equal chord lengths
  const sCurve = createSpline2D(
    [
      { x: 0, y: 0 },
      { x: 3, y: 5 },
      { x: 10, y: -3 },
      { x: 18, y: 4 },
    ],
    { lutStepsPerSegment: 64 },
  );
  const steps = 40;
  const stepDist = sCurve.totalLength / steps;
  let prev = sCurve.sampleAtDistance(0);
  for (let i = 1; i <= steps; i += 1) {
    const cur = sCurve.sampleAtDistance(i * stepDist);
    const chord = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    assert.ok(chord > stepDist * 0.94 && chord <= stepDist * 1.02, `non-uniform step ${i}: chord=${chord} vs ${stepDist}`);
    prev = cur;
  }

  // Round-trip distanceToT <-> tToDistance
  for (const t of [0, 0.15, 0.42, 0.78, 1]) {
    const d = sCurve.tToDistance(t);
    approx(sCurve.distanceToT(d), t, 1e-4);
  }
});

test('2D analytic tangent agrees with finite difference and 2D normal is strictly orthogonal', () => {
  const curve = createSpline2D([
    { x: 0, y: 0 },
    { x: 3, y: 6 },
    { x: 8, y: 1 },
    { x: 12, y: 7 },
  ]);
  const h = 1e-5;
  for (const t of [0.1, 0.35, 0.62, 0.88]) {
    const tg = curve.tangentAtT(t);
    const nm = curve.normalAtT(t);
    const fr = curve.frameAtT(t);
    approx(Math.hypot(tg.x, tg.y), 1, 1e-9);
    approx(Math.hypot(nm.x, nm.y), 1, 1e-9);
    approx(tg.x * nm.x + tg.y * nm.y, 0, 1e-9);
    approx(tg.x * nm.y - tg.y * nm.x, 1, 1e-9);
    approx(fr.tangent.x, tg.x, 1e-9);
    approx(fr.normal.y, nm.y, 1e-9);

    // Compare analytic tangent against central finite difference
    const a = curve.sampleAtT(t - h);
    const b = curve.sampleAtT(t + h);
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    approx(tg.x, (b.x - a.x) / len, 1e-5);
    approx(tg.y, (b.y - a.y) / len, 1e-5);
  }

  // Tension = 1 has zero analytic derivative at knots; fallback still yields unit tangent
  const taut = createSpline2D(
    [
      { x: 0, y: 0 },
      { x: 4, y: 3 },
      { x: 8, y: 0 },
    ],
    { tension: 1 },
  );
  const tgStart = taut.tangentAtT(0);
  approx(Math.hypot(tgStart.x, tgStart.y), 1, 1e-9);
  approx(tgStart.x, 0.8, 1e-2);
  approx(tgStart.y, 0.6, 1e-2);
});

test('createSpline3D evaluates 3D helix, stable orthonormal right-handed frames, and vertical tangent safety', () => {
  const helixPts: SplinePoint3D[] = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return { x: Math.cos(a) * 5, y: i * 1.5, z: Math.sin(a) * 5 };
  });
  const helix: Spline3D = createSpline3D(helixPts, { lutStepsPerSegment: 32 });
  assert.equal(helix.closed, false);
  assert.ok(helix.totalLength > 2 * Math.PI * 5, 'helix length exceeds base circle circumference');

  const h = 1e-5;
  for (const t of [0.05, 0.25, 0.5, 0.75, 0.95]) {
    const frame = helix.frameAtT(t);
    const { tangent: T, normal: N, binormal: B } = frame;
    // Unit lengths
    approx(Math.hypot(T.x, T.y, T.z), 1, 1e-9);
    approx(Math.hypot(N.x, N.y, N.z), 1, 1e-9);
    approx(Math.hypot(B.x, B.y, B.z), 1, 1e-9);
    // Pairwise orthogonality
    approx(T.x * N.x + T.y * N.y + T.z * N.z, 0, 1e-9);
    approx(T.x * B.x + T.y * B.y + T.z * B.z, 0, 1e-9);
    approx(N.x * B.x + N.y * B.y + N.z * B.z, 0, 1e-9);
    // Right-handed cross product T x N = B
    approx(T.y * N.z - T.z * N.y, B.x, 1e-9);
    approx(T.z * N.x - T.x * N.z, B.y, 1e-9);
    approx(T.x * N.y - T.y * N.x, B.z, 1e-9);

    // Analytic tangent matches finite difference
    const pA = helix.sampleAtT(t - h);
    const pB = helix.sampleAtT(t + h);
    const len = Math.hypot(pB.x - pA.x, pB.y - pA.y, pB.z - pA.z);
    approx(T.x, (pB.x - pA.x) / len, 1e-4);
    approx(T.y, (pB.y - pA.y) / len, 1e-4);
    approx(T.z, (pB.z - pA.z) / len, 1e-4);
  }

  // Vertical 3D spline parallel to default up (0, 1, 0): never produces NaN or degenerate basis
  const vertical = createSpline3D([
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 10, z: 0 },
  ]);
  const vFrame = vertical.frameAtDistance(5);
  approx(vFrame.position.y, 5, 1e-9);
  approx(vFrame.tangent.y, 1, 1e-9);
  approx(Math.hypot(vFrame.normal.x, vFrame.normal.y, vFrame.normal.z), 1, 1e-9);
  approx(Math.hypot(vFrame.binormal.x, vFrame.binormal.y, vFrame.binormal.z), 1, 1e-9);
  approx(vFrame.tangent.x * vFrame.normal.x + vFrame.tangent.y * vFrame.normal.y + vFrame.tangent.z * vFrame.normal.z, 0, 1e-9);

  // Custom up vector & zero up fallback
  const horiz = createSpline3D([
    { x: 0, y: 0, z: 0 },
    { x: 10, y: 0, z: 0 },
  ]);
  const customNormal = horiz.normalAtT(0.5, { x: 0, y: 0, z: 1 });
  approx(customNormal.z, 1, 1e-9);
  const zeroUpNormal = horiz.normalAtT(0.5, { x: 0, y: 0, z: 0 });
  approx(zeroUpNormal.y, 1, 1e-9);
});

test('LUT-accelerated nearestPoint projects accurately on open and closed 2D & 3D splines', () => {
  // Open 2D curve: verify interior orthogonality and endpoint clamping
  const curve2D = createSpline2D([
    { x: 0, y: 0 },
    { x: 4, y: 4 },
    { x: 8, y: 0 },
    { x: 12, y: 4 },
  ]);
  const query2D: SplinePoint2D = { x: 6, y: 6 };
  const near2D = curve2D.nearestPoint(query2D);
  const tg2D = curve2D.tangentAtT(near2D.t);
  const dot2D = (near2D.point.x - query2D.x) * tg2D.x + (near2D.point.y - query2D.y) * tg2D.y;
  approx(dot2D, 0, 1e-3, 'projection vector should be orthogonal to tangent at interior minimum');
  approx(near2D.distance, Math.hypot(near2D.point.x - query2D.x, near2D.point.y - query2D.y), 1e-9);
  approx(near2D.distanceAlongSpline, curve2D.tToDistance(near2D.t), 1e-9);

  // Beyond start clamps to t = 0
  const beforeStart = curve2D.nearestPoint({ x: -10, y: -10 });
  approx(beforeStart.t, 0, 1e-9);
  approx(beforeStart.distanceAlongSpline, 0, 1e-9);

  // Closed 2D loop: target just behind seam t = 0 projects smoothly near seam
  const closed2D = createSpline2D(
    [
      { x: 10, y: 0 },
      { x: 0, y: 10 },
      { x: -10, y: 0 },
      { x: 0, y: -10 },
    ],
    { closed: true, lutStepsPerSegment: 32 },
  );
  const seamTarget = { x: 12, y: -0.5 };
  const seamNear = closed2D.nearestPoint(seamTarget);
  const seamTg = closed2D.tangentAtT(seamNear.t);
  approx((seamNear.point.x - seamTarget.x) * seamTg.x + (seamNear.point.y - seamTarget.y) * seamTg.y, 0, 1e-3);

  // 3D closed loop projection
  const closed3D = createSpline3D(
    [
      { x: 5, y: 0, z: 0 },
      { x: 0, y: 5, z: 5 },
      { x: -5, y: 0, z: 0 },
      { x: 0, y: -5, z: 5 },
    ],
    { closed: true, lutStepsPerSegment: 32 },
  );
  const q3: SplinePoint3D = { x: 0, y: 8, z: 7 };
  const n3 = closed3D.nearestPoint(q3);
  const tg3 = closed3D.tangentAtT(n3.t);
  const dot3 = (n3.point.x - q3.x) * tg3.x + (n3.point.y - q3.y) * tg3.y + (n3.point.z - q3.z) * tg3.z;
  approx(dot3, 0, 1e-3);
  approx(n3.distance, Math.hypot(n3.point.x - q3.x, n3.point.y - q3.y, n3.point.z - q3.z), 1e-9);
});

test('degenerate inputs, immutability, and NaN/Infinity queries are deterministic and crash-free', () => {
  // Defensive copy: mutating caller array/objects does not affect spline
  const raw = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
  const s = createSpline2D(raw);
  raw[0]!.x = 999;
  raw.push({ x: 50, y: 50 });
  assert.equal(s.points.length, 2);
  approx(s.sampleAtT(0).x, 0, 1e-9);

  // Empty spline
  const empty2 = createSpline2D([]);
  assert.equal(empty2.totalLength, 0);
  assert.equal(empty2.closed, false);
  assert.deepEqual(empty2.sampleAtT(0.5), { x: 0, y: 0 });
  assert.deepEqual(empty2.tangentAtT(0.5), { x: 1, y: 0 });
  approx(empty2.nearestPoint({ x: 3, y: 4 }).distance, 5, 1e-9);

  // Single-point 3D spline
  const single3 = createSpline3D([{ x: 2, y: 3, z: 4 }], { closed: true });
  assert.equal(single3.closed, false);
  assert.equal(single3.totalLength, 0);
  assert.deepEqual(single3.sampleAtDistance(10), { x: 2, y: 3, z: 4 });
  approx(single3.nearestPoint({ x: 2, y: 6, z: 8 }).distance, 5, 1e-9);

  // Coincident points (zero length)
  const zeroLen = createSpline2D([{ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 5 }]);
  assert.equal(zeroLen.totalLength, 0);
  assert.deepEqual(zeroLen.sampleAtDistance(1), { x: 5, y: 5 });
  assert.deepEqual(zeroLen.tangentAtT(0.5), { x: 1, y: 0 });

  // NaN / Infinity safety across all inputs & queries
  const dirty = createSpline3D(
    [
      { x: Number.NaN, y: Number.POSITIVE_INFINITY, z: 0 },
      { x: 4, y: 0, z: Number.NEGATIVE_INFINITY },
    ],
    { tension: Number.NaN, lutStepsPerSegment: -5 },
  );
  approx(dirty.totalLength, 4, 1e-9);
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const p = dirty.sampleAtT(bad);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
    const pd = dirty.sampleAtDistance(bad);
    assert.ok(Number.isFinite(pd.x) && Number.isFinite(pd.y) && Number.isFinite(pd.z));
    const near = dirty.nearestPoint({ x: bad, y: bad, z: bad });
    assert.ok(Number.isFinite(near.t) && Number.isFinite(near.distance));
  }
});
