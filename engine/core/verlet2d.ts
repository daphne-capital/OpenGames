/**
 * Pure deterministic 2D Verlet particle, rope, and cloth physics solver.
 * Safe inside `src/sim/` and headless Node (`tools/sim.mjs`): zero DOM, zero `Math.random()`.
 */

import { clamp } from './math.ts';

const EPS = 1e-9, DEFAULT_GRAVITY_Y = 980, DEFAULT_DAMPING = 0.99;
const DEFAULT_ITERATIONS = 6, DEFAULT_MAX_DT = 0.05, DEFAULT_RESTITUTION = 0.2;

export interface VerletPoint2D {
  readonly id: number; readonly x: number; readonly y: number; readonly prevX: number; readonly prevY: number;
  readonly ax: number; readonly ay: number; readonly invMass: number; readonly radius: number; readonly pinned: boolean;
}

export interface VerletLink2D {
  readonly a: number; readonly b: number; readonly restLength: number;
  readonly stiffness: number; readonly breakThreshold?: number; readonly broken: boolean;
}

export interface VerletBounds2D { readonly minX: number; readonly minY: number; readonly maxX: number; readonly maxY: number; readonly restitution?: number; }
export interface VerletCircleCollider2D { readonly x: number; readonly y: number; readonly radius: number; readonly restitution?: number; }
export interface VerletPointOptions2D { readonly pinned?: boolean; readonly mass?: number; readonly radius?: number; }
export interface VerletRopeOptions2D { readonly pinStart?: boolean; readonly pinEnd?: boolean; readonly stiffness?: number; readonly mass?: number; readonly radius?: number; readonly breakThreshold?: number; }
export interface VerletClothOptions2D { readonly pinTopRow?: boolean; readonly pinTopCorners?: boolean; readonly stiffness?: number; readonly shear?: boolean; readonly mass?: number; readonly radius?: number; readonly breakThreshold?: number; }
export interface VerletWorldConfig2D {
  readonly gravityX?: number; readonly gravityY?: number; readonly damping?: number; readonly iterations?: number;
  readonly bounds?: VerletBounds2D; readonly colliders?: readonly VerletCircleCollider2D[]; readonly maxDt?: number;
}

export interface VerletWorld2D {
  readonly points: readonly VerletPoint2D[];
  readonly links: readonly VerletLink2D[];
  addPoint(x: number, y: number, options?: VerletPointOptions2D): number;
  addLink(a: number, b: number, restLength?: number, stiffness?: number, breakThreshold?: number): number;
  createRope(startX: number, startY: number, endX: number, endY: number, segments: number, options?: VerletRopeOptions2D): readonly number[];
  createClothGrid(x: number, y: number, cols: number, rows: number, spacing: number, options?: VerletClothOptions2D): readonly number[];
  pinPoint(index: number, pinned?: boolean, x?: number, y?: number): boolean;
  applyForce(index: number, fx: number, fy: number): void;
  step(dt: number, iterations?: number, colliders?: readonly VerletCircleCollider2D[]): void;
  reset(): void;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type MutablePoint = Mutable<VerletPoint2D>;
type MutableLink = Mutable<VerletLink2D>;

const finite = (v: number | undefined, fallback = 0): number => (v !== undefined && Number.isFinite(v) ? v : fallback);

function resolveCircle(p: MutablePoint, c: VerletCircleCollider2D): void {
  const cx = finite(c.x), cy = finite(c.y), minDist = Math.max(0, finite(c.radius)) + p.radius;
  if (minDist <= 0) return;
  const dx = p.x - cx, dy = p.y - cy, distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist) return;
  const vx = p.x - p.prevX, vy = p.y - p.prevY, dist = distSq > EPS * EPS ? Math.sqrt(distSq) : 0;
  const nx = dist > 0 ? dx / dist : 0, ny = dist > 0 ? dy / dist : -1;
  p.x = cx + nx * minDist; p.y = cy + ny * minDist;
  const vn = vx * nx + vy * ny;
  const impulse = vn < 0 ? (1 + clamp(finite(c.restitution, DEFAULT_RESTITUTION), 0, 1)) * vn : 0;
  p.prevX = p.x - (vx - impulse * nx); p.prevY = p.y - (vy - impulse * ny);
}

function resolveBounds(p: MutablePoint, b: VerletBounds2D): void {
  const rMinX = Math.min(finite(b.minX), finite(b.maxX)), rMaxX = Math.max(finite(b.minX), finite(b.maxX));
  const rMinY = Math.min(finite(b.minY), finite(b.maxY)), rMaxY = Math.max(finite(b.minY), finite(b.maxY));
  const fitsX = rMinX + p.radius <= rMaxX - p.radius, fitsY = rMinY + p.radius <= rMaxY - p.radius;
  const minX = fitsX ? rMinX + p.radius : (rMinX + rMaxX) * 0.5, maxX = fitsX ? rMaxX - p.radius : minX;
  const minY = fitsY ? rMinY + p.radius : (rMinY + rMaxY) * 0.5, maxY = fitsY ? rMaxY - p.radius : minY;
  const rest = clamp(finite(b.restitution, DEFAULT_RESTITUTION), 0, 1);
  const vx = p.x - p.prevX, vy = p.y - p.prevY, cx = clamp(p.x, minX, maxX), cy = clamp(p.y, minY, maxY);
  if (cx !== p.x) { const hitLeft = p.x < minX; p.x = cx; if ((hitLeft && vx < 0) || (!hitLeft && vx > 0)) p.prevX = p.x + vx * rest; }
  if (cy !== p.y) { const hitTop = p.y < minY; p.y = cy; if ((hitTop && vy < 0) || (!hitTop && vy > 0)) p.prevY = p.y + vy * rest; }
}

/** Create a pure deterministic 2D Verlet physics world for ropes, cloth, and soft chains. */
export function createVerletWorld2D(config?: VerletWorldConfig2D): VerletWorld2D {
  const gravityX = finite(config?.gravityX, 0), gravityY = finite(config?.gravityY, DEFAULT_GRAVITY_Y);
  const damping = clamp(finite(config?.damping, DEFAULT_DAMPING), 0, 1);
  const defaultIters = clamp(Math.round(finite(config?.iterations, DEFAULT_ITERATIONS)), 1, 64);
  const maxDt = Math.max(EPS, finite(config?.maxDt, DEFAULT_MAX_DT));
  const bounds: VerletBounds2D | undefined = config?.bounds ? Object.freeze({ ...config.bounds }) : undefined;
  const staticColliders: readonly VerletCircleCollider2D[] = config?.colliders
    ? Object.freeze(config.colliders.map((c) => Object.freeze({ ...c }))) : Object.freeze([]);
  const pts: MutablePoint[] = [], lnks: MutableLink[] = [];
  let prevDt = 0;

  const addPoint = (x: number, y: number, options?: VerletPointOptions2D): number => {
    const px = finite(x), py = finite(y), rawMass = finite(options?.mass, 1), mass = rawMass > EPS ? rawMass : 1;
    const id = pts.length;
    pts.push({ id, x: px, y: py, prevX: px, prevY: py, ax: 0, ay: 0, invMass: 1 / mass, radius: Math.max(0, finite(options?.radius, 0)), pinned: Boolean(options?.pinned) });
    return id;
  };

  const addLink = (a: number, b: number, restLength?: number, stiffness = 1, breakThreshold?: number): number => {
    const pa = Number.isInteger(a) ? pts[a] : undefined, pb = Number.isInteger(b) ? pts[b] : undefined;
    if (!pa || !pb || a === b) return -1;
    const rest = restLength !== undefined && Number.isFinite(restLength) && restLength >= 0 ? restLength : Math.hypot(pb.x - pa.x, pb.y - pa.y);
    const tear = breakThreshold !== undefined && Number.isFinite(breakThreshold) && breakThreshold > 0 ? breakThreshold : undefined;
    lnks.push({ a, b, restLength: rest, stiffness: clamp(finite(stiffness, 1), 0, 1), breakThreshold: tear, broken: false });
    return lnks.length - 1;
  };

  const createRope = (startX: number, startY: number, endX: number, endY: number, segments: number, options?: VerletRopeOptions2D): readonly number[] => {
    const count = Math.max(1, Math.round(finite(segments, 1))), sx = finite(startX), sy = finite(startY), ex = finite(endX), ey = finite(endY);
    const pinStart = options?.pinStart ?? true, pinEnd = options?.pinEnd ?? false, ids: number[] = [];
    for (let i = 0; i <= count; i += 1) {
      const t = i / count;
      ids.push(addPoint(sx + (ex - sx) * t, sy + (ey - sy) * t, { pinned: (i === 0 && pinStart) || (i === count && pinEnd), mass: options?.mass, radius: options?.radius }));
    }
    const segLen = Math.hypot(ex - sx, ey - sy) / count;
    for (let i = 0; i < count; i += 1) addLink(ids[i]!, ids[i + 1]!, segLen, options?.stiffness ?? 1, options?.breakThreshold);
    return ids;
  };

  const createClothGrid = (x: number, y: number, cols: number, rows: number, spacing: number, options?: VerletClothOptions2D): readonly number[] => {
    const cCount = Math.max(1, Math.round(finite(cols, 2))), rCount = Math.max(1, Math.round(finite(rows, 2)));
    const gap = Math.max(0, finite(spacing, 10)), ox = finite(x), oy = finite(y);
    const pinCorners = Boolean(options?.pinTopCorners), pinRow = !pinCorners && (options?.pinTopRow ?? true), ids: number[] = [];
    for (let r = 0; r < rCount; r += 1) {
      for (let c = 0; c < cCount; c += 1) {
        ids.push(addPoint(ox + c * gap, oy + r * gap, { pinned: r === 0 && (pinRow || (pinCorners && (c === 0 || c === cCount - 1))), mass: options?.mass, radius: options?.radius }));
      }
    }
    const stiff = options?.stiffness ?? 1, tear = options?.breakThreshold, diag = gap * Math.SQRT2;
    for (let r = 0; r < rCount; r += 1) {
      for (let c = 0; c < cCount; c += 1) {
        const idx = ids[r * cCount + c]!;
        if (c + 1 < cCount) addLink(idx, ids[r * cCount + c + 1]!, gap, stiff, tear);
        if (r + 1 < rCount) addLink(idx, ids[(r + 1) * cCount + c]!, gap, stiff, tear);
        if (options?.shear && c + 1 < cCount && r + 1 < rCount) {
          addLink(idx, ids[(r + 1) * cCount + c + 1]!, diag, stiff, tear);
          addLink(ids[r * cCount + c + 1]!, ids[(r + 1) * cCount + c]!, diag, stiff, tear);
        }
      }
    }
    return ids;
  };

  const pinPoint = (index: number, pinned = true, x?: number, y?: number): boolean => {
    const p = Number.isInteger(index) ? pts[index] : undefined;
    if (!p) return false;
    p.pinned = pinned;
    if (x !== undefined && Number.isFinite(x)) { p.x = x; p.prevX = x; }
    if (y !== undefined && Number.isFinite(y)) { p.y = y; p.prevY = y; }
    if (pinned) { p.prevX = p.x; p.prevY = p.y; p.ax = 0; p.ay = 0; }
    return true;
  };

  const applyForce = (index: number, fx: number, fy: number): void => {
    const p = Number.isInteger(index) ? pts[index] : undefined;
    if (!p || p.pinned || !Number.isFinite(fx) || !Number.isFinite(fy)) return;
    p.ax += fx * p.invMass; p.ay += fy * p.invMass;
  };

  const step = (dt: number, iterations?: number, colliders?: readonly VerletCircleCollider2D[]): void => {
    if (!Number.isFinite(dt) || dt <= 0) return;
    const safeDt = clamp(dt, 0, maxDt), dt2 = safeDt * safeDt, dtRatio = prevDt > EPS ? safeDt / prevDt : 1;
    const dampFactor = damping <= 0 ? 0 : damping >= 1 ? 1 : Math.pow(damping, safeDt * 60);
    const iters = iterations !== undefined && Number.isFinite(iterations) ? clamp(Math.round(iterations), 1, 64) : defaultIters;
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i]!;
      if (p.pinned) { p.prevX = p.x; p.prevY = p.y; p.ax = 0; p.ay = 0; continue; }
      const vx = (p.x - p.prevX) * dtRatio * dampFactor, vy = (p.y - p.prevY) * dtRatio * dampFactor;
      p.prevX = p.x; p.prevY = p.y;
      p.x += vx + (gravityX + p.ax) * dt2; p.y += vy + (gravityY + p.ay) * dt2;
      p.ax = 0; p.ay = 0;
    }
    const hasCol = staticColliders.length > 0 || (colliders !== undefined && colliders.length > 0) || bounds !== undefined;
    for (let iter = 0; iter < iters; iter += 1) {
      for (let i = 0; i < lnks.length; i += 1) {
        const link = lnks[i]!;
        if (link.broken) continue;
        const pa = pts[link.a], pb = pts[link.b];
        if (!pa || !pb) continue;
        const wa = pa.pinned ? 0 : pa.invMass, wb = pb.pinned ? 0 : pb.invMass, wSum = wa + wb;
        if (wSum <= EPS) continue;
        const dx = pb.x - pa.x, dy = pb.y - pa.y, dist = Math.hypot(dx, dy);
        if (link.breakThreshold !== undefined && dist > link.breakThreshold) { link.broken = true; continue; }
        if (dist <= EPS) {
          if (link.restLength > EPS) { const corr = (link.restLength * link.stiffness) / wSum; pa.x -= corr * wa; pb.x += corr * wb; }
          continue;
        }
        const diff = ((dist - link.restLength) / dist) * link.stiffness / wSum;
        if (wa > 0) { pa.x += dx * diff * wa; pa.y += dy * diff * wa; }
        if (wb > 0) { pb.x -= dx * diff * wb; pb.y -= dy * diff * wb; }
      }
      if (!hasCol) continue;
      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i]!;
        if (p.pinned) continue;
        for (let j = 0; j < staticColliders.length; j += 1) resolveCircle(p, staticColliders[j]!);
        if (colliders) for (let j = 0; j < colliders.length; j += 1) resolveCircle(p, colliders[j]!);
        if (bounds) resolveBounds(p, bounds);
      }
    }
    prevDt = safeDt;
  };

  const reset = (): void => { pts.length = 0; lnks.length = 0; prevDt = 0; };
  return { points: pts, links: lnks, addPoint, addLink, createRope, createClothGrid, pinPoint, applyForce, step, reset };
}
