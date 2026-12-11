/**
 * Pure deterministic 2D geometric optics & laser beam tracer (`engine/core/optics2d.ts`).
 * Iterative BFS tracing across mirrors, splitters, blockers, and receivers with angle reflection,
 * one-sided backface absorption, receiver hit aggregation, and bounce/segment/intensity guards.
 * Zero DOM, wall-clock, or `Math.random()` dependencies — safe inside `src/sim/`.
 */

import { clamp, normalizeSafe2D } from './math.ts';

export type OpticsElementKind = 'mirror' | 'splitter' | 'blocker' | 'receiver';
export interface OpticsVec2 { readonly x: number; readonly y: number }

export interface OpticsElement2D {
  readonly id: string; readonly kind: OpticsElementKind;
  readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number;
  readonly reflectance?: number; readonly transmittance?: number;
  /** When true, only the front face (left-hand normal of p1->p2) is active; backface absorbs. */
  readonly oneSided?: boolean; readonly color?: string;
}

export interface OpticsElementSpec2D {
  readonly id: string; readonly kind: OpticsElementKind;
  readonly cx: number; readonly cy: number; readonly length: number; readonly angle?: number;
  readonly reflectance?: number; readonly transmittance?: number;
  readonly oneSided?: boolean; readonly color?: string;
}

export interface OpticsBeamSegment2D {
  readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number;
  readonly dx: number; readonly dy: number; readonly length: number;
  readonly intensity: number; readonly depth: number;
  readonly hitElementId: string | null; readonly hitKind: OpticsElementKind | null;
  readonly backfaceHit: boolean; readonly color?: string;
}

export interface OpticsReceiverHit2D {
  readonly elementId: string; readonly totalIntensity: number;
  readonly hitCount: number; readonly maxIntensity: number;
}

export interface OpticsTraceOptions2D {
  readonly originX: number; readonly originY: number;
  readonly dirX: number; readonly dirY: number;
  readonly elements: readonly OpticsElement2D[];
  readonly maxDistance?: number; readonly maxBounces?: number; readonly maxSegments?: number;
  readonly minIntensity?: number; readonly initialIntensity?: number; readonly rayEpsilon?: number;
  readonly color?: string;
}

export interface OpticsTraceResult2D {
  readonly segments: readonly OpticsBeamSegment2D[];
  readonly receiverHits: Readonly<Record<string, OpticsReceiverHit2D>>;
  readonly hitReceiverIds: readonly string[];
  readonly totalLength: number;
  readonly truncated: boolean;
}

interface QueuedRay {
  readonly ox: number; readonly oy: number; readonly dx: number; readonly dy: number;
  readonly intensity: number; readonly depth: number; readonly sourceIndex: number; readonly color?: string;
}

const PARALLEL_EPS = 1e-9;
const SEGMENT_U_EPS = 1e-9;
const finiteOr = (v: number | undefined, fallback: number): number =>
  v !== undefined && Number.isFinite(v) ? v : fallback;

/** Reflects a 2D direction vector across a surface normal, returning a unit vector (or zero if invalid). */
export function reflectDirection2D(dx: number, dy: number, nx: number, ny: number): OpticsVec2 {
  const d = normalizeSafe2D(dx, dy);
  const n = normalizeSafe2D(nx, ny);
  if (d.len === 0) return { x: 0, y: 0 };
  if (n.len === 0) return { x: d.x, y: d.y };
  const dot = d.x * n.x + d.y * n.y;
  const r = normalizeSafe2D(d.x - 2 * dot * n.x, d.y - 2 * dot * n.y);
  return { x: r.x, y: r.y };
}

/** Builds a line-segment optical element from center, length, and tangent angle in radians (0 = +X, front normal = +Y). */
export function createOpticsElement2D(spec: OpticsElementSpec2D): OpticsElement2D {
  const cx = finiteOr(spec.cx, 0);
  const cy = finiteOr(spec.cy, 0);
  const half = Number.isFinite(spec.length) && spec.length > 0 ? spec.length * 0.5 : 0;
  const angle = finiteOr(spec.angle, 0);
  const hx = Math.cos(angle) * half;
  const hy = Math.sin(angle) * half;
  return {
    id: spec.id, kind: spec.kind, x1: cx - hx, y1: cy - hy, x2: cx + hx, y2: cy + hy,
    ...(spec.reflectance !== undefined ? { reflectance: clamp(finiteOr(spec.reflectance, 0), 0, 1) } : {}),
    ...(spec.transmittance !== undefined ? { transmittance: clamp(finiteOr(spec.transmittance, 0), 0, 1) } : {}),
    ...(spec.oneSided !== undefined ? { oneSided: spec.oneSided } : {}),
    ...(spec.color !== undefined ? { color: spec.color } : {}),
  };
}

/** Traces a 2D laser beam iteratively via BFS across mirrors, splitters, blockers, and receivers. */
export function traceLaserBeam2D(options: OpticsTraceOptions2D): OpticsTraceResult2D {
  const empty: OpticsTraceResult2D = {
    segments: [], receiverHits: {}, hitReceiverIds: [], totalLength: 0, truncated: false,
  };
  if (!Number.isFinite(options.originX) || !Number.isFinite(options.originY)) return empty;
  const initDir = normalizeSafe2D(options.dirX, options.dirY);
  if (initDir.len === 0) return empty;

  const maxDistance = Math.max(0, finiteOr(options.maxDistance, 1000));
  const maxBounces = Math.max(0, Math.floor(finiteOr(options.maxBounces, 16)));
  const maxSegments = Math.max(0, Math.floor(finiteOr(options.maxSegments, 128)));
  const minIntensity = Math.max(0, finiteOr(options.minIntensity, 0.01));
  const initialIntensity = finiteOr(options.initialIntensity, 1);
  const rayEpsilon = Math.max(0, finiteOr(options.rayEpsilon, 1e-4));
  if (maxDistance <= 0 || initialIntensity <= 0 || initialIntensity < minIntensity) return empty;

  const segments: OpticsBeamSegment2D[] = [];
  const receiverHits: Record<string, OpticsReceiverHit2D> = {};
  const hitReceiverIds: string[] = [];
  const queue: QueuedRay[] = [];
  const pushRay = (ox: number, oy: number, dx: number, dy: number, intensity: number, depth: number, sourceIndex: number, color?: string): void => {
    queue.push({ ox, oy, dx, dy, intensity, depth, sourceIndex, ...(color !== undefined ? { color } : {}) });
  };
  pushRay(options.originX, options.originY, initDir.x, initDir.y, initialIntensity, 0, -1, options.color);

  let head = 0, totalLength = 0, truncated = false;

  while (head < queue.length) {
    if (segments.length >= maxSegments) { truncated = true; break; }
    const ray = queue[head++]!;
    let bestT = maxDistance, bestIndex = -1, bestNx = 0, bestNy = 0;

    for (let i = 0; i < options.elements.length; i += 1) {
      if (i === ray.sourceIndex) continue;
      const el = options.elements[i]!;
      if (!Number.isFinite(el.x1) || !Number.isFinite(el.y1) || !Number.isFinite(el.x2) || !Number.isFinite(el.y2)) continue;
      const sx = el.x2 - el.x1, sy = el.y2 - el.y1;
      const normal = normalizeSafe2D(-sy, sx);
      if (normal.len === 0) continue;
      const denom = ray.dx * sy - ray.dy * sx;
      if (Math.abs(denom) < PARALLEL_EPS) continue;
      const wx = el.x1 - ray.ox, wy = el.y1 - ray.oy;
      const t = (wx * sy - wy * sx) / denom;
      if (t <= rayEpsilon || t > maxDistance || (bestIndex >= 0 && t >= bestT)) continue;
      const u = (wx * ray.dy - wy * ray.dx) / denom;
      if (u < -SEGMENT_U_EPS || u > 1 + SEGMENT_U_EPS) continue;
      bestT = t; bestIndex = i; bestNx = normal.x; bestNy = normal.y;
    }

    const hx = ray.ox + ray.dx * bestT, hy = ray.oy + ray.dy * bestT;
    totalLength += bestT;
    const hitEl = bestIndex >= 0 ? options.elements[bestIndex]! : null;
    const backfaceHit = hitEl !== null && Boolean(hitEl.oneSided && ray.dx * bestNx + ray.dy * bestNy >= 0);

    segments.push({
      x1: ray.ox, y1: ray.oy, x2: hx, y2: hy, dx: ray.dx, dy: ray.dy,
      length: bestT, intensity: ray.intensity, depth: ray.depth,
      hitElementId: hitEl ? hitEl.id : null, hitKind: hitEl ? hitEl.kind : null, backfaceHit,
      ...(ray.color !== undefined ? { color: ray.color } : {}),
    });
    if (!hitEl || backfaceHit || hitEl.kind === 'blocker') continue;

    if (hitEl.kind === 'receiver') {
      const prev = receiverHits[hitEl.id];
      if (!prev) hitReceiverIds.push(hitEl.id);
      receiverHits[hitEl.id] = {
        elementId: hitEl.id, totalIntensity: (prev?.totalIntensity ?? 0) + ray.intensity,
        hitCount: (prev?.hitCount ?? 0) + 1, maxIntensity: Math.max(prev?.maxIntensity ?? 0, ray.intensity),
      };
      continue;
    }

    const nextColor = hitEl.color ?? ray.color;
    const reflIntensity = ray.intensity * clamp(finiteOr(hitEl.reflectance, hitEl.kind === 'mirror' ? 1 : 0.5), 0, 1);
    const transIntensity = hitEl.kind === 'splitter' ? ray.intensity * clamp(finiteOr(hitEl.transmittance, 0.5), 0, 1) : 0;
    const wantsRefl = reflIntensity >= minIntensity && reflIntensity > 0;
    const wantsTrans = hitEl.kind === 'splitter' && transIntensity >= minIntensity && transIntensity > 0;
    if (!wantsRefl && !wantsTrans) continue;
    if (ray.depth >= maxBounces) { truncated = true; continue; }

    if (wantsRefl) {
      const r = reflectDirection2D(ray.dx, ray.dy, bestNx, bestNy);
      pushRay(hx, hy, r.x, r.y, reflIntensity, ray.depth + 1, bestIndex, nextColor);
    }
    if (wantsTrans) pushRay(hx, hy, ray.dx, ray.dy, transIntensity, ray.depth + 1, bestIndex, nextColor);
  }

  return { segments, receiverHits, hitReceiverIds, totalLength, truncated };
}
