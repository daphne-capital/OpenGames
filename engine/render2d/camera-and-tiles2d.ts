/**
 * 2D Camera Rig (smooth follow, deadzone, lookahead, world clamping),
 * deterministic Sprite-Sheet Frame UV Animator, and frustum-culled GPU Tilemap2D Renderer.
 */

import { clamp } from '../core/math.ts';
import type { WorldBounds } from '../core/types.ts';
import type { Tilemap2D } from '../physics/tilemap2d.ts';
import type { Stage2D } from './renderer2d.ts';
import type { Texture2DHandle } from './sprites2d.ts';

export interface CameraRig2DOptions {
  readonly viewWidth: number;
  readonly viewHeight: number;
  readonly damping?: number;
  readonly deadzoneX?: number;
  readonly deadzoneY?: number;
  readonly lookaheadSec?: number;
  readonly bounds?: WorldBounds;
  readonly padding?: number;
}

export class CameraRig2D {
  x = 0;
  y = 0;
  zoom = 1;
  readonly viewWidth: number;
  readonly viewHeight: number;
  readonly damping: number;
  readonly deadzoneX: number;
  readonly deadzoneY: number;
  readonly lookaheadSec: number;
  bounds: WorldBounds | null;
  padding: number;
  private initialized = false;

  constructor(opts: CameraRig2DOptions) {
    this.viewWidth = Math.max(1, opts.viewWidth);
    this.viewHeight = Math.max(1, opts.viewHeight);
    this.damping = Math.max(0.1, opts.damping ?? 8.5);
    this.deadzoneX = Math.max(0, opts.deadzoneX ?? 0);
    this.deadzoneY = Math.max(0, opts.deadzoneY ?? 0);
    this.lookaheadSec = Math.max(0, opts.lookaheadSec ?? 0.14);
    this.bounds = opts.bounds ?? null;
    this.padding = opts.padding ?? 0;
  }

  snap(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.initialized = true;
    this.clampToBounds();
  }

  follow(targetX: number, targetY: number, dt: number, vx = 0, vy = 0): void {
    const aimX = targetX + vx * this.lookaheadSec;
    const aimY = targetY + vy * this.lookaheadSec;
    if (!this.initialized) {
      this.snap(aimX, aimY);
      return;
    }
    let goalX = this.x;
    let goalY = this.y;
    const dx = aimX - this.x;
    const dy = aimY - this.y;
    if (Math.abs(dx) > this.deadzoneX) goalX = aimX - Math.sign(dx) * this.deadzoneX;
    if (Math.abs(dy) > this.deadzoneY) goalY = aimY - Math.sign(dy) * this.deadzoneY;

    const alpha = dt > 0 ? 1 - Math.exp(-this.damping * dt) : 1;
    this.x += (goalX - this.x) * alpha;
    this.y += (goalY - this.y) * alpha;
    this.clampToBounds();
  }

  private clampToBounds(): void {
    if (!this.bounds) return;
    const halfW = (this.viewWidth * 0.5) / Math.max(0.05, this.zoom);
    const halfH = (this.viewHeight * 0.5) / Math.max(0.05, this.zoom);
    const minX = this.bounds.minX + halfW - this.padding;
    const maxX = this.bounds.maxX - halfW + this.padding;
    const minY = this.bounds.minY + halfH - this.padding;
    const maxY = this.bounds.maxY - halfH + this.padding;
    this.x = minX <= maxX ? clamp(this.x, minX, maxX) : (this.bounds.minX + this.bounds.maxX) * 0.5;
    this.y = minY <= maxY ? clamp(this.y, minY, maxY) : (this.bounds.minY + this.bounds.maxY) * 0.5;
  }

  applyTo(stage: Stage2D): void {
    stage.camera.x = this.x;
    stage.camera.y = this.y;
    stage.camera.width = this.viewWidth;
    stage.camera.height = this.viewHeight;
    stage.camera.zoom = this.zoom;
  }
}

export interface SpriteFrameUV {
  readonly u0: number;
  readonly v0: number;
  readonly u1: number;
  readonly v1: number;
  readonly frameIndex: number;
}

/** Deterministic grid sprite-sheet UV calculator. */
export function computeSpriteFrameUV(
  timeSec: number,
  fps: number,
  cols: number,
  rows = 1,
  opts?: { readonly frameCount?: number; readonly loop?: boolean; readonly startFrame?: number },
): SpriteFrameUV {
  const c = Math.max(1, Math.trunc(cols));
  const r = Math.max(1, Math.trunc(rows));
  const total = Math.max(1, Math.min(c * r, Math.trunc(opts?.frameCount ?? c * r)));
  const start = Math.max(0, Math.trunc(opts?.startFrame ?? 0));
  const rawIdx = Math.max(0, Math.floor(Math.max(0, timeSec) * Math.max(0, fps)));
  const offset = opts?.loop === false ? Math.min(total - 1, rawIdx) : rawIdx % total;
  const frameIndex = (start + offset) % (c * r);
  const col = frameIndex % c;
  const row = Math.floor(frameIndex / c);
  return {
    u0: col / c,
    v0: row / r,
    u1: (col + 1) / c,
    v1: (row + 1) / r,
    frameIndex,
  };
}

export interface DrawTilemap2DOptions {
  readonly atlasCols: number;
  readonly atlasRows?: number;
  readonly tileToFrame?: (tile: number, col: number, row: number) => number;
  readonly lit?: number;
  readonly marginTiles?: number;
}

/** Frustum-culled instanced GPU tilemap renderer paired directly with `Tilemap2D`. */
export function drawTilemap2D(
  stage: Stage2D,
  tilemap: Tilemap2D,
  tileset: Texture2DHandle,
  opts: DrawTilemap2DOptions,
): number {
  const ts = tilemap.tileSize;
  const cols = Math.max(1, Math.trunc(opts.atlasCols));
  const rows = Math.max(1, Math.trunc(opts.atlasRows ?? 1));
  const margin = Math.max(1, Math.trunc(opts.marginTiles ?? 2));
  const halfW = (stage.camera.width * 0.5) / Math.max(0.05, stage.camera.zoom);
  const halfH = (stage.camera.height * 0.5) / Math.max(0.05, stage.camera.zoom);

  const minC = Math.max(0, Math.floor((stage.camera.x - halfW - tilemap.originX) / ts) - margin);
  const maxC = Math.min(tilemap.width - 1, Math.ceil((stage.camera.x + halfW - tilemap.originX) / ts) + margin);
  const minR = Math.max(0, Math.floor((stage.camera.y - halfH - tilemap.originY) / ts) - margin);
  const maxR = Math.min(tilemap.height - 1, Math.ceil((stage.camera.y + halfH - tilemap.originY) / ts) + margin);

  const lit = opts.lit ?? 0.25;
  let drawn = 0;

  for (let row = minR; row <= maxR; row++) {
    const wy = tilemap.originY + (row + 0.5) * ts;
    for (let col = minC; col <= maxC; col++) {
      const tile = tilemap.getTile(col, row);
      if (tile <= 0) continue;
      const frameIdx = opts.tileToFrame ? opts.tileToFrame(tile, col, row) : tile - 1;
      if (frameIdx < 0) continue;
      const fc = frameIdx % cols;
      const fr = Math.floor(frameIdx / cols) % rows;
      const wx = tilemap.originX + (col + 0.5) * ts;
      stage.drawSprite(tileset, wx, wy, ts + 0.5, ts + 0.5, {
        u0: fc / cols,
        v0: fr / rows,
        u1: (fc + 1) / cols,
        v1: (fr + 1) / rows,
        lit,
      });
      drawn += 1;
    }
  }
  return drawn;
}
