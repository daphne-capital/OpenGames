/**
 * NaN-proof deterministic 2D & 3D math utilities for OpenGames.
 */

const TWO_PI = Math.PI * 2;
const SAFE_EPSILON = 1e-9;

export interface SafeVec2 {
  readonly x: number;
  readonly y: number;
  readonly len: number;
}

export interface SafeVec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly len: number;
}

const ZERO_VEC2: SafeVec2 = Object.freeze({ x: 0, y: 0, len: 0 });
const ZERO_VEC3: SafeVec3 = Object.freeze({ x: 0, y: 0, z: 0, len: 0 });

export function clamp(value: number, min: number, max: number): number {
  const lo = min < max ? min : max;
  const hi = min < max ? max : min;
  if (value < lo) return lo;
  if (value > hi) return hi;
  return value;
}

export function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  const safeLambda = lambda > 0 ? lambda : 0;
  const safeDt = dt > 0 ? dt : 0;
  return lerp(current, target, 1 - Math.exp(-safeLambda * safeDt));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (Math.abs(span) < SAFE_EPSILON) {
    return x < edge0 ? 0 : 1;
  }
  const t = clamp((x - edge0) / span, 0, 1);
  return t * t * (3 - 2 * t);
}

export function wrapAngle(radians: number): number {
  if (!Number.isFinite(radians)) {
    return 0;
  }
  let wrapped = (radians + Math.PI) % TWO_PI;
  if (wrapped < 0) {
    wrapped += TWO_PI;
  }
  return wrapped - Math.PI;
}

export function dist2D(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function dist3D(
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
): number {
  return Math.hypot(x2 - x1, y2 - y1, z2 - z1);
}

export function normalizeSafe2D(x: number, y: number): SafeVec2 {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return ZERO_VEC2;
  }
  const len = Math.hypot(x, y);
  if (len < SAFE_EPSILON) {
    return ZERO_VEC2;
  }
  return { x: x / len, y: y / len, len };
}

export function normalizeSafe3D(x: number, y: number, z: number): SafeVec3 {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return ZERO_VEC3;
  }
  const len = Math.hypot(x, y, z);
  if (len < SAFE_EPSILON) {
    return ZERO_VEC3;
  }
  return { x: x / len, y: y / len, z: z / len, len };
}

export function moveTowards(current: number, target: number, maxDelta: number): number {
  if (maxDelta <= 0) return current;
  const diff = target - current;
  if (Math.abs(diff) <= maxDelta) return target;
  return current + Math.sign(diff) * maxDelta;
}
