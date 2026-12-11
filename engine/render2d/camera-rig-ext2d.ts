/**
 * Pure deterministic 2D camera & coordinate-space extensions:
 * isometric diamond projection, pointy/flat axial hex transforms,
 * parallax layer offsets, and multi-target zoom-to-fit framing.
 * Zero DOM globals, zero timers, zero Math.random() — safe in src/sim/ and Node tests.
 */

import { clamp } from '../core/math.ts';
import type { HexPoint } from '../core/pathfinding.ts';
import type { WorldBounds } from '../core/types.ts';

export interface Point2D { readonly x: number; readonly y: number; }

export interface IsoProjectionOpts {
  readonly tileWidth: number; readonly tileHeight: number;
  readonly originX?: number; readonly originY?: number; readonly elevationScale?: number;
}

export type HexOrientation = 'pointy' | 'flat';

export interface HexProjectionOpts {
  readonly radius: number; readonly orientation?: HexOrientation;
  readonly originX?: number; readonly originY?: number;
}

export interface ParallaxOpts2D {
  readonly factorX: number; readonly factorY?: number;
  readonly anchorX?: number; readonly anchorY?: number;
  readonly wrapWidth?: number; readonly wrapHeight?: number;
}

export interface ParallaxResult2D {
  readonly x: number; readonly y: number; readonly scrollX: number; readonly scrollY: number;
}

export interface MultiTargetPoint2D { readonly x: number; readonly y: number; readonly radius?: number; }

export interface MultiTargetBoundsOpts2D {
  readonly viewWidth: number; readonly viewHeight: number;
  readonly padding?: number; readonly paddingX?: number; readonly paddingY?: number;
  readonly minZoom?: number; readonly maxZoom?: number;
  readonly bounds?: WorldBounds; readonly fallbackX?: number; readonly fallbackY?: number;
}

export interface MultiTargetBounds2D {
  readonly x: number; readonly y: number; readonly zoom: number;
  readonly minX: number; readonly maxX: number; readonly minY: number; readonly maxY: number;
  readonly width: number; readonly height: number; readonly targetCount: number;
}

const SQRT3 = Math.sqrt(3);
const INV_SQRT3 = SQRT3 / 3;
const EPS = 1e-9;

const finite = (v: number | undefined, fallback = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const cleanZero = (v: number): number => (v === 0 ? 0 : v);

function wrapPositive(value: number, span: number | undefined): number {
  if (typeof span !== 'number' || !Number.isFinite(span) || span <= EPS) return cleanZero(value);
  const wrapped = ((value % span) + span) % span;
  return wrapped >= span ? 0 : cleanZero(wrapped);
}

function clampCenterToBounds(cx: number, cy: number, viewW: number, viewH: number, zoom: number, bounds?: WorldBounds): Point2D {
  if (!bounds) return { x: cleanZero(cx), y: cleanZero(cy) };
  const halfW = (viewW * 0.5) / Math.max(0.05, zoom), halfH = (viewH * 0.5) / Math.max(0.05, zoom);
  const minX = bounds.minX + halfW, maxX = bounds.maxX - halfW;
  const minY = bounds.minY + halfH, maxY = bounds.maxY - halfH;
  return {
    x: cleanZero(minX <= maxX ? clamp(cx, minX, maxX) : (bounds.minX + bounds.maxX) * 0.5),
    y: cleanZero(minY <= maxY ? clamp(cy, minY, maxY) : (bounds.minY + bounds.maxY) * 0.5),
  };
}

/** Projects isometric grid `(wx, wy)` and optional `elevation` into screen space matching `drawIsoTile2D`. */
export function worldToIso2D(wx: number, wy: number, opts: IsoProjectionOpts, elevation = 0): Point2D {
  const x = finite(wx), y = finite(wy), z = finite(elevation);
  const halfW = Math.max(0, finite(opts.tileWidth)) * 0.5, halfH = Math.max(0, finite(opts.tileHeight)) * 0.5;
  return {
    x: cleanZero(finite(opts.originX) + (x - y) * halfW),
    y: cleanZero(finite(opts.originY) + (x + y) * halfH - z * finite(opts.elevationScale, 1)),
  };
}

/** Unprojects screen `(sx, sy)` at an optional `elevation` back into isometric world grid coordinates. */
export function isoToWorld2D(sx: number, sy: number, opts: IsoProjectionOpts, elevation = 0): Point2D {
  const halfW = finite(opts.tileWidth) * 0.5, halfH = finite(opts.tileHeight) * 0.5;
  if (halfW <= EPS || halfH <= EPS) return { x: 0, y: 0 };
  const dx = (finite(sx) - finite(opts.originX)) / halfW;
  const dy = (finite(sy) - finite(opts.originY) + finite(elevation) * finite(opts.elevationScale, 1)) / halfH;
  return { x: cleanZero((dx + dy) * 0.5), y: cleanZero((dy - dx) * 0.5) };
}

/** Converts axial hex `(q, r)` to pixel center matching `drawHex2D` (`pointy` `-30°` or `flat` `0°`). */
export function axialToPixelHex2D(q: number, r: number, opts: HexProjectionOpts): Point2D {
  const aq = finite(q), ar = finite(r);
  const radius = Math.max(0, finite(opts.radius));
  const ox = finite(opts.originX), oy = finite(opts.originY);
  if (opts.orientation === 'flat') {
    return { x: cleanZero(ox + radius * (1.5 * aq)), y: cleanZero(oy + radius * (SQRT3 * 0.5 * aq + SQRT3 * ar)) };
  }
  return { x: cleanZero(ox + radius * (SQRT3 * aq + SQRT3 * 0.5 * ar)), y: cleanZero(oy + radius * (1.5 * ar)) };
}

/** Converts pixel `(x, y)` to the nearest integer axial hex `{ q, r }` using cube-coordinate rounding. */
export function pixelToAxialHex2D(x: number, y: number, opts: HexProjectionOpts): HexPoint {
  const radius = finite(opts.radius);
  if (radius <= EPS) return { q: 0, r: 0 };
  const px = finite(x) - finite(opts.originX);
  const py = finite(y) - finite(opts.originY);
  const fq = opts.orientation === 'flat' ? ((2 / 3) * px) / radius : (INV_SQRT3 * px - py / 3) / radius;
  const fr = opts.orientation === 'flat' ? (-px / 3 + INV_SQRT3 * py) / radius : ((2 / 3) * py) / radius;
  const fs = -fq - fr;
  let rq = Math.round(fq), rr = Math.round(fr);
  const rs = Math.round(fs);
  const dq = Math.abs(rq - fq), dr = Math.abs(rr - fr), ds = Math.abs(rs - fs);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  return { q: cleanZero(rq), r: cleanZero(rr) };
}

/** Computes world-space layer compensation `(x, y)` and apparent `(scrollX, scrollY)` parallax offsets. */
export function computeParallaxOffset2D(cameraX: number, cameraY: number, opts: ParallaxOpts2D): ParallaxResult2D {
  const fx = finite(opts.factorX, 1);
  const fy = finite(opts.factorY, fx);
  const dx = finite(cameraX) - finite(opts.anchorX);
  const dy = finite(cameraY) - finite(opts.anchorY);
  return {
    x: cleanZero(dx * (1 - fx)),
    y: cleanZero(dy * (1 - fy)),
    scrollX: wrapPositive(dx * fx, opts.wrapWidth),
    scrollY: wrapPositive(dy * fy, opts.wrapHeight),
  };
}

/** Computes camera center, zoom-to-fit scale, and bounding box enclosing all finite targets within optional bounds. */
export function computeMultiTargetBounds2D(
  targets: readonly MultiTargetPoint2D[],
  opts: MultiTargetBoundsOpts2D,
): MultiTargetBounds2D {
  const viewW = Math.max(1, finite(opts.viewWidth, 1280));
  const viewH = Math.max(1, finite(opts.viewHeight, 720));
  const padX = Math.max(0, finite(opts.paddingX ?? opts.padding, 0));
  const padY = Math.max(0, finite(opts.paddingY ?? opts.padding, 0));
  const minZoom = Math.max(0.05, finite(opts.minZoom, 0.25));
  const maxZoom = Math.max(minZoom, finite(opts.maxZoom, 2));

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, count = 0;
  for (const t of targets) {
    if (!Number.isFinite(t.x) || !Number.isFinite(t.y)) continue;
    const r = Math.max(0, finite(t.radius));
    if (t.x - r < minX) minX = t.x - r;
    if (t.x + r > maxX) maxX = t.x + r;
    if (t.y - r < minY) minY = t.y - r;
    if (t.y + r > maxY) maxY = t.y + r;
    count += 1;
  }

  if (count === 0) {
    const fx = finite(opts.fallbackX, opts.bounds ? (opts.bounds.minX + opts.bounds.maxX) * 0.5 : 0);
    const fy = finite(opts.fallbackY, opts.bounds ? (opts.bounds.minY + opts.bounds.maxY) * 0.5 : 0);
    const zoom = clamp(1, minZoom, maxZoom);
    const clamped = clampCenterToBounds(fx, fy, viewW, viewH, zoom, opts.bounds);
    return { x: clamped.x, y: clamped.y, zoom, minX: fx, maxX: fx, minY: fy, maxY: fy, width: 0, height: 0, targetCount: 0 };
  }

  const width = maxX - minX, height = maxY - minY;
  const spanX = width + padX * 2, spanY = height + padY * 2;
  const zoom = clamp(Math.min(spanX > EPS ? viewW / spanX : maxZoom, spanY > EPS ? viewH / spanY : maxZoom), minZoom, maxZoom);
  const clamped = clampCenterToBounds((minX + maxX) * 0.5, (minY + maxY) * 0.5, viewW, viewH, zoom, opts.bounds);
  return {
    x: clamped.x, y: clamped.y, zoom,
    minX: cleanZero(minX), maxX: cleanZero(maxX), minY: cleanZero(minY), maxY: cleanZero(maxY),
    width: cleanZero(width), height: cleanZero(height), targetCount: count,
  };
}
