/**
 * Deterministic 2D Physics barrel & collision primitives:
 * overlapAABB2D, overlapCircle2D, overlapCircleAABB2D, sweepAABB2D,
 * Tilemap2D, raycastTilemap2D, and CharacterMover2D.
 */

import { clamp } from '../core/math.ts';
import {
  CharacterMover2D,
  type CharacterMoveInput2D,
  type CharacterMover2DConfig,
} from './character2d.ts';
import { raycastTilemap2D, type RaycastHit2D } from './raycast2d.ts';
import {
  Tilemap2D,
  type AABB2D,
  type MoveSlideOptions2D,
  type MoveSlideResult2D,
  type Tilemap2DOptions,
} from './tilemap2d.ts';

export {
  CharacterMover2D,
  raycastTilemap2D,
  Tilemap2D,
  type AABB2D,
  type CharacterMoveInput2D,
  type CharacterMover2DConfig,
  type MoveSlideOptions2D,
  type MoveSlideResult2D,
  type RaycastHit2D,
  type Tilemap2DOptions,
};

export type Circle2D =
  | { readonly x: number; readonly y: number; readonly r: number; readonly radius?: undefined }
  | { readonly x: number; readonly y: number; readonly radius: number; readonly r?: undefined }
  | { readonly x: number; readonly y: number; readonly r: number; readonly radius: number };

export interface SweepHit2D {
  readonly t: number;
  readonly normalX: number;
  readonly normalY: number;
  readonly contactX: number;
  readonly contactY: number;
}

function circleRadius(c: Circle2D): number {
  const val = c.r ?? c.radius ?? 0;
  return val > 0 ? val : 0;
}

export function overlapAABB2D(a: AABB2D, b: AABB2D): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function overlapCircle2D(a: Circle2D, b: Circle2D): boolean {
  const r = circleRadius(a) + circleRadius(b);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy <= r * r;
}

export function overlapCircleAABB2D(circle: Circle2D, box: AABB2D): boolean {
  const r = circleRadius(circle);
  const closestX = clamp(circle.x, box.x, box.x + box.w);
  const closestY = clamp(circle.y, box.y, box.y + box.h);
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= r * r;
}

export function sweepAABB2D(
  moving: AABB2D,
  dx: number,
  dy: number,
  staticBox: AABB2D,
): SweepHit2D | null {
  if (overlapAABB2D(moving, staticBox)) {
    const penLeft = moving.x + moving.w - staticBox.x;
    const penRight = staticBox.x + staticBox.w - moving.x;
    const penTop = moving.y + moving.h - staticBox.y;
    const penBottom = staticBox.y + staticBox.h - moving.y;
    const minPen = Math.min(penLeft, penRight, penTop, penBottom);
    if (minPen === penLeft) return { t: 0, normalX: -1, normalY: 0, contactX: moving.x, contactY: moving.y };
    if (minPen === penRight) return { t: 0, normalX: 1, normalY: 0, contactX: moving.x, contactY: moving.y };
    if (minPen === penTop) return { t: 0, normalX: 0, normalY: -1, contactX: moving.x, contactY: moving.y };
    return { t: 0, normalX: 0, normalY: 1, contactX: moving.x, contactY: moving.y };
  }

  let txEntry: number;
  let txExit: number;
  if (dx === 0) {
    if (moving.x + moving.w <= staticBox.x || moving.x >= staticBox.x + staticBox.w) return null;
    txEntry = Number.NEGATIVE_INFINITY;
    txExit = Number.POSITIVE_INFINITY;
  } else if (dx > 0) {
    txEntry = (staticBox.x - (moving.x + moving.w)) / dx;
    txExit = (staticBox.x + staticBox.w - moving.x) / dx;
  } else {
    txEntry = (staticBox.x + staticBox.w - moving.x) / dx;
    txExit = (staticBox.x - (moving.x + moving.w)) / dx;
  }

  let tyEntry: number;
  let tyExit: number;
  if (dy === 0) {
    if (moving.y + moving.h <= staticBox.y || moving.y >= staticBox.y + staticBox.h) return null;
    tyEntry = Number.NEGATIVE_INFINITY;
    tyExit = Number.POSITIVE_INFINITY;
  } else if (dy > 0) {
    tyEntry = (staticBox.y - (moving.y + moving.h)) / dy;
    tyExit = (staticBox.y + staticBox.h - moving.y) / dy;
  } else {
    tyEntry = (staticBox.y + staticBox.h - moving.y) / dy;
    tyExit = (staticBox.y - (moving.y + moving.h)) / dy;
  }

  const entryTime = Math.max(txEntry, tyEntry);
  const exitTime = Math.min(txExit, tyExit);
  if (entryTime >= exitTime || entryTime < 0 || entryTime > 1) {
    return null;
  }

  const hitXAxis = txEntry > tyEntry;
  const normalX = hitXAxis ? (dx > 0 ? -1 : 1) : 0;
  const normalY = hitXAxis ? 0 : dy > 0 ? -1 : 1;
  return {
    t: entryTime,
    normalX,
    normalY,
    contactX: moving.x + dx * entryTime,
    contactY: moving.y + dy * entryTime,
  };
}

export interface BounceBody2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly radius: number;
  readonly invMass?: number;
}

export interface BounceHit2D {
  readonly hit: boolean;
  readonly normalX: number;
  readonly normalY: number;
  readonly penetration: number;
}

/** Resolve elastic bounce & separation between two dynamic/static circles (set `invMass: 0` for static bumpers). */
export function resolveCircleCircleBounce2D(
  a: BounceBody2D,
  b: BounceBody2D,
  restitution = 0.9,
): BounceHit2D {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const minDist = Math.max(0, a.radius) + Math.max(0, b.radius);
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist) return { hit: false, normalX: 0, normalY: 0, penetration: 0 };

  const dist = Math.sqrt(distSq);
  const nx = dist > 1e-6 ? dx / dist : 1;
  const ny = dist > 1e-6 ? dy / dist : 0;
  const pen = minDist - dist;
  const invA = a.invMass ?? 1;
  const invB = b.invMass ?? 1;
  const invSum = invA + invB;
  if (invSum > 0) {
    a.x -= nx * pen * (invA / invSum);
    a.y -= ny * pen * (invA / invSum);
    b.x += nx * pen * (invB / invSum);
    b.y += ny * pen * (invB / invSum);
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const velAlongNormal = rvx * nx + rvy * ny;
    if (velAlongNormal < 0) {
      const e = clamp(restitution, 0, 1.2);
      const j = (-(1 + e) * velAlongNormal) / invSum;
      a.vx -= j * invA * nx;
      a.vy -= j * invA * ny;
      b.vx += j * invB * nx;
      b.vy += j * invB * ny;
    }
  }
  return { hit: true, normalX: nx, normalY: ny, penetration: pen };
}

/** Resolve elastic bounce & separation for a moving circle against a static AABB (pinball walls, bricks, paddles). */
export function resolveCircleAABBBounce2D(
  body: BounceBody2D,
  box: AABB2D,
  restitution = 0.95,
): BounceHit2D {
  const r = Math.max(0, body.radius);
  const closestX = clamp(body.x, box.x, box.x + box.w);
  const closestY = clamp(body.y, box.y, box.y + box.h);
  let dx = body.x - closestX;
  let dy = body.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= r * r) return { hit: false, normalX: 0, normalY: 0, penetration: 0 };

  let nx = 0;
  let ny = 0;
  let pen = 0;
  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
    pen = r - dist;
  } else {
    const dLeft = Math.abs(body.x - box.x);
    const dRight = Math.abs(box.x + box.w - body.x);
    const dTop = Math.abs(body.y - box.y);
    const dBottom = Math.abs(box.y + box.h - body.y);
    const m = Math.min(dLeft, dRight, dTop, dBottom);
    if (m === dLeft) { nx = -1; pen = dLeft + r; }
    else if (m === dRight) { nx = 1; pen = dRight + r; }
    else if (m === dTop) { ny = -1; pen = dTop + r; }
    else { ny = 1; pen = dBottom + r; }
  }
  body.x += nx * pen;
  body.y += ny * pen;
  const vn = body.vx * nx + body.vy * ny;
  if (vn < 0) {
    const e = clamp(restitution, 0, 1.2);
    body.vx -= (1 + e) * vn * nx;
    body.vy -= (1 + e) * vn * ny;
  }
  return { hit: true, normalX: nx, normalY: ny, penetration: pen };
}

/** Compute smooth crowd/swarm separation steering force so enemies do not stack onto a single pixel. */
export function computeSeparation2D(
  selfX: number,
  selfY: number,
  neighbors: readonly { readonly x: number; readonly y: number }[],
  minDist: number,
  maxForce = 1,
): { readonly x: number; readonly y: number } {
  if (minDist <= 0 || neighbors.length === 0) return { x: 0, y: 0 };
  const minSq = minDist * minDist;
  let sx = 0;
  let sy = 0;
  for (const n of neighbors) {
    const dx = selfX - n.x;
    const dy = selfY - n.y;
    const d2 = dx * dx + dy * dy;
    if (d2 <= 1e-8 || d2 >= minSq) continue;
    const d = Math.sqrt(d2);
    const weight = (minDist - d) / minDist;
    sx += (dx / d) * weight;
    sy += (dy / d) * weight;
  }
  const mag = Math.hypot(sx, sy);
  if (mag > maxForce && mag > 1e-6) {
    return { x: (sx / mag) * maxForce, y: (sy / mag) * maxForce };
  }
  return { x: sx, y: sy };
}
