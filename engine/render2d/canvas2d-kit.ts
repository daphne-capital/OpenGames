/**
 * Rich Canvas2D drawing primitives for card, board, hex, isometric, comic, and RPG games.
 * Zero DOM globals required at import — safe in browsers and mocked Node tests.
 */

import { ART_FONT_STACKS } from '../core/art-recipes.ts';

export interface CardDrawOptions2D {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly title: string;
  readonly body?: string;
  readonly cost?: string | number;
  readonly radius?: number;
  readonly bgColor?: string;
  readonly headerColor?: string;
  readonly borderColor?: string;
  readonly textColor?: string;
  readonly mutedColor?: string;
  readonly badgeBgColor?: string;
  readonly badgeTextColor?: string;
  readonly selected?: boolean;
  readonly highlightColor?: string;
  readonly shadowColor?: string;
  readonly font?: string;
}

export interface SpeechBubbleOptions2D {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly text: string;
  readonly speaker?: string;
  readonly tailX?: number;
  readonly tailY?: number;
  readonly tailSide?: 'bottom' | 'top' | 'left' | 'right';
  readonly radius?: number;
  readonly bgColor?: string;
  readonly borderColor?: string;
  readonly textColor?: string;
  readonly speakerBgColor?: string;
  readonly speakerTextColor?: string;
  readonly font?: string;
  readonly fontSize?: number;
}

export interface HexDrawOptions2D {
  readonly orientation?: 'pointy' | 'flat';
  readonly fillColor?: string;
  readonly strokeColor?: string;
  readonly lineWidth?: number;
  readonly elevation?: number;
  readonly sideDarkColor?: string;
  readonly sideLightColor?: string;
  readonly highlight?: boolean;
}

export interface IsoTileOptions2D {
  readonly topColor?: string;
  readonly leftColor?: string;
  readonly rightColor?: string;
  readonly strokeColor?: string;
  readonly lineWidth?: number;
  readonly topHighlight?: string;
}

/** Traces a rounded-rectangle sub-path with safe radius clamping. */
export function drawRoundRect2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const cr = Math.max(0, Math.min(radius, w * 0.5, h * 0.5));
  ctx.beginPath();
  if (cr <= 0.1) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + cr, y);
  ctx.arcTo(x + w, y, x + w, y + h, cr);
  ctx.arcTo(x + w, y + h, x, y + h, cr);
  ctx.arcTo(x, y + h, x, y, cr);
  ctx.arcTo(x, y, x + w, y, cr);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || !words[0]) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i]!;
    }
  }
  lines.push(line);
  return lines;
}

/** Draws a beveled tabletop/deckbuilder card with shadow, header strip, cost badge, and wrapped text. */
export function drawCard2D(ctx: CanvasRenderingContext2D, opts: CardDrawOptions2D): void {
  const { x, y, w, h } = opts;
  const r = opts.radius ?? 10;
  const headerH = Math.min(34, Math.max(22, Math.round(h * 0.22)));
  const font = opts.font ?? ART_FONT_STACKS.sans;

  ctx.save();
  if (opts.selected) {
    drawRoundRect2D(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.strokeStyle = opts.highlightColor ?? '#ffd166';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  drawRoundRect2D(ctx, x + 3, y + 5, w, h, r);
  ctx.fillStyle = opts.shadowColor ?? 'rgba(6, 10, 18, 0.42)';
  ctx.fill();

  drawRoundRect2D(ctx, x, y, w, h, r);
  ctx.fillStyle = opts.bgColor ?? '#f6efe0';
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = opts.headerColor ?? '#28364a';
  ctx.fillRect(x, y, w, headerH);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(x, y, w, 2);
  ctx.restore();

  drawRoundRect2D(ctx, x, y, w, h, r);
  ctx.strokeStyle = opts.borderColor ?? '#725230';
  ctx.lineWidth = 2;
  ctx.stroke();

  const titlePadR = opts.cost !== undefined ? 30 : 10;
  ctx.font = `700 13px ${font}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.title, x + 10, y + headerH * 0.5, Math.max(16, w - 10 - titlePadR));

  if (opts.cost !== undefined) {
    const bx = x + w - 16;
    const by = y + headerH * 0.5;
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fillStyle = opts.badgeBgColor ?? '#d4a03e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.font = `800 12px ${font}`;
    ctx.fillStyle = opts.badgeTextColor ?? '#1b1407';
    ctx.textAlign = 'center';
    ctx.fillText(String(opts.cost), bx, by + 0.5);
  }

  if (opts.body) {
    ctx.font = `500 12px ${font}`;
    ctx.fillStyle = opts.textColor ?? opts.mutedColor ?? '#2b2016';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = wrapLines(ctx, opts.body, Math.max(24, w - 20));
    const maxLines = Math.max(1, Math.floor((h - headerH - 14) / 16));
    for (let i = 0; i < Math.min(lines.length, maxLines); i += 1) {
      ctx.fillText(lines[i]!, x + 10, y + headerH + 10 + i * 16);
    }
  }
  ctx.restore();
}

/** Draws a comic/RPG speech callout bubble with directional tail, optional speaker badge, and wrapped text. */
export function drawSpeechBubble2D(ctx: CanvasRenderingContext2D, opts: SpeechBubbleOptions2D): void {
  const { x, y, w, h } = opts;
  const r = opts.radius ?? 12;
  const side = opts.tailSide ?? 'bottom';
  const font = opts.font ?? ART_FONT_STACKS.sans;
  const fontSize = Math.max(10, opts.fontSize ?? 14);
  const bg = opts.bgColor ?? '#fffaf0';
  const border = opts.borderColor ?? '#141414';

  ctx.save();
  drawRoundRect2D(ctx, x, y, w, h, r);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.25;
  ctx.stroke();

  const tx = opts.tailX ?? (side === 'left' ? x - 14 : side === 'right' ? x + w + 14 : x + Math.min(36, w * 0.28));
  const ty = opts.tailY ?? (side === 'top' ? y - 14 : side === 'bottom' ? y + h + 14 : y + h * 0.5);
  ctx.beginPath();
  if (side === 'top') {
    const bx = Math.max(x + r + 8, Math.min(x + w - r - 8, tx));
    ctx.moveTo(bx - 8, y + 1); ctx.lineTo(tx, ty); ctx.lineTo(bx + 8, y + 1);
  } else if (side === 'left') {
    const by = Math.max(y + r + 8, Math.min(y + h - r - 8, ty));
    ctx.moveTo(x + 1, by - 7); ctx.lineTo(tx, ty); ctx.lineTo(x + 1, by + 7);
  } else if (side === 'right') {
    const by = Math.max(y + r + 8, Math.min(y + h - r - 8, ty));
    ctx.moveTo(x + w - 1, by - 7); ctx.lineTo(tx, ty); ctx.lineTo(x + w - 1, by + 7);
  } else {
    const bx = Math.max(x + r + 8, Math.min(x + w - r - 8, tx));
    ctx.moveTo(bx - 8, y + h - 1); ctx.lineTo(tx, ty); ctx.lineTo(bx + 8, y + h - 1);
  }
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.25;
  ctx.stroke();

  if (opts.speaker) {
    ctx.font = `800 12px ${font}`;
    const sw = Math.min(w - 16, ctx.measureText(opts.speaker).width + 18);
    drawRoundRect2D(ctx, x + 12, y - 12, sw, 22, 6);
    ctx.fillStyle = opts.speakerBgColor ?? '#141414';
    ctx.fill();
    ctx.fillStyle = opts.speakerTextColor ?? '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.speaker, x + 21, y - 1);
  }

  ctx.font = `600 ${fontSize}px ${font}`;
  ctx.fillStyle = opts.textColor ?? '#141414';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const lines = wrapLines(ctx, opts.text, Math.max(24, w - 24));
  const lineH = Math.round(fontSize * 1.32);
  const topPad = opts.speaker ? 16 : 12;
  for (let i = 0; i < lines.length; i += 1) {
    if (topPad + (i + 1) * lineH > h - 4) break;
    ctx.fillText(lines[i]!, x + 12, y + topPad + i * lineH);
  }
  ctx.restore();
}

/** Draws a pointy-top or flat-top hexagon aligned with axial `findPathHex`, with optional elevation bevel. */
export function drawHex2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  opts: HexDrawOptions2D = {},
): void {
  const flat = opts.orientation === 'flat';
  const startDeg = flat ? 0 : -30;
  const elev = Math.max(0, opts.elevation ?? 0);
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i += 1) {
    const rad = ((startDeg + i * 60) * Math.PI) / 180;
    pts.push([cx + Math.cos(rad) * radius, cy + Math.sin(rad) * radius]);
  }

  ctx.save();
  if (elev > 0) {
    for (let i = 0; i < 6; i += 1) {
      const a = pts[i]!;
      const b = pts[(i + 1) % 6]!;
      if (a[1] < cy - 1e-3 && b[1] < cy - 1e-3) continue;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(b[0], b[1] + elev);
      ctx.lineTo(a[0], a[1] + elev);
      ctx.closePath();
      ctx.fillStyle = (a[0] + b[0]) * 0.5 < cx
        ? (opts.sideLightColor ?? 'rgba(30, 41, 59, 0.72)')
        : (opts.sideDarkColor ?? 'rgba(12, 18, 30, 0.86)');
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < 6; i += 1) ctx.lineTo(pts[i]![0], pts[i]![1]);
  ctx.closePath();
  ctx.fillStyle = opts.fillColor ?? '#355070';
  ctx.fill();
  if (opts.highlight) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = (opts.lineWidth ?? 1.5) + 1.5;
    ctx.stroke();
  }
  if (opts.strokeColor !== undefined || opts.lineWidth !== undefined) {
    ctx.strokeStyle = opts.strokeColor ?? 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = opts.lineWidth ?? 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws an isometric diamond tile with shaded left and right extruded depth faces. */
export function drawIsoTile2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  depth: number,
  opts: IsoTileOptions2D = {},
): void {
  const d = Math.max(0, depth);
  ctx.save();
  if (d > 0) {
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx, cy + halfH + d);
    ctx.lineTo(cx - halfW, cy + d);
    ctx.closePath();
    ctx.fillStyle = opts.leftColor ?? '#3b5748';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx, cy + halfH + d);
    ctx.lineTo(cx + halfW, cy + d);
    ctx.closePath();
    ctx.fillStyle = opts.rightColor ?? '#263a30';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(cx, cy - halfH);
  ctx.lineTo(cx + halfW, cy);
  ctx.lineTo(cx, cy + halfH);
  ctx.lineTo(cx - halfW, cy);
  ctx.closePath();
  ctx.fillStyle = opts.topColor ?? '#558268';
  ctx.fill();

  if (opts.topHighlight) {
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy);
    ctx.lineTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.strokeStyle = opts.topHighlight;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  if (opts.strokeColor) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy);
    ctx.lineTo(cx, cy + halfH);
    ctx.lineTo(cx - halfW, cy);
    ctx.closePath();
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.lineWidth ?? 1.25;
    ctx.stroke();
  }
  ctx.restore();
}
