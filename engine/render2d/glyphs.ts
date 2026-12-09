import { hexToCss } from './palettes.ts';

export const FONT_SANS_2D = 'system-ui, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
export const FONT_MONO_2D = 'ui-monospace, "Cascadia Mono", "Consolas", "PingFang SC", "Microsoft YaHei", monospace';

export interface TextStyle2D {
  readonly size?: number;
  readonly color?: number | string;
  readonly align?: CanvasTextAlign;
  readonly baseline?: CanvasTextBaseline;
  readonly weight?: string | number;
  readonly mono?: boolean;
  readonly outlineColor?: number | string;
  readonly outlineWidth?: number;
  readonly alpha?: number;
  readonly offsetY?: number;
}

export interface BarStyle2D {
  readonly bgColor?: number | string;
  readonly borderColor?: number | string;
  readonly radius?: number;
  readonly world?: boolean;
  readonly centered?: boolean;
  readonly label?: string;
  readonly alpha?: number;
}

export interface PopupOptions2D {
  readonly size?: number;
  readonly duration?: number;
  readonly vy?: number;
  readonly world?: boolean;
}

interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  age: number;
  duration: number;
  size: number;
  text: string;
  color: string;
  world: boolean;
}

export type WorldProjector2D = (wx: number, wy: number, out?: { x: number; y: number }) => { x: number; y: number };

function toCss(color: number | string | undefined, fallback: string): string {
  return color === undefined ? fallback : typeof color === 'number' ? hexToCss(color) : color;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const cr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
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

export class OverlayText2D {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D | null;
  private width = 1;
  private height = 1;
  private project: WorldProjector2D;
  private readonly popups: FloatingPopup[] = [];
  private popupCursor = 0;
  private readonly tmpPt = { x: 0, y: 0 };

  constructor(overlayCanvas: HTMLCanvasElement, project: WorldProjector2D, maxPopups = 64) {
    this.canvas = overlayCanvas;
    this.ctx = overlayCanvas.getContext('2d');
    this.project = project;
    for (let i = 0; i < maxPopups; i += 1) {
      this.popups.push({
        active: false, x: 0, y: 0, vy: -42, age: 0, duration: 0.85,
        size: 16, text: '', color: '#ffd166', world: true,
      });
    }
  }

  /** @internal */
  beginFrame(width: number, height: number, dpr: number, project?: WorldProjector2D): void {
    if (project) this.project = project;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.width = w;
    this.height = h;
    if (!this.ctx) return;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.clearRect(0, 0, w, h);
  }

  clearPopups(): void {
    for (const p of this.popups) p.active = false;
  }

  drawScreenText(x: number, y: number, text: string, opts?: TextStyle2D): void {
    const ctx = this.ctx;
    if (!ctx || !text) return;
    const size = Math.max(8, opts?.size ?? 16);
    const dy = y + (opts?.offsetY ?? 0);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opts?.alpha ?? 1));
    ctx.font = `${opts?.weight ?? 700} ${size}px ${opts?.mono ? FONT_MONO_2D : FONT_SANS_2D}`;
    ctx.textAlign = opts?.align ?? 'left';
    ctx.textBaseline = opts?.baseline ?? 'top';
    ctx.lineJoin = 'round';
    const outW = opts?.outlineWidth ?? 3;
    if (outW > 0) {
      ctx.strokeStyle = toCss(opts?.outlineColor, 'rgba(4,8,18,0.84)');
      ctx.lineWidth = outW;
      ctx.strokeText(text, x, dy);
    }
    ctx.fillStyle = toCss(opts?.color, '#f8fafc');
    ctx.fillText(text, x, dy);
    ctx.restore();
  }

  drawWorldText(wx: number, wy: number, text: string, opts?: TextStyle2D): void {
    const pt = this.project(wx, wy, this.tmpPt);
    this.drawScreenText(pt.x, pt.y, text, { align: 'center', baseline: 'middle', size: 14, ...opts });
  }

  spawnPopup(x: number, y: number, text: string, color: number | string = 0xffd166, opts?: PopupOptions2D): void {
    if (!text || this.popups.length === 0) return;
    let slot = this.popups.find((p) => !p.active);
    if (!slot) {
      slot = this.popups[this.popupCursor % this.popups.length];
      this.popupCursor = (this.popupCursor + 1) % this.popups.length;
    }
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.vy = opts?.vy ?? -46;
    slot.age = 0;
    slot.duration = Math.max(0.15, opts?.duration ?? 0.85);
    slot.size = opts?.size ?? 16;
    slot.text = text;
    slot.color = toCss(color, '#ffd166');
    slot.world = opts?.world ?? true;
  }

  drawBar(
    x: number, y: number, w: number, h: number,
    ratio: number, color: number | string = 0x38bdf8, opts?: BarStyle2D
  ): void {
    const ctx = this.ctx;
    if (!ctx || w <= 0 || h <= 0) return;
    const isWorld = opts?.world ?? false;
    const pt = isWorld ? this.project(x, y, this.tmpPt) : { x, y };
    const sx = pt.x - ((opts?.centered ?? isWorld) ? w * 0.5 : 0);
    const sy = pt.y - ((opts?.centered ?? isWorld) ? h * 0.5 : 0);
    const clamped = Math.max(0, Math.min(1, ratio));
    const rad = opts?.radius ?? Math.min(h * 0.5, 5);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opts?.alpha ?? 1));
    roundRectPath(ctx, sx, sy, w, h, rad);
    ctx.fillStyle = toCss(opts?.bgColor, 'rgba(8,14,28,0.78)');
    ctx.fill();
    if (clamped > 0.002) {
      roundRectPath(ctx, sx, sy, Math.min(w, Math.max(rad * 1.2, w * clamped)), h, rad);
      ctx.fillStyle = toCss(color, '#38bdf8');
      ctx.fill();
    }
    roundRectPath(ctx, sx, sy, w, h, rad);
    ctx.strokeStyle = toCss(opts?.borderColor, 'rgba(255,255,255,0.28)');
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    if (opts?.label) {
      this.drawScreenText(sx + w * 0.5, sy + h * 0.5, opts.label, {
        size: Math.max(9, Math.round(h * 0.72)), align: 'center', baseline: 'middle', outlineWidth: 2.5, alpha: opts.alpha,
      });
    }
  }

  drawReticle(
    x: number, y: number, radius = 14, color: number | string = 0x00f0ff,
    opts?: { readonly world?: boolean; readonly rotation?: number; readonly alpha?: number }
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const pt = opts?.world ? this.project(x, y, this.tmpPt) : { x, y };
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opts?.alpha ?? 0.92));
    ctx.translate(pt.x, pt.y);
    if (opts?.rotation) ctx.rotate(opts.rotation);
    ctx.strokeStyle = toCss(color, '#00f0ff');
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    const t0 = radius * 0.55;
    const t1 = radius * 1.32;
    ctx.moveTo(t0, 0); ctx.lineTo(t1, 0);
    ctx.moveTo(-t0, 0); ctx.lineTo(-t1, 0);
    ctx.moveTo(0, t0); ctx.lineTo(0, t1);
    ctx.moveTo(0, -t0); ctx.lineTo(0, -t1);
    ctx.stroke();
    ctx.restore();
  }

  drawDecal(
    drawFn: (ctx: CanvasRenderingContext2D) => void,
    opts?: { readonly x?: number; readonly y?: number; readonly world?: boolean; readonly rotation?: number; readonly scale?: number; readonly alpha?: number }
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const pt = opts?.world ? this.project(opts.x ?? 0, opts.y ?? 0, this.tmpPt) : { x: opts?.x ?? 0, y: opts?.y ?? 0 };
    ctx.save();
    if (opts?.alpha !== undefined) ctx.globalAlpha = Math.max(0, Math.min(1, opts.alpha));
    ctx.translate(pt.x, pt.y);
    if (opts?.rotation) ctx.rotate(opts.rotation);
    if (opts?.scale !== undefined) ctx.scale(opts.scale, opts.scale);
    drawFn(ctx);
    ctx.restore();
  }

  /** @internal */
  endFrame(dt: number): void {
    const stepDt = dt > 0 ? Math.min(dt, 0.1) : 0;
    for (const p of this.popups) {
      if (!p.active) continue;
      p.age += stepDt;
      if (p.age >= p.duration) {
        p.active = false;
        continue;
      }
      p.y += p.vy * stepDt;
      p.vy *= Math.exp(-2.4 * stepDt);
      if (!this.ctx) continue;
      const t = p.age / p.duration;
      const popScale = t < 0.16 ? 0.72 + (t / 0.16) * 0.42 : 1.14 - ((t - 0.16) / 0.84) * 0.18;
      const alpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35);
      const pt = p.world ? this.project(p.x, p.y, this.tmpPt) : { x: p.x, y: p.y };
      if (pt.x < -120 || pt.x > this.width + 120 || pt.y < -80 || pt.y > this.height + 80) continue;
      this.drawScreenText(pt.x, pt.y, p.text, {
        size: Math.round(p.size * popScale), color: p.color, align: 'center', baseline: 'middle',
        weight: 800, outlineWidth: 3.5, alpha,
      });
    }
  }
}
