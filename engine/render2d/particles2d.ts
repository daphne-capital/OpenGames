import { lerpColorHex } from './palettes.ts';
import type { Material2D, Stage2D } from './renderer2d.ts';

export type ParticleBurstKind = 'sparks' | 'explosion' | 'pickup' | 'thruster' | 'dust' | 'ring';

export interface ParticleBurstOptions {
  readonly count?: number;
  readonly color?: number;
  readonly speed?: number;
  readonly size?: number;
  readonly spread?: number;
  readonly angle?: number;
  readonly densityScale?: number;
}

export interface ParticleSystem2DOptions {
  readonly densityScale?: number;
}

function clampDensityScale(scale?: number): number {
  if (typeof scale !== 'number' || !Number.isFinite(scale)) return 1;
  return Math.max(0.15, Math.min(2.0, scale));
}

const STRIDE = 13; // x, y, vx, vy, drag, grav, age, life, s0, s1, rot, spin, glow
const SHAPE_CIRCLE = 0;
const SHAPE_STREAK = 1;
const SHAPE_RING = 2;
const SHAPE_DIAMOND = 3;

export class ParticleSystem2D {
  readonly capacity: number;
  private densityScale: number;
  private active = 0;
  private cursor = 0;
  private rngState = 0x9e3779b9;
  private steppedFrame = false;
  private drawnFrame = false;
  private readonly buf: Float32Array;
  private readonly col: Uint32Array;
  private readonly shape: Uint8Array;
  private readonly drawOpts: { glow: number; alpha: number; mat: Material2D } = { glow: 0, alpha: 1, mat: 'emissive' };

  constructor(capacity = 2048, opts?: ParticleSystem2DOptions) {
    this.capacity = Math.max(64, capacity | 0);
    this.densityScale = clampDensityScale(opts?.densityScale);
    this.buf = new Float32Array(this.capacity * STRIDE);
    this.col = new Uint32Array(this.capacity);
    this.shape = new Uint8Array(this.capacity);
  }

  getDensityScale(): number {
    return this.densityScale;
  }

  setDensityScale(scale: number): void {
    this.densityScale = clampDensityScale(scale);
  }

  get activeCount(): number {
    return this.active;
  }

  clear(): void {
    this.active = 0;
    this.cursor = 0;
    this.rngState = 0x9e3779b9;
  }

  /** @internal */
  beginFrame(): void {
    this.steppedFrame = false;
    this.drawnFrame = false;
  }

  /** @internal */
  wasStepped(): boolean {
    return this.steppedFrame;
  }

  /** @internal */
  wasDrawn(): boolean {
    return this.drawnFrame;
  }

  private rand(): number {
    let s = this.rngState | 0;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.rngState = s;
    return (s >>> 0) / 4294967296;
  }

  private range(min: number, max: number): number {
    return min + (max - min) * this.rand();
  }

  private spawn(
    x: number, y: number, vx: number, vy: number,
    life: number, s0: number, s1: number, color: number,
    glow: number, drag: number, grav: number, shape: number, spin = 0
  ): void {
    let idx: number;
    if (this.active < this.capacity) {
      idx = this.active;
      this.active += 1;
    } else {
      idx = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacity;
    }
    const o = idx * STRIDE;
    const b = this.buf;
    b[o] = x;
    b[o + 1] = y;
    b[o + 2] = vx;
    b[o + 3] = vy;
    b[o + 4] = drag;
    b[o + 5] = grav;
    b[o + 6] = 0;
    b[o + 7] = Math.max(0.04, life);
    b[o + 8] = s0;
    b[o + 9] = s1;
    b[o + 10] = this.rand() * Math.PI * 2;
    b[o + 11] = spin;
    b[o + 12] = glow;
    this.col[idx] = color & 0xffffff;
    this.shape[idx] = shape;
  }

  burst(kind: ParticleBurstKind, x: number, y: number, opts?: ParticleBurstOptions): void {
    const spread = opts?.spread ?? (kind === 'thruster' ? 0.46 : kind === 'dust' ? Math.PI : Math.PI * 2);
    const baseAngle = opts?.angle ?? (kind === 'thruster' ? Math.PI : kind === 'dust' ? -Math.PI * 0.5 : 0);
    const scale = opts?.densityScale !== undefined ? clampDensityScale(opts.densityScale) : this.densityScale;
    const scaleCount = (base: number): number => {
      if (base <= 0) return 0;
      return scale === 1 ? base : Math.max(1, Math.round(base * scale));
    };

    if (kind === 'ring') {
      const n = scaleCount(opts?.count ?? 1);
      const col = opts?.color ?? 0x00f0ff;
      const endR = opts?.size ?? 54;
      for (let k = 0; k < n; k += 1) {
        this.spawn(x, y, 0, 0, 0.36 + k * 0.08, endR * 0.18, endR * (1 + k * 0.28), col, 1.25, 0, 0, SHAPE_RING);
      }
      return;
    }

    if (kind === 'explosion') {
      const n = scaleCount(opts?.count ?? 26);
      const col = opts?.color ?? 0xff5424;
      const hotCol = lerpColorHex(col, 0xfff2b2, 0.52);
      const spd = opts?.speed ?? 240;
      const sz = opts?.size ?? 7.5;
      this.spawn(x, y, 0, 0, 0.34, sz * 0.7, sz * 6.8, hotCol, 1.35, 0, 0, SHAPE_RING);
      for (let k = 0; k < n; k += 1) {
        const a = baseAngle + (this.rand() - 0.5) * spread;
        const streak = (k & 1) === 0;
        const v = spd * this.range(streak ? 0.55 : 0.2, streak ? 1.35 : 0.9);
        this.spawn(
          x, y, Math.cos(a) * v, Math.sin(a) * v,
          this.range(0.24, 0.62), sz * this.range(0.55, 1.15), 0.4,
          streak ? hotCol : col, streak ? 1.4 : 0.95,
          streak ? 3.8 : 2.8, streak ? 80 : 25,
          streak ? SHAPE_STREAK : SHAPE_CIRCLE
        );
      }
      return;
    }

    if (kind === 'pickup') {
      const n = scaleCount(opts?.count ?? 12);
      const col = opts?.color ?? 0xffd166;
      const spd = opts?.speed ?? 135;
      const sz = opts?.size ?? 5.5;
      this.spawn(x, y, 0, 0, 0.28, sz * 0.6, sz * 4.6, col, 1.15, 0, 0, SHAPE_RING);
      for (let k = 0; k < n; k += 1) {
        const a = baseAngle + (this.rand() - 0.5) * spread;
        const v = spd * this.range(0.35, 1.15);
        const c = (k & 1) === 0 ? col : lerpColorHex(col, 0xffffff, 0.45);
        this.spawn(
          x, y, Math.cos(a) * v, Math.sin(a) * v - 28,
          this.range(0.32, 0.65), sz * this.range(0.7, 1.25), 0.5,
          c, 1.15, 3.2, -75, SHAPE_DIAMOND, this.range(-7, 7)
        );
      }
      return;
    }

    const n = scaleCount(opts?.count ?? (kind === 'sparks' ? 14 : kind === 'thruster' ? 4 : 8));
    const col = opts?.color ?? (kind === 'sparks' ? 0xffcc44 : kind === 'thruster' ? 0x38f8ff : 0x94a3b8);
    const spd = opts?.speed ?? (kind === 'sparks' ? 260 : kind === 'thruster' ? 175 : 75);
    const sz = opts?.size ?? (kind === 'sparks' ? 3.0 : kind === 'thruster' ? 4.5 : 5.0);
    for (let k = 0; k < n; k += 1) {
      const a = baseAngle + (this.rand() - 0.5) * spread;
      const v = spd * this.range(0.45, 1.2);
      const s0 = sz * this.range(0.75, 1.25);
      if (kind === 'sparks') {
        this.spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, this.range(0.22, 0.48), s0, 0.4, col, 1.25, 4.2, 135, SHAPE_STREAK);
      } else if (kind === 'thruster') {
        this.spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, this.range(0.14, 0.28), s0, 0.3, col, 0.95, 3.6, 0, SHAPE_CIRCLE);
      } else {
        this.spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, this.range(0.28, 0.52), s0, s0 * 1.45, col, 0.05, 4.8, -18, SHAPE_CIRCLE);
      }
    }
  }

  step(dt: number): void {
    this.steppedFrame = true;
    if (dt <= 0) return;
    const stepDt = Math.min(dt, 0.1);
    const b = this.buf;
    let i = 0;
    while (i < this.active) {
      const o = i * STRIDE;
      const nextAge = (b[o + 6] ?? 0) + stepDt;
      if (nextAge >= (b[o + 7] ?? 0.1)) {
        const last = this.active - 1;
        if (i !== last) {
          b.copyWithin(o, last * STRIDE, last * STRIDE + STRIDE);
          this.col[i] = this.col[last] ?? 0xffffff;
          this.shape[i] = this.shape[last] ?? 0;
        }
        this.active = last;
        continue;
      }
      b[o + 6] = nextAge;
      const damp = Math.exp(-(b[o + 4] ?? 0) * stepDt);
      const vx = (b[o + 2] ?? 0) * damp;
      const vy = ((b[o + 3] ?? 0) + (b[o + 5] ?? 0) * stepDt) * damp;
      b[o + 2] = vx;
      b[o + 3] = vy;
      b[o] = (b[o] ?? 0) + vx * stepDt;
      b[o + 1] = (b[o + 1] ?? 0) + vy * stepDt;
      b[o + 10] = (b[o + 10] ?? 0) + (b[o + 11] ?? 0) * stepDt;
      i += 1;
    }
  }

  draw(stage: Stage2D): void {
    this.drawnFrame = true;
    const b = this.buf;
    const opts = this.drawOpts;
    for (let i = 0; i < this.active; i += 1) {
      const o = i * STRIDE;
      const t = (b[o + 6] ?? 0) / (b[o + 7] ?? 1);
      const inv = 1 - t;
      const ease = 1 - inv * inv * inv;
      const s0 = b[o + 8] ?? 1;
      const size = s0 + ((b[o + 9] ?? 0) - s0) * ease;
      if (size <= 0.1) continue;
      const px = b[o] ?? 0;
      const py = b[o + 1] ?? 0;
      const col = this.col[i] ?? 0xffffff;
      const sh = this.shape[i] ?? 0;
      const rawGlow = b[o + 12] ?? 0;
      opts.alpha = Math.min(1, inv * 1.25);
      opts.glow = rawGlow * inv;
      opts.mat = rawGlow > 0.15 ? 'emissive' : 'flat';
      if (sh === SHAPE_STREAK) {
        const vx = b[o + 2] ?? 0;
        const vy = b[o + 3] ?? 0;
        const len = Math.max(size * 2.1, Math.min(size * 7.5, Math.hypot(vx, vy) * 0.045));
        stage.drawCapsule(px, py, len, Math.max(0.8, size * 0.55), Math.atan2(vy, vx), col, opts);
      } else if (sh === SHAPE_RING) {
        opts.alpha = inv * inv;
        stage.drawRing(px, py, size, Math.max(1.2, (1 - ease * 0.7) * 3.5), col, opts);
      } else if (sh === SHAPE_DIAMOND) {
        stage.drawPoly(px, py, size, 4, b[o + 10] ?? 0, col, opts);
      } else {
        stage.drawCircle(px, py, size, col, opts);
      }
    }
  }
}
