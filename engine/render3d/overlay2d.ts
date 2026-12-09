import * as THREE from 'three';

export interface WorldPoint3D { readonly x: number; readonly y: number; readonly z: number; }

export interface BracketOptions {
  readonly size?: number; readonly color?: string; readonly label?: string;
  readonly reticle?: boolean; readonly showOffscreen?: boolean;
}

export interface HealthBarOptions {
  readonly width?: number; readonly height?: number;
  readonly color?: string; readonly offsetY?: number;
}

export interface ProjectedPoint3D {
  readonly x: number; readonly y: number; readonly ndcX: number; readonly ndcY: number;
  readonly inFront: boolean; readonly onScreen: boolean;
  readonly edgeX: number; readonly edgeY: number; readonly edgeAngle: number;
}

interface QueuedBracket {
  readonly x: number; readonly y: number; readonly z: number;
  readonly size: number; readonly color: string; readonly label: string;
  readonly reticle: boolean; readonly showOffscreen: boolean;
}

interface QueuedHealthBar {
  readonly x: number; readonly y: number; readonly z: number;
  readonly ratio: number; readonly width: number; readonly height: number;
  readonly color: string; readonly offsetY: number;
}

interface QueuedThreat {
  readonly x: number; readonly y: number; readonly z: number;
  readonly color: string; readonly label: string;
}

interface ActivePopup {
  x: number; y: number; z: number;
  text: string; color: string; age: number; duration: number;
}

const MAX_POPUPS = 48;
const MONO_FONT_SM = '600 10px ui-monospace, SFMono-Regular, Consolas, monospace';
const MONO_FONT_LG = '700 13px ui-monospace, SFMono-Regular, Consolas, monospace';

export class TacticalOverlay3D {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D | null;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private readonly brackets: QueuedBracket[] = [];
  private readonly bars: QueuedHealthBar[] = [];
  private readonly threats: QueuedThreat[] = [];
  private readonly popups: ActivePopup[] = [];
  private readonly tmpNdc = new THREE.Vector3();
  private readonly tmpView = new THREE.Vector3();

  constructor(overlayCanvas: HTMLCanvasElement) {
    this.canvas = overlayCanvas;
    this.ctx = overlayCanvas.getContext('2d');
  }

  beginFrame(width: number, height: number, dpr: number): void {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    const p = Math.max(0.5, dpr);
    const pxW = Math.max(1, Math.round(w * p));
    const pxH = Math.max(1, Math.round(h * p));

    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
    this.width = w;
    this.height = h;
    this.dpr = p;
    this.brackets.length = 0;
    this.bars.length = 0;
    this.threats.length = 0;

    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.clearRect(0, 0, w, h);
    }
  }

  project(pos: WorldPoint3D, camera: THREE.Camera): ProjectedPoint3D {
    this.tmpView.set(pos.x, pos.y, pos.z).applyMatrix4(camera.matrixWorldInverse);
    this.tmpNdc.set(pos.x, pos.y, pos.z).project(camera);

    const inFront = this.tmpView.z < -0.05;
    const ndcX = this.tmpNdc.x;
    const ndcY = this.tmpNdc.y;
    const onScreen = inFront && Math.abs(ndcX) <= 1 && Math.abs(ndcY) <= 1;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const sx = (ndcX * 0.5 + 0.5) * this.width;
    const sy = (-ndcY * 0.5 + 0.5) * this.height;

    let dx = inFront ? ndcX * cx : this.tmpView.x;
    let dy = inFront ? -ndcY * cy : -this.tmpView.y;
    if (Math.abs(dx) < 1e-5 && Math.abs(dy) < 1e-5) dy = 1;

    const margin = 24;
    const hx = Math.max(8, cx - margin);
    const hy = Math.max(8, cy - margin);
    const scale = 1 / Math.max(Math.abs(dx) / hx, Math.abs(dy) / hy);

    return {
      x: sx, y: sy, ndcX, ndcY, inFront, onScreen,
      edgeX: cx + dx * scale, edgeY: cy + dy * scale, edgeAngle: Math.atan2(dy, dx),
    };
  }

  drawTargetBracket(pos: WorldPoint3D, opts?: BracketOptions): void {
    this.brackets.push({
      x: pos.x, y: pos.y, z: pos.z,
      size: opts?.size ?? 30,
      color: opts?.color ?? '#38bdf8',
      label: opts?.label ?? '',
      reticle: opts?.reticle ?? true,
      showOffscreen: opts?.showOffscreen ?? true,
    });
  }

  drawBracket(pos: WorldPoint3D, opts?: BracketOptions): void {
    this.drawTargetBracket(pos, opts);
  }

  drawHealthBar(pos: WorldPoint3D, hp: number, maxHp: number, opts?: HealthBarOptions): void {
    const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
    const autoColor = ratio > 0.55 ? '#22c55e' : ratio > 0.25 ? '#f59e0b' : '#ef4444';
    this.bars.push({
      x: pos.x, y: pos.y, z: pos.z, ratio,
      width: opts?.width ?? 44, height: opts?.height ?? 5,
      color: opts?.color ?? autoColor, offsetY: opts?.offsetY ?? 24,
    });
  }

  drawThreatArrow(pos: WorldPoint3D, color = '#f43f5e', label = ''): void {
    this.threats.push({ x: pos.x, y: pos.y, z: pos.z, color, label });
  }

  spawnPopup(pos: WorldPoint3D, text: string, color = '#fde047', durationSec = 0.85): void {
    if (this.popups.length >= MAX_POPUPS) this.popups.shift();
    this.popups.push({ x: pos.x, y: pos.y, z: pos.z, text, color, age: 0, duration: Math.max(0.15, durationSec) });
  }

  clearPopups(): void {
    this.popups.length = 0;
  }

  flush(
    camera: THREE.Camera,
    dtSec: number,
    hudVisible = true,
    flash?: { readonly colorHex: number; readonly alpha: number }
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    camera.updateMatrixWorld();

    if (hudVisible) {
      for (const b of this.brackets) {
        const p = this.project(b, camera);
        if (p.onScreen) this.paintBracket(ctx, p.x, p.y, b.size, b.color, b.label, b.reticle);
        else if (b.showOffscreen) this.paintEdgeArrow(ctx, p.edgeX, p.edgeY, p.edgeAngle, b.color, b.label);
      }
      for (const t of this.threats) {
        const p = this.project(t, camera);
        if (!p.onScreen) this.paintEdgeArrow(ctx, p.edgeX, p.edgeY, p.edgeAngle, t.color, t.label);
      }
      for (const bar of this.bars) {
        const p = this.project(bar, camera);
        if (!p.onScreen) continue;
        const bx = Math.round(p.x - bar.width * 0.5);
        const by = Math.round(p.y - bar.offsetY);
        ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
        ctx.fillRect(bx - 1, by - 1, bar.width + 2, bar.height + 2);
        ctx.fillStyle = bar.color;
        ctx.fillRect(bx, by, Math.round(bar.width * bar.ratio), bar.height);
      }
    }

    let i = 0;
    while (i < this.popups.length) {
      const pop = this.popups[i];
      if (!pop) break;
      pop.age += Math.max(0, dtSec);
      if (pop.age >= pop.duration) {
        this.popups.splice(i, 1);
        continue;
      }
      if (hudVisible) {
        const p = this.project(pop, camera);
        if (p.inFront) {
          const t = pop.age / pop.duration;
          const py = p.y - 10 - t * 28;
          ctx.save();
          ctx.globalAlpha = 1 - t * t;
          ctx.font = MONO_FONT_LG;
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(5, 8, 15, 0.9)';
          ctx.strokeText(pop.text, p.x, py);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, p.x, py);
          ctx.restore();
        }
      }
      i++;
    }

    if (flash && flash.alpha > 0.002) {
      const c = flash.colorHex;
      ctx.fillStyle = `rgba(${(c >> 16) & 0xff}, ${(c >> 8) & 0xff}, ${c & 0xff}, ${Math.min(1, flash.alpha)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private paintBracket(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, label: string, reticle: boolean): void {
    const h = size * 0.5;
    const arm = Math.max(5, size * 0.28);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - h, y - h + arm); ctx.lineTo(x - h, y - h); ctx.lineTo(x - h + arm, y - h);
    ctx.moveTo(x + h - arm, y - h); ctx.lineTo(x + h, y - h); ctx.lineTo(x + h, y - h + arm);
    ctx.moveTo(x - h, y + h - arm); ctx.lineTo(x - h, y + h); ctx.lineTo(x - h + arm, y + h);
    ctx.moveTo(x + h - arm, y + h); ctx.lineTo(x + h, y + h); ctx.lineTo(x + h, y + h - arm);
    if (reticle) {
      ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y);
      ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3);
    }
    ctx.stroke();
    if (label) {
      ctx.font = MONO_FONT_SM;
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(label, x, y - h - 5);
    }
  }

  private paintEdgeArrow(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, color: string, label: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(9, 0); ctx.lineTo(-7, -6); ctx.lineTo(-4, 0); ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (label) {
      ctx.font = MONO_FONT_SM;
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(label, x, y - 11);
    }
  }
}
