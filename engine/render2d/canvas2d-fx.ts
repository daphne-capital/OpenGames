/**
 * Pooled Deterministic Particle, Shockwave Ring & Floating Text FX Kit for `StageCanvas2D`.
 * Zero per-frame heap allocations during bursts; pure simulation (`step`) is Node-testable.
 */

export interface Canvas2DBurstOptions {
  readonly count?: number;
  readonly color?: string;
  readonly speedMin?: number;
  readonly speedMax?: number;
  readonly sizeMin?: number;
  readonly sizeMax?: number;
  readonly lifeSec?: number;
  readonly gravity?: number;
  readonly shape?: 'circle' | 'square' | 'spark';
  readonly seed?: number;
  readonly densityScale?: number;
}

export interface Canvas2DFxOptions {
  readonly maxParticles?: number;
  readonly maxPopups?: number;
  readonly maxRings?: number;
  readonly densityScale?: number;
}

export interface Canvas2DRingOptions {
  readonly color?: string;
  readonly startRadius?: number;
  readonly endRadius?: number;
  readonly lineWidth?: number;
  readonly lifeSec?: number;
}

export interface Canvas2DPopupOptions {
  readonly color?: string;
  readonly strokeColor?: string;
  readonly fontSize?: number;
  readonly riseSpeed?: number;
  readonly lifeSec?: number;
}

export interface Canvas2DFx {
  burst(x: number, y: number, opts?: Canvas2DBurstOptions): void;
  ring(x: number, y: number, opts?: Canvas2DRingOptions): void;
  popup(text: string, x: number, y: number, opts?: Canvas2DPopupOptions): void;
  step(dtSec: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  clear(): void;
  setDensityScale(scale: number): void;
  readonly densityScale: number;
  readonly activeParticles: number;
  readonly activeRings: number;
  readonly activePopups: number;
}

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  gravity: number;
  color: string;
  shape: 'circle' | 'square' | 'spark';
}

interface RingSlot {
  active: boolean;
  x: number;
  y: number;
  startR: number;
  endR: number;
  lineWidth: number;
  age: number;
  life: number;
  color: string;
}

interface PopupSlot {
  active: boolean;
  text: string;
  x: number;
  y: number;
  riseSpeed: number;
  age: number;
  life: number;
  fontSize: number;
  color: string;
  strokeColor: string;
}

function clampDensityScale(scale?: number): number {
  if (typeof scale !== 'number' || !Number.isFinite(scale)) return 1;
  return Math.max(0.15, Math.min(2.0, scale));
}

export function createCanvas2DFx(opts?: Canvas2DFxOptions): Canvas2DFx;
export function createCanvas2DFx(
  maxParticles?: number,
  maxPopups?: number,
  maxRings?: number,
  opts?: { readonly densityScale?: number },
): Canvas2DFx;
export function createCanvas2DFx(
  maxParticlesOrOpts: number | Canvas2DFxOptions = 256,
  maxPopupsArg = 48,
  maxRingsArg = 32,
  optsArg?: { readonly densityScale?: number },
): Canvas2DFx {
  const initOpts = typeof maxParticlesOrOpts === 'object' && maxParticlesOrOpts !== null ? maxParticlesOrOpts : undefined;
  const maxParticles = Math.max(1, (initOpts?.maxParticles ?? (typeof maxParticlesOrOpts === 'number' ? maxParticlesOrOpts : 256)) | 0);
  const maxPopups = Math.max(1, (initOpts?.maxPopups ?? maxPopupsArg) | 0);
  const maxRings = Math.max(1, (initOpts?.maxRings ?? maxRingsArg) | 0);
  let densityScale = clampDensityScale(initOpts?.densityScale ?? optsArg?.densityScale);
  const particles: ParticleSlot[] = Array.from({ length: maxParticles }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, age: 0, life: 0.4, gravity: 0, color: '#ffffff', shape: 'circle',
  }));
  const rings: RingSlot[] = Array.from({ length: maxRings }, () => ({
    active: false, x: 0, y: 0, startR: 6, endR: 48, lineWidth: 3, age: 0, life: 0.35, color: '#ffffff',
  }));
  const popups: PopupSlot[] = Array.from({ length: maxPopups }, () => ({
    active: false, text: '', x: 0, y: 0, riseSpeed: 42, age: 0, life: 0.8, fontSize: 18, color: '#ffffff', strokeColor: 'rgba(0,0,0,0.65)',
  }));

  let pCursor = 0;
  let rCursor = 0;
  let tCursor = 0;
  let prng = 0x6d2b79f5;

  const nextUnit = (): number => {
    prng = (prng + 0x6d2b79f5) | 0;
    let t = Math.imul(prng ^ (prng >>> 15), 1 | prng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    burst(x, y, opts) {
      if (opts?.seed !== undefined) prng = (opts.seed | 0) || 1;
      const baseCount = opts?.count ?? 12;
      const scale = opts?.densityScale !== undefined ? clampDensityScale(opts.densityScale) : densityScale;
      const scaledCount = scale === 1 ? baseCount : Math.round(baseCount * scale);
      const count = Math.max(1, Math.min(maxParticles, scaledCount | 0));
      const speedMin = opts?.speedMin ?? 60;
      const speedMax = opts?.speedMax ?? 190;
      const sizeMin = opts?.sizeMin ?? 3;
      const sizeMax = opts?.sizeMax ?? 7;
      const life = Math.max(0.05, opts?.lifeSec ?? 0.45);
      const gravity = opts?.gravity ?? 120;
      const color = opts?.color ?? '#fbbf24';
      const shape = opts?.shape ?? 'circle';
      for (let i = 0; i < count; i++) {
        const slot = particles[pCursor % maxParticles]!;
        pCursor = (pCursor + 1) % maxParticles;
        const ang = nextUnit() * Math.PI * 2;
        const spd = speedMin + nextUnit() * (speedMax - speedMin);
        slot.active = true;
        slot.x = x;
        slot.y = y;
        slot.vx = Math.cos(ang) * spd;
        slot.vy = Math.sin(ang) * spd;
        slot.size = sizeMin + nextUnit() * (sizeMax - sizeMin);
        slot.age = 0;
        slot.life = life * (0.75 + nextUnit() * 0.5);
        slot.gravity = gravity;
        slot.color = color;
        slot.shape = shape;
      }
    },
    ring(x, y, opts) {
      const slot = rings[rCursor % maxRings]!;
      rCursor = (rCursor + 1) % maxRings;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.startR = opts?.startRadius ?? 8;
      slot.endR = opts?.endRadius ?? 54;
      slot.lineWidth = opts?.lineWidth ?? 3;
      slot.age = 0;
      slot.life = Math.max(0.05, opts?.lifeSec ?? 0.32);
      slot.color = opts?.color ?? '#38bdf8';
    },
    popup(text, x, y, opts) {
      if (!text) return;
      const slot = popups[tCursor % maxPopups]!;
      tCursor = (tCursor + 1) % maxPopups;
      slot.active = true;
      slot.text = text;
      slot.x = x;
      slot.y = y;
      slot.riseSpeed = opts?.riseSpeed ?? 44;
      slot.age = 0;
      slot.life = Math.max(0.1, opts?.lifeSec ?? 0.78);
      slot.fontSize = Math.max(14, opts?.fontSize ?? 18);
      slot.color = opts?.color ?? '#fef08a';
      slot.strokeColor = opts?.strokeColor ?? 'rgba(15, 23, 42, 0.78)';
    },
    step(dtSec) {
      if (!Number.isFinite(dtSec) || dtSec <= 0) return;
      for (const p of particles) {
        if (!p.active) continue;
        p.age += dtSec;
        if (p.age >= p.life) { p.active = false; continue; }
        p.vy += p.gravity * dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
      }
      for (const r of rings) {
        if (!r.active) continue;
        r.age += dtSec;
        if (r.age >= r.life) r.active = false;
      }
      for (const t of popups) {
        if (!t.active) continue;
        t.age += dtSec;
        if (t.age >= t.life) { t.active = false; continue; }
        t.y -= t.riseSpeed * dtSec;
      }
    },
    render(ctx) {
      ctx.save();
      for (const r of rings) {
        if (!r.active) continue;
        const k = r.age / r.life;
        const rad = r.startR + (r.endR - r.startR) * (1 - (1 - k) * (1 - k));
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * (1 - k * 0.6));
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const p of particles) {
        if (!p.active) continue;
        const k = p.age / p.life;
        const sz = p.size * (1 - k * 0.55);
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.fillStyle = p.color;
        if (p.shape === 'square') {
          ctx.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
        } else if (p.shape === 'spark') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1.5, sz * 0.4);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, sz * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const t of popups) {
        if (!t.active) continue;
        const k = t.age / t.life;
        ctx.globalAlpha = k < 0.7 ? 1 : Math.max(0, (1 - k) / 0.3);
        ctx.font = `800 ${t.fontSize}px system-ui, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = t.strokeColor;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.restore();
    },
    clear() {
      for (const p of particles) p.active = false;
      for (const r of rings) r.active = false;
      for (const t of popups) t.active = false;
    },
    setDensityScale(scale: number) {
      densityScale = clampDensityScale(scale);
    },
    get densityScale() {
      return densityScale;
    },
    get activeParticles() {
      let c = 0;
      for (const p of particles) if (p.active) c++;
      return c;
    },
    get activeRings() {
      let c = 0;
      for (const r of rings) if (r.active) c++;
      return c;
    },
    get activePopups() {
      let c = 0;
      for (const t of popups) if (t.active) c++;
      return c;
    },
  };
}
