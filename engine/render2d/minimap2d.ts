/**
 * Canvas2D tactical minimap and rotating sonar/ATC radar sweep primitives.
 * Zero DOM globals required at import — safe in browsers and mocked Node tests.
 */

import { clamp, clamp01, wrapAngle } from '../core/math.ts';
import type { WorldBounds } from '../core/types.ts';
import { drawRoundRect2D } from './canvas2d-kit.ts';

export type MinimapBlipKind2D = 'player' | 'enemy' | 'objective' | 'ally' | 'pickup' | 'custom';

export interface MinimapBlip2D {
  readonly x: number; readonly y: number; readonly kind?: MinimapBlipKind2D;
  readonly color?: string; readonly radius?: number; readonly headingRad?: number;
}

export interface MinimapOptions2D {
  readonly x: number; readonly y: number; readonly w: number; readonly h: number;
  readonly worldBounds: WorldBounds; readonly blips?: readonly MinimapBlip2D[];
  readonly grid?: {
    readonly cols: number; readonly rows: number; readonly terrain?: ArrayLike<number>;
    /** 0 = shrouded, 1 = explored, 2 = visible (compatible with Uint8Array from computeShadowcastFov2D). */
    readonly fog?: ArrayLike<number>;
    readonly terrainColor?: string; readonly exploredFogColor?: string; readonly shroudedFogColor?: string;
  };
  readonly camera?: {
    readonly x: number; readonly y: number; readonly width: number; readonly height: number;
    readonly zoom?: number; readonly strokeColor?: string; readonly fillColor?: string; readonly lineWidth?: number;
  };
  readonly preserveAspect?: boolean; readonly clampBlips?: boolean; readonly padding?: number;
  readonly radius?: number; readonly bgColor?: string; readonly borderColor?: string;
  readonly borderWidth?: number; readonly gridLineColor?: string;
}

export interface RadarEcho2D {
  readonly x: number; readonly y: number; readonly color?: string;
  readonly radius?: number; readonly intensity?: number; readonly echoRing?: boolean;
}

export interface RadarSweepOptions2D {
  readonly cx: number; readonly cy: number; readonly radius: number;
  readonly sweepAngleRad?: number; readonly timeSec?: number; readonly sweepSpeedRad?: number;
  readonly sweepArcRad?: number; readonly range?: number; readonly originX?: number; readonly originY?: number;
  readonly rangeRings?: number; readonly showCrosshairs?: boolean;
  readonly echoRings?: number | readonly number[]; readonly pulseSpeed?: number; readonly echoFadeRad?: number;
  readonly contacts?: readonly RadarEcho2D[];
  readonly bgColor?: string; readonly gridColor?: string; readonly beamColor?: string;
  readonly borderColor?: string; readonly borderWidth?: number;
}

const TWO_PI = Math.PI * 2;
const BLIP_COLORS: Readonly<Record<MinimapBlipKind2D, string>> = {
  player: '#38bdf8', enemy: '#f87171', objective: '#facc15', ally: '#34d399', pickup: '#c084fc', custom: '#e2e8f0',
};

function drawChevron(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number): void {
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45);
  ctx.lineTo(x + Math.cos(a + 2.42) * r * 1.12, y + Math.sin(a + 2.42) * r * 1.12);
  ctx.lineTo(x - Math.cos(a) * r * 0.42, y - Math.sin(a) * r * 0.42);
  ctx.lineTo(x + Math.cos(a - 2.42) * r * 1.12, y + Math.sin(a - 2.42) * r * 1.12);
  ctx.closePath(); ctx.fill();
}

/** Draws a rounded tactical minimap with optional terrain/fog grid, camera viewport, and blips. */
export function drawMinimap2D(ctx: CanvasRenderingContext2D, opts: MinimapOptions2D): void {
  const { x, y, w, h, worldBounds } = opts;
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;

  const cornerR = opts.radius ?? 8; const pad = clamp(opts.padding ?? 6, 0, Math.min(w, h) * 0.45);
  const innerW = Math.max(1, w - pad * 2); const innerH = Math.max(1, h - pad * 2);
  const spanX = Math.max(1e-6, worldBounds.maxX - worldBounds.minX); const spanY = Math.max(1e-6, worldBounds.maxY - worldBounds.minY);
  const sx = opts.preserveAspect !== false ? Math.min(innerW / spanX, innerH / spanY) : innerW / spanX;
  const sy = opts.preserveAspect !== false ? sx : innerH / spanY;
  const projW = spanX * sx; const projH = spanY * sy;
  const ox = x + pad + (innerW - projW) * 0.5; const oy = y + pad + (innerH - projH) * 0.5;

  ctx.save(); drawRoundRect2D(ctx, x, y, w, h, cornerR);
  ctx.fillStyle = opts.bgColor ?? 'rgba(10, 16, 28, 0.86)'; ctx.fill();
  ctx.save(); ctx.clip();

  if (opts.gridLineColor) {
    ctx.strokeStyle = opts.gridLineColor; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < 4; i += 1) {
      const gx = ox + (projW * i) / 4; const gy = oy + (projH * i) / 4;
      ctx.moveTo(gx, oy); ctx.lineTo(gx, oy + projH); ctx.moveTo(ox, gy); ctx.lineTo(ox + projW, gy);
    }
    ctx.stroke();
  }
  if (opts.grid && opts.grid.cols > 0 && opts.grid.rows > 0) {
    const { cols, rows, terrain, fog } = opts.grid;
    const cw = projW / cols; const ch = projH / rows;
    const tCol = opts.grid.terrainColor ?? 'rgba(148, 163, 184, 0.42)';
    const expCol = opts.grid.exploredFogColor ?? 'rgba(6, 10, 18, 0.46)';
    const shrCol = opts.grid.shroudedFogColor ?? 'rgba(6, 10, 18, 0.88)';
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const idx = r * cols + c; const fx = ox + c * cw; const fy = oy + r * ch;
        const state = fog ? (fog[idx] ?? 0) : 2;
        if (state <= 0) { ctx.fillStyle = shrCol; ctx.fillRect(fx, fy, cw + 0.4, ch + 0.4); continue; }
        if (terrain && (terrain[idx] ?? 0) > 0) { ctx.fillStyle = tCol; ctx.fillRect(fx, fy, cw + 0.4, ch + 0.4); }
        if (state === 1) { ctx.fillStyle = expCol; ctx.fillRect(fx, fy, cw + 0.4, ch + 0.4); }
      }
    }
  }
  if (opts.camera) {
    const cam = opts.camera;
    const zoom = Math.max(0.05, typeof cam.zoom === 'number' && Number.isFinite(cam.zoom) ? cam.zoom : 1);
    const visW = cam.width / zoom; const visH = cam.height / zoom;
    ctx.beginPath();
    ctx.rect(ox + (cam.x - visW * 0.5 - worldBounds.minX) * sx, oy + (cam.y - visH * 0.5 - worldBounds.minY) * sy, visW * sx, visH * sy);
    ctx.fillStyle = cam.fillColor ?? 'rgba(56, 189, 248, 0.10)'; ctx.fill();
    ctx.strokeStyle = cam.strokeColor ?? 'rgba(226, 232, 240, 0.85)'; ctx.lineWidth = cam.lineWidth ?? 1.25; ctx.stroke();
  }
  for (const b of opts.blips ?? []) {
    if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) continue;
    const kind = b.kind ?? 'custom';
    const br = Math.max(1.2, b.radius ?? (kind === 'player' ? 4.5 : kind === 'objective' ? 4.2 : 3.2));
    let bx = ox + (b.x - worldBounds.minX) * sx; let by = oy + (b.y - worldBounds.minY) * sy;
    if (opts.clampBlips) { bx = clamp(bx, ox + br, ox + projW - br); by = clamp(by, oy + br, oy + projH - br); }
    ctx.fillStyle = b.color ?? BLIP_COLORS[kind];
    if (typeof b.headingRad === 'number' && Number.isFinite(b.headingRad)) drawChevron(ctx, bx, by, br, b.headingRad);
    else if (kind === 'objective') {
      ctx.beginPath(); ctx.moveTo(bx, by - br); ctx.lineTo(bx + br, by); ctx.lineTo(bx, by + br); ctx.lineTo(bx - br, by); ctx.closePath(); ctx.fill();
    } else { ctx.beginPath(); ctx.arc(bx, by, br, 0, TWO_PI); ctx.fill(); }
  }

  ctx.restore(); drawRoundRect2D(ctx, x, y, w, h, cornerR);
  ctx.strokeStyle = opts.borderColor ?? 'rgba(148, 163, 184, 0.55)'; ctx.lineWidth = opts.borderWidth ?? 1.5; ctx.stroke();
  ctx.restore();
}

/** Draws a circular sonar/ATC radar scope with rotating sweep wedge, pulse rings, and decaying contact echoes. */
export function drawRadarSweep2D(ctx: CanvasRenderingContext2D, opts: RadarSweepOptions2D): void {
  const { cx, cy, radius } = opts;
  if (!Number.isFinite(radius) || radius <= 0) return;

  const baseAlpha = typeof ctx.globalAlpha === 'number' && Number.isFinite(ctx.globalAlpha) ? ctx.globalAlpha : 1;
  const timeSec = opts.timeSec ?? 0; const sweepSpeed = opts.sweepSpeedRad ?? 1.8; const sweepDir = sweepSpeed < 0 ? -1 : 1;
  const sweepAngle = wrapAngle(opts.sweepAngleRad ?? timeSec * sweepSpeed);
  const sweepArc = clamp(opts.sweepArcRad ?? Math.PI * 0.38, 0.05, Math.PI * 1.5);
  const beamColor = opts.beamColor ?? '#34d399';

  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TWO_PI);
  ctx.fillStyle = opts.bgColor ?? 'rgba(5, 20, 18, 0.90)'; ctx.fill();
  ctx.save(); ctx.clip();

  const rings = Math.max(0, Math.floor(opts.rangeRings ?? 3));
  ctx.strokeStyle = opts.gridColor ?? 'rgba(52, 211, 153, 0.24)'; ctx.lineWidth = 1;
  for (let i = 1; i <= rings; i += 1) { ctx.beginPath(); ctx.arc(cx, cy, (radius * i) / (rings + 1), 0, TWO_PI); ctx.stroke(); }
  if (opts.showCrosshairs !== false) {
    ctx.beginPath(); ctx.moveTo(cx - radius, cy); ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius); ctx.lineTo(cx, cy + radius); ctx.stroke();
  }

  const echoCount = typeof opts.echoRings === 'number' ? Math.max(0, Math.floor(opts.echoRings)) : 0;
  const phases = echoCount > 0
    ? Array.from({ length: echoCount }, (_, i) => (((timeSec * (opts.pulseSpeed ?? 0.45) + (i + 0.5) / echoCount) % 1) + 1) % 1)
    : Array.isArray(opts.echoRings) ? opts.echoRings.map((p) => clamp01(p)) : [];
  ctx.strokeStyle = beamColor; ctx.lineWidth = 1.4;
  for (const p of phases) { ctx.globalAlpha = baseAlpha * (1 - p) * 0.55; ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, p * radius), 0, TWO_PI); ctx.stroke(); }
  ctx.fillStyle = beamColor;
  for (let i = 0; i < 6; i += 1) {
    const a0 = sweepAngle - sweepDir * sweepArc * ((i + 1) / 6); const a1 = sweepAngle - sweepDir * sweepArc * (i / 6);
    ctx.globalAlpha = baseAlpha * 0.24 * (1 - i / 6);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, radius, Math.min(a0, a1), Math.max(a0, a1)); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = baseAlpha; ctx.strokeStyle = beamColor; ctx.lineWidth = 1.75;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sweepAngle) * radius, cy + Math.sin(sweepAngle) * radius); ctx.stroke();

  const range = Math.max(1e-6, opts.range ?? 1); const ox = opts.originX ?? 0; const oy = opts.originY ?? 0;
  const fadeArc = clamp(opts.echoFadeRad ?? TWO_PI * 0.85, 0.25, TWO_PI);
  for (const c of opts.contacts ?? []) {
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
    const dx = (c.x - ox) / range; const dy = (c.y - oy) / range;
    if (Math.hypot(dx, dy) > 1) continue;
    const diff = wrapAngle((sweepAngle - Math.atan2(dy, dx)) * sweepDir);
    const decay = clamp01(1 - (diff < 0 ? diff + TWO_PI : diff) / fadeArc);
    const alpha = clamp01((c.intensity ?? 1) * decay);
    if (alpha <= 0.01) continue;
    const px = cx + dx * radius; const py = cy + dy * radius; const dotR = Math.max(1.5, c.radius ?? 3.4); const col = c.color ?? beamColor;
    ctx.globalAlpha = baseAlpha * alpha; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, dotR, 0, TWO_PI); ctx.fill();
    if (c.echoRing !== false) {
      const progress = 1 - decay;
      ctx.globalAlpha = baseAlpha * alpha * (1 - progress * 0.6); ctx.strokeStyle = col; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.arc(px, py, dotR + progress * dotR * 2.5, 0, TWO_PI); ctx.stroke();
    }
  }
  ctx.globalAlpha = baseAlpha; ctx.fillStyle = beamColor; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, TWO_PI); ctx.fill();
  ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TWO_PI);
  ctx.strokeStyle = opts.borderColor ?? 'rgba(52, 211, 153, 0.72)'; ctx.lineWidth = opts.borderWidth ?? 2; ctx.stroke(); ctx.restore();
}
