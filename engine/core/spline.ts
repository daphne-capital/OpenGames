/**
 * Pure deterministic 2D & 3D Catmull-Rom splines with uniform arc-length LUT,
 * analytic tangents, stable normal/binormal frames, and nearest-point projection.
 * Safe in pure Node (`src/sim/`, tests) and browsers: zero DOM, zero `Math.random()`.
 */

import { clamp, lerp, normalizeSafe3D } from './math.ts';

const EPS = 1e-9, DIFF_EPS = 1e-4, INV_PHI = (Math.sqrt(5) - 1) * 0.5, DEFAULT_LUT_STEPS = 16;

export interface SplinePoint2D { readonly x: number; readonly y: number; }
export interface SplinePoint3D { readonly x: number; readonly y: number; readonly z: number; }
export interface SplineOptions { readonly closed?: boolean; readonly tension?: number; readonly lutStepsPerSegment?: number; }
export interface SplineFrame2D { readonly position: SplinePoint2D; readonly tangent: SplinePoint2D; readonly normal: SplinePoint2D; }
export interface SplineFrame3D { readonly position: SplinePoint3D; readonly tangent: SplinePoint3D; readonly normal: SplinePoint3D; readonly binormal: SplinePoint3D; }
export interface NearestPointResult2D { readonly point: SplinePoint2D; readonly t: number; readonly distance: number; readonly distanceAlongSpline: number; }
export interface NearestPointResult3D { readonly point: SplinePoint3D; readonly t: number; readonly distance: number; readonly distanceAlongSpline: number; }

export interface Spline2D {
  readonly points: readonly SplinePoint2D[];
  readonly closed: boolean;
  readonly totalLength: number;
  sampleAtT(t: number): SplinePoint2D;
  sampleAtDistance(distance: number): SplinePoint2D;
  tangentAtT(t: number): SplinePoint2D;
  normalAtT(t: number): SplinePoint2D;
  frameAtT(t: number): SplineFrame2D;
  frameAtDistance(distance: number): SplineFrame2D;
  distanceToT(distance: number): number;
  tToDistance(t: number): number;
  nearestPoint(target: SplinePoint2D): NearestPointResult2D;
}

export interface Spline3D {
  readonly points: readonly SplinePoint3D[];
  readonly closed: boolean;
  readonly totalLength: number;
  sampleAtT(t: number): SplinePoint3D;
  sampleAtDistance(distance: number): SplinePoint3D;
  tangentAtT(t: number): SplinePoint3D;
  normalAtT(t: number, up?: SplinePoint3D): SplinePoint3D;
  frameAtT(t: number, up?: SplinePoint3D): SplineFrame3D;
  frameAtDistance(distance: number, up?: SplinePoint3D): SplineFrame3D;
  distanceToT(distance: number): number;
  tToDistance(t: number): number;
  nearestPoint(target: SplinePoint3D): NearestPointResult3D;
}

const finite = (v: number): number => (Number.isFinite(v) ? v : 0);

function normalizeT(t: number, closed: boolean): number {
  if (!Number.isFinite(t)) return 0;
  if (!closed) return clamp(t, 0, 1);
  const w = ((t % 1) + 1) % 1;
  return w >= 1 ? 0 : w;
}

function evalAxis(arr: Float64Array, n: number, seg: number, u: number, s: number, closed: boolean, deriv: boolean): number {
  const p1 = arr[seg % n] ?? 0, p2 = arr[(seg + 1) % n] ?? 0;
  const p0 = closed ? (arr[(seg - 1 + n) % n] ?? p1) : (seg > 0 ? (arr[seg - 1] ?? p1) : 2 * p1 - p2);
  const p3 = closed ? (arr[(seg + 2) % n] ?? p2) : (seg + 2 < n ? (arr[seg + 2] ?? p2) : 2 * p2 - p1);
  const u2 = u * u, m1 = s * (p2 - p0), m2 = s * (p3 - p1);
  if (deriv) return (6 * u2 - 6 * u) * p1 + (3 * u2 - 4 * u + 1) * m1 + (-6 * u2 + 6 * u) * p2 + (3 * u2 - 2 * u) * m2;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}

function createSplineCore(xs: Float64Array, ys: Float64Array, zs: Float64Array | null, options?: SplineOptions) {
  const n = xs.length;
  const closed = Boolean(options?.closed) && n >= 2;
  const tension = options?.tension !== undefined && Number.isFinite(options.tension) ? clamp(options.tension, 0, 1) : 0;
  const rawSteps = options?.lutStepsPerSegment;
  const stepsPerSeg = rawSteps !== undefined && Number.isFinite(rawSteps) ? clamp(Math.round(rawSteps), 2, 256) : DEFAULT_LUT_STEPS;
  const s = (1 - tension) * 0.5, segCount = n >= 2 ? (closed ? n : n - 1) : 0;
  const fx = xs[0] ?? 0, fy = ys[0] ?? 0, fz = zs ? (zs[0] ?? 0) : 0;

  const evalAt = (t: number, deriv: boolean): readonly [number, number, number] => {
    if (segCount === 0) return deriv ? [0, 0, 0] : [fx, fy, fz];
    const scaled = normalizeT(t, closed) * segCount;
    const atEnd = !closed && scaled >= segCount;
    const seg = atEnd ? segCount - 1 : Math.min(segCount - 1, Math.floor(scaled));
    const u = atEnd ? 1 : scaled - seg;
    return [evalAxis(xs, n, seg, u, s, closed, deriv), evalAxis(ys, n, seg, u, s, closed, deriv), zs ? evalAxis(zs, n, seg, u, s, closed, deriv) : 0];
  };

  const tangentAt = (t: number): readonly [number, number, number] => {
    if (segCount === 0) return [1, 0, 0];
    const [dx, dy, dz] = evalAt(t, true);
    const norm = normalizeSafe3D(dx, dy, dz);
    if (norm.len > 0) return [norm.x, norm.y, norm.z];
    const nt = normalizeT(t, closed);
    const [ax, ay, az] = evalAt(closed ? nt - DIFF_EPS : Math.max(0, nt - DIFF_EPS), false);
    const [bx, by, bz] = evalAt(closed ? nt + DIFF_EPS : Math.min(1, nt + DIFF_EPS), false);
    const fd = normalizeSafe3D(bx - ax, by - ay, bz - az);
    return fd.len > 0 ? [fd.x, fd.y, fd.z] : [1, 0, 0];
  };

  const lutCount = segCount > 0 ? segCount * stepsPerSeg + 1 : 1, lutLast = lutCount - 1;
  const lutDist = new Float64Array(lutCount), lutX = new Float64Array(lutCount), lutY = new Float64Array(lutCount);
  const lutZ = zs ? new Float64Array(lutCount) : null;
  let totalLength = 0;
  for (let i = 0; i < lutCount; i += 1) {
    const [px, py, pz] = segCount > 0 ? evalAt(i / lutLast, false) : [fx, fy, fz];
    lutX[i] = px; lutY[i] = py;
    if (lutZ) lutZ[i] = pz;
    if (i > 0) {
      totalLength += Math.hypot(px - (lutX[i - 1] ?? px), py - (lutY[i - 1] ?? py), lutZ ? pz - (lutZ[i - 1] ?? pz) : 0);
      lutDist[i] = totalLength;
    }
  }

  const distanceToT = (distance: number): number => {
    if (lutLast <= 0 || totalLength <= EPS || !Number.isFinite(distance)) return 0;
    const raw = closed ? (((distance % totalLength) + totalLength) % totalLength) : clamp(distance, 0, totalLength);
    const target = closed && raw >= totalLength ? 0 : raw;
    let lo = 0, hi = lutLast;
    while (lo + 1 < hi) { const mid = (lo + hi) >>> 1; if ((lutDist[mid] ?? 0) <= target) lo = mid; else hi = mid; }
    const d0 = lutDist[lo] ?? 0, span = (lutDist[hi] ?? totalLength) - d0;
    return lerp(lo / lutLast, hi / lutLast, span > EPS ? clamp((target - d0) / span, 0, 1) : 0);
  };

  const tToDistance = (t: number): number => {
    if (lutLast <= 0 || totalLength <= EPS) return 0;
    const scaled = normalizeT(t, closed) * lutLast, idx = Math.min(lutLast - 1, Math.floor(scaled));
    return lerp(lutDist[idx] ?? 0, lutDist[idx + 1] ?? totalLength, scaled - idx);
  };

  const nearestT = (tx: number, ty: number, tz: number): number => {
    if (segCount === 0) return 0;
    let bestIdx = 0, bestSq = Number.POSITIVE_INFINITY;
    for (let i = 0; i < lutCount; i += 1) {
      const dx = (lutX[i] ?? 0) - tx, dy = (lutY[i] ?? 0) - ty, dz = lutZ ? (lutZ[i] ?? 0) - tz : 0;
      const sq = dx * dx + dy * dy + dz * dz;
      if (sq < bestSq) { bestSq = sq; bestIdx = i; }
    }
    const distSqAt = (u: number): number => {
      const [px, py, pz] = evalAt(u, false);
      const dx = px - tx, dy = py - ty, dz = zs ? pz - tz : 0;
      return dx * dx + dy * dy + dz * dz;
    };
    const step = 1 / lutLast, center = bestIdx / lutLast;
    let a = closed ? center - step : Math.max(0, center - step), b = closed ? center + step : Math.min(1, center + step);
    let c = b - (b - a) * INV_PHI, d = a + (b - a) * INV_PHI, fc = distSqAt(c), fd = distSqAt(d);
    for (let i = 0; i < 18; i += 1) {
      if (fc < fd) { b = d; d = c; fd = fc; c = b - (b - a) * INV_PHI; fc = distSqAt(c); }
      else { a = c; c = d; fc = fd; d = a + (b - a) * INV_PHI; fd = distSqAt(d); }
    }
    let bestT = center, bestD = distSqAt(center);
    for (const cand of closed ? [(a + b) * 0.5] : [(a + b) * 0.5, 0, 1]) {
      const val = distSqAt(cand);
      if (val < bestD) { bestD = val; bestT = cand; }
    }
    return normalizeT(bestT, closed);
  };

  return { closed, totalLength, evalAt, tangentAt, distanceToT, tToDistance, nearestT };
}

function buildFrame3D(position: SplinePoint3D, tangent: SplinePoint3D, up?: SplinePoint3D): SplineFrame3D {
  const u = up ? normalizeSafe3D(up.x, up.y, up.z) : { x: 0, y: 1, z: 0, len: 1 };
  let rx = u.len > 0 ? u.x : 0, ry = u.len > 0 ? u.y : 1, rz = u.len > 0 ? u.z : 0;
  if (Math.abs(tangent.x * rx + tangent.y * ry + tangent.z * rz) > 0.999) {
    if (Math.abs(tangent.x) < 0.9) { rx = 1; ry = 0; rz = 0; } else { rx = 0; ry = 0; rz = 1; }
  }
  const b = normalizeSafe3D(tangent.y * rz - tangent.z * ry, tangent.z * rx - tangent.x * rz, tangent.x * ry - tangent.y * rx);
  const binormal: SplinePoint3D = b.len > 0 ? { x: b.x, y: b.y, z: b.z } : { x: 0, y: 0, z: 1 };
  const n = normalizeSafe3D(binormal.y * tangent.z - binormal.z * tangent.y, binormal.z * tangent.x - binormal.x * tangent.z, binormal.x * tangent.y - binormal.y * tangent.x);
  return { position, tangent, normal: n.len > 0 ? { x: n.x, y: n.y, z: n.z } : { x: 0, y: 1, z: 0 }, binormal };
}

/** Create a pure deterministic 2D Catmull-Rom spline with uniform arc-length LUT and nearest-point projection. */
export function createSpline2D(controlPoints: readonly SplinePoint2D[], options?: SplineOptions): Spline2D {
  const pts: readonly SplinePoint2D[] = Object.freeze(controlPoints.map((p) => Object.freeze({ x: finite(p.x), y: finite(p.y) })));
  const xs = Float64Array.from(pts, (p) => p.x), ys = Float64Array.from(pts, (p) => p.y);
  const core = createSplineCore(xs, ys, null, options);
  const sampleAtT = (t: number): SplinePoint2D => { const [x, y] = core.evalAt(t, false); return { x, y }; };
  const tangentAtT = (t: number): SplinePoint2D => { const [x, y] = core.tangentAt(t); return { x, y }; };
  const frameAtT = (t: number): SplineFrame2D => { const tg = tangentAtT(t); return { position: sampleAtT(t), tangent: tg, normal: { x: -tg.y, y: tg.x } }; };
  return {
    points: pts, closed: core.closed, totalLength: core.totalLength,
    sampleAtT, sampleAtDistance: (d) => sampleAtT(core.distanceToT(d)),
    tangentAtT, normalAtT: (t) => { const tg = tangentAtT(t); return { x: -tg.y, y: tg.x }; },
    frameAtT, frameAtDistance: (d) => frameAtT(core.distanceToT(d)),
    distanceToT: core.distanceToT, tToDistance: core.tToDistance,
    nearestPoint: (target) => {
      const tx = finite(target.x), ty = finite(target.y), t = core.nearestT(tx, ty, 0), point = sampleAtT(t);
      return { point, t, distance: Math.hypot(point.x - tx, point.y - ty), distanceAlongSpline: core.tToDistance(t) };
    },
  };
}

/** Create a pure deterministic 3D Catmull-Rom spline with uniform arc-length LUT, stable 3D frames, and nearest-point projection. */
export function createSpline3D(controlPoints: readonly SplinePoint3D[], options?: SplineOptions): Spline3D {
  const pts: readonly SplinePoint3D[] = Object.freeze(controlPoints.map((p) => Object.freeze({ x: finite(p.x), y: finite(p.y), z: finite(p.z) })));
  const xs = Float64Array.from(pts, (p) => p.x), ys = Float64Array.from(pts, (p) => p.y), zs = Float64Array.from(pts, (p) => p.z);
  const core = createSplineCore(xs, ys, zs, options);
  const sampleAtT = (t: number): SplinePoint3D => { const [x, y, z] = core.evalAt(t, false); return { x, y, z }; };
  const tangentAtT = (t: number): SplinePoint3D => { const [x, y, z] = core.tangentAt(t); return { x, y, z }; };
  const frameAtT = (t: number, up?: SplinePoint3D): SplineFrame3D => buildFrame3D(sampleAtT(t), tangentAtT(t), up);
  return {
    points: pts, closed: core.closed, totalLength: core.totalLength,
    sampleAtT, sampleAtDistance: (d) => sampleAtT(core.distanceToT(d)),
    tangentAtT, normalAtT: (t, up) => frameAtT(t, up).normal,
    frameAtT, frameAtDistance: (d, up) => frameAtT(core.distanceToT(d), up),
    distanceToT: core.distanceToT, tToDistance: core.tToDistance,
    nearestPoint: (target) => {
      const tx = finite(target.x), ty = finite(target.y), tz = finite(target.z), t = core.nearestT(tx, ty, tz), point = sampleAtT(t);
      return { point, t, distance: Math.hypot(point.x - tx, point.y - ty, point.z - tz), distanceAlongSpline: core.tToDistance(t) };
    },
  };
}
