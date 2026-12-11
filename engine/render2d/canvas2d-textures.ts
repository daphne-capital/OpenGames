/**
 * Cached procedural surface, 9-slice frame, and SVG sprite baker for Canvas2D / WebGL2 games.
 * Generates tactile parchment, wood, stone, linen, water, dithered pixel, halftone, blueprint,
 * chalk, ceramic mosaic, woven-felt, concrete, frosted-glass, porcelain, fresco, circuit,
 * zen-sand, marble, copper, jade, terracotta-pottery, runestone, tatami, lava-crust, and coral textures once at boot.
 */

import type { ArtSurfaceKind } from '../core/art-recipes.ts';
import { clampByte } from '../core/math.ts';
import { hash2D } from '../core/noise.ts';

export type ProceduralSurfaceKind = ArtSurfaceKind;

export const PROCEDURAL_SURFACE_KINDS: readonly ProceduralSurfaceKind[] = [
  'parchment',
  'wood',
  'stone',
  'linen',
  'water',
  'pixel-dither',
  'halftone',
  'blueprint',
  'chalk',
  'mosaic',
  'woven-felt',
  'concrete',
  'frosted-glass',
  'porcelain',
  'fresco',
  'circuit',
  'zen-sand',
  'marble',
  'copper',
  'jade',
  'terracotta-pottery',
  'runestone',
  'tatami',
  'lava-crust',
  'coral',
] as const;

export interface ProceduralSurfaceOptions {
  readonly width?: number;
  readonly height?: number;
  readonly seed?: number;
  readonly baseHex?: string;
  readonly accentHex?: string;
  readonly contrast?: number;
}

const surfaceCache = new Map<string, HTMLCanvasElement>();

function parseHexRgb(hex: string, fallback: readonly [number, number, number]): readonly [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return fallback;
}

const DEFAULTS: Readonly<Record<ProceduralSurfaceKind, { base: readonly [number, number, number]; accent: readonly [number, number, number] }>> = {
  parchment: { base: [241, 232, 212], accent: [204, 184, 150] },
  wood: { base: [122, 82, 52], accent: [78, 49, 29] },
  stone: { base: [112, 118, 124], accent: [74, 80, 88] },
  linen: { base: [226, 220, 206], accent: [194, 185, 168] },
  water: { base: [44, 108, 138], accent: [96, 174, 198] },
  'pixel-dither': { base: [42, 52, 74], accent: [64, 82, 112] },
  halftone: { base: [250, 241, 218], accent: [198, 66, 56] },
  blueprint: { base: [11, 44, 89], accent: [218, 238, 255] },
  chalk: { base: [30, 42, 38], accent: [226, 224, 216] },
  mosaic: { base: [188, 122, 76], accent: [46, 86, 134] },
  'woven-felt': { base: [232, 218, 198], accent: [172, 142, 114] },
  concrete: { base: [142, 146, 150], accent: [82, 86, 92] },
  'frosted-glass': { base: [204, 224, 244], accent: [146, 232, 220] },
  porcelain: { base: [242, 246, 250], accent: [36, 78, 156] },
  fresco: { base: [232, 218, 194], accent: [176, 116, 76] },
  circuit: { base: [16, 48, 38], accent: [216, 168, 56] },
  'zen-sand': { base: [236, 232, 222], accent: [186, 178, 162] },
  marble: { base: [242, 240, 236], accent: [132, 128, 124] },
  copper: { base: [186, 108, 72], accent: [74, 38, 24] },
  jade: { base: [42, 128, 96], accent: [152, 224, 184] },
  'terracotta-pottery': { base: [194, 96, 56], accent: [28, 22, 24] },
  runestone: { base: [74, 84, 96], accent: [164, 198, 218] },
  tatami: { base: [198, 190, 134], accent: [34, 42, 54] },
  'lava-crust': { base: [34, 30, 38], accent: [248, 112, 24] },
  coral: { base: [196, 178, 144], accent: [236, 98, 108] },
};

const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** Pure RGBA pixel synthesizer for procedural textures (Node-testable without DOM). */
export function synthesizeSurfacePixels(
  kind: ProceduralSurfaceKind,
  width: number,
  height: number,
  opts: ProceduralSurfaceOptions = {},
): Uint8ClampedArray {
  const w = Math.max(8, Math.floor(width));
  const h = Math.max(8, Math.floor(height));
  const seed = (opts.seed ?? 1337) | 0;
  const contrast = opts.contrast ?? 1;
  const def = DEFAULTS[kind];
  const base = opts.baseHex ? parseHexRgb(opts.baseHex, def.base) : def.base;
  const accent = opts.accentHex ? parseHexRgb(opts.accentHex, def.accent) : def.accent;
  const out = new Uint8ClampedArray(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let t = 0;
      const n1 = hash2D(x >> 2, y >> 2, seed);
      const n2 = hash2D(x, y, seed + 17);
      if (kind === 'parchment') {
        const fiber = Math.sin(x * 0.08 + n1 * 2.4) * 0.14 + Math.cos(y * 0.06 + n1 * 1.9) * 0.12;
        t = 0.25 + fiber + (n2 - 0.5) * 0.24;
      } else if (kind === 'wood') {
        const ring = Math.sin((y * 0.24 + Math.sin(x * 0.035 + seed) * 2.2) * 1.8);
        t = 0.45 + ring * 0.35 + (n2 - 0.5) * 0.12;
      } else if (kind === 'stone') {
        const crack = Math.abs(Math.sin(x * 0.11 + y * 0.07 + n1 * 3.1));
        t = 0.35 + (1 - crack) * 0.38 + (n2 - 0.5) * 0.22;
      } else if (kind === 'linen') {
        const warp = ((x & 3) === 0 ? 0.32 : 0) + ((y & 3) === 0 ? 0.28 : 0);
        t = 0.18 + warp + (n2 - 0.5) * 0.14;
      } else if (kind === 'water') {
        const wave = Math.sin(x * 0.14 + Math.sin(y * 0.12) * 1.8) * 0.35 + Math.cos(y * 0.18 - x * 0.05) * 0.25;
        t = 0.45 + wave + (n1 - 0.5) * 0.15;
      } else if (kind === 'halftone') {
        const u = ((x + y) / 7) % 1 - 0.5;
        const v = (((x - y) % 7 + 7) % 7) / 7 - 0.5;
        const dist = Math.hypot(u, v);
        const rad = 0.18 + (y / Math.max(1, h - 1)) * 0.22 + (n1 - 0.5) * 0.06;
        t = dist < rad ? 0.82 : 0.08 + (n2 - 0.5) * 0.1;
      } else if (kind === 'blueprint') {
        const major = (x & 31) === 0 || (y & 31) === 0;
        const minor = (x & 7) === 0 || (y & 7) === 0;
        const wash = Math.sin(x * 0.04 + y * 0.03 + n1 * 1.6) * 0.08;
        t = (major ? 0.72 : minor ? 0.28 : 0.06) + wash + (n2 - 0.5) * 0.08;
      } else if (kind === 'chalk') {
        const smudge = Math.sin(x * 0.07 + Math.cos(y * 0.05) * 2.1 + n1 * 2.6) * 0.16;
        const dust = hash2D(x >> 3, y >> 1, seed + 59) * 0.22;
        t = 0.14 + Math.max(0, smudge) + dust + (n2 - 0.5) * 0.24;
      } else if (kind === 'mosaic') {
        const row = y >> 3;
        const rx = (x + (row & 1 ? 4 : 0)) & 7;
        const ry = y & 7;
        const col = (x + (row & 1 ? 4 : 0)) >> 3;
        const grout = rx === 0 || ry === 0;
        const tileTone = hash2D(col, row, seed + 97);
        t = grout ? 0.04 : 0.2 + tileTone * 0.68 + (n2 - 0.5) * 0.08;
      } else if (kind === 'woven-felt') {
        const tx = x >> 2;
        const ty = y >> 2;
        const fx = (x & 3) / 3;
        const fy = (y & 3) / 3;
        const over = ((tx + ty) & 1) === 0;
        const rib = over ? Math.sin(fx * Math.PI) : Math.sin(fy * Math.PI);
        t = 0.16 + rib * 0.52 + (n2 - 0.5) * 0.26;
      } else if (kind === 'concrete') {
        const row = y >> 5;
        const rx = (x + (row & 1 ? 16 : 0)) & 31;
        const ry = y & 31;
        const seam = rx <= 1 || ry <= 1;
        const dx = Math.min(rx, 31 - rx) - 5;
        const dy = Math.min(ry, 31 - ry) - 5;
        const dimple = Math.hypot(dx, dy) < 2.2;
        const board = Math.sin(y * 0.35 + n1 * 1.4) * 0.08;
        const aggregate = (hash2D(x >> 1, y >> 1, seed + 131) - 0.5) * 0.22 + (n2 - 0.5) * 0.18;
        t = seam ? 0.86 : dimple ? 0.78 : 0.28 + board + aggregate;
      } else if (kind === 'frosted-glass') {
        const u = x / w;
        const v = y / h;
        const aurora = 0.5 + 0.5 * Math.sin((u * 1.35 + v * 0.85) * Math.PI * 2 + Math.sin(u * 4.2 + seed) * 0.75);
        const sheen = Math.exp(-Math.pow((u * 0.72 - v * 0.58 + 0.14) * 5.2, 2));
        const frost = (n2 - 0.5) * 0.22 + (n1 - 0.5) * 0.12;
        t = 0.14 + aurora * 0.44 + sheen * 0.36 + frost;
      } else if (kind === 'porcelain') {
        const rx = x & 15;
        const ry = y & 15;
        const fx = rx / 16 - 0.5;
        const fy = ry / 16 - 0.5;
        const dist = Math.hypot(fx, fy);
        const petal = 0.2 + 0.1 * Math.cos(Math.atan2(fy, fx) * 4);
        const grout = rx === 0 || ry === 0;
        const frame = rx === 2 || rx === 14 || ry === 2 || ry === 14;
        t = grout ? 0.26 : dist < petal ? 0.84 : frame ? 0.58 : 0.06 + (n1 - 0.5) * 0.08 + (n2 - 0.5) * 0.05;
      } else if (kind === 'fresco') {
        const wash = Math.sin(x * 0.06 + Math.cos(y * 0.05) * 1.8 + n1 * 2.4) * 0.22;
        const crack = Math.abs(Math.sin(x * 0.13 + y * 0.11 + n1 * 3.8));
        const vein = crack < 0.09 ? 0.52 : 0;
        t = 0.24 + wash + vein + (n2 - 0.5) * 0.2;
      } else if (kind === 'circuit') {
        const cx = x >> 4;
        const cy = y >> 4;
        const rx = x & 15;
        const ry = y & 15;
        const cell = hash2D(cx, cy, seed + 163);
        const trace = (cell > 0.25 && (ry === 4 || ry === 12)) || (cell < 0.75 && rx === 8) || (((cx + cy) & 1) === 0 && Math.abs(rx - ry) <= 1);
        const vDist = Math.hypot(rx - 8, ry - 8);
        const pad = vDist >= 1.5 && vDist <= 3.1;
        t = vDist < 1.5 ? 0.02 : pad ? 0.94 : trace ? 0.58 : 0.08 + (n2 - 0.5) * 0.12;
      } else if (kind === 'zen-sand') {
        const groove = 0.5 + 0.5 * Math.sin(y * 0.68 + Math.sin(x * 0.08 + seed) * 2.1);
        const pebble = n2 > 0.965 ? 0.34 : (n2 - 0.5) * 0.14;
        t = 0.14 + groove * 0.64 + pebble;
      } else if (kind === 'marble') {
        const swirl = Math.sin(x * 0.045 - y * 0.035 + n1 * 2.6) * 2.2;
        const v1 = Math.pow(1 - Math.abs(Math.sin(x * 0.075 + y * 0.09 + swirl)), 4);
        const v2 = Math.pow(1 - Math.abs(Math.sin(x * 0.14 - y * 0.06 + swirl * 1.4)), 7);
        t = 0.06 + v1 * 0.68 + v2 * 0.24 + (n2 - 0.5) * 0.06;
      } else if (kind === 'copper') {
        const rx = x & 31;
        const ry = y & 31;
        const seam = rx === 0 || ry === 0;
        const h1 = 0.5 + 0.5 * Math.sin((x + y) * 0.85 + n1 * 1.6);
        const h2 = 0.5 + 0.5 * Math.sin((x - y) * 0.85);
        const hatch = (h1 < 0.24 ? 0.58 : 0) + (n1 < 0.52 && h2 < 0.2 ? 0.28 : 0);
        const brush = Math.sin(y * 0.45 + n1 * 1.8) * 0.09;
        t = seam ? 0.9 : 0.12 + hatch + brush + (n2 - 0.5) * 0.1;
      } else if (kind === 'jade') {
        const rx = x & 15;
        const ry = y & 15;
        const seam = rx === 0 || ry === 0;
        const fret = rx === 2 || rx === 14 || ry === 2 || ry === 14;
        const cloud = 0.5 + 0.5 * Math.sin(x * 0.09 + Math.cos(y * 0.08) * 1.9 + n1 * 2.5);
        const vein = Math.pow(1 - Math.abs(Math.sin(x * 0.11 + y * 0.07 + cloud * 2.2)), 5);
        t = seam ? 0.02 : fret ? 0.14 : 0.2 + cloud * 0.38 + vein * 0.42 + (n2 - 0.5) * 0.08;
      } else if (kind === 'terracotta-pottery') {
        const ry = y & 15;
        const mx = x & 7;
        const my = ry - 4;
        const meander =
          my >= 0 &&
          my < 8 &&
          (my === 0 ||
            my === 7 ||
            (mx === 0 && my < 7) ||
            (mx === 6 && my < 6) ||
            (my === 2 && mx >= 2 && mx <= 4) ||
            (mx === 2 && my >= 2 && my <= 5) ||
            (my === 5 && mx >= 2 && mx <= 6));
        const rule = ry === 2 || ry === 13;
        const wheel = Math.sin(y * 0.58 + n1 * 1.3) * 0.08;
        t = meander ? 0.92 : rule ? 0.72 : 0.12 + wheel + (n2 - 0.5) * 0.14;
      } else if (kind === 'runestone') {
        const row = y >> 4;
        const rx = (x + (row & 1 ? 8 : 0)) & 15;
        const ry = y & 15;
        const col = (x + (row & 1 ? 8 : 0)) >> 4;
        const seam = rx === 0 || ry === 0;
        const glyph = Math.floor(hash2D(col, row, seed + 211) * 3);
        const inBox = rx >= 4 && rx <= 12 && ry >= 3 && ry <= 13;
        const stave = inBox && rx === 8;
        const spur =
          inBox &&
          ((glyph === 0 && Math.abs(Math.abs(rx - 8) - (8 - ry)) <= 0) ||
            (glyph === 1 && rx >= 8 && (rx - 8 === ry - 5 || rx - 8 === ry - 9)) ||
            (glyph === 2 && Math.abs(rx - 8) + Math.abs(ry - 8) === 3));
        const slate = Math.sin(y * 0.42 + n1 * 2.1) * 0.1;
        t = seam ? 0.04 : stave || spur ? 0.88 : 0.24 + slate + (n2 - 0.5) * 0.2;
      } else if (kind === 'tatami') {
        const row = y >> 4;
        const rx = (x + (row & 1 ? 16 : 0)) & 31;
        const ry = y & 15;
        const heri = rx <= 1 || rx >= 30;
        const seam = ry === 0;
        const reed = 0.5 + 0.5 * Math.sin(y * 1.45 + (n1 - 0.5) * 0.8);
        const brocade = ((x + y) & 3) === 0 || ((x - y) & 3) === 0 ? 0.1 : 0;
        t = seam ? 0.96 : heri ? 0.84 + brocade : 0.08 + reed * 0.18 + (n2 - 0.5) * 0.12;
      } else if (kind === 'lava-crust') {
        const c1 = Math.abs(Math.sin(x * 0.12 + y * 0.08 + n1 * 3.4));
        const c2 = Math.abs(Math.sin(x * 0.09 - y * 0.13 + n1 * 2.9));
        const fissure = Math.min(c1, c2);
        const magma = fissure < 0.085 ? 0.95 : fissure < 0.19 ? 0.45 * (1 - (fissure - 0.085) / 0.105) : 0;
        t = magma > 0 ? magma : 0.08 + (n2 - 0.5) * 0.16;
      } else if (kind === 'coral') {
        const cx = x >> 4;
        const cy = y >> 4;
        const dx = (x & 15) - 7.5;
        const dy = (y & 15) - 7.5;
        const dist = Math.hypot(dx, dy);
        const cell = hash2D(cx, cy, seed + 251);
        const petalR = 4.1 + Math.cos(Math.atan2(dy, dx) * 5 + cell * 6.28) * 1.1;
        const polyp = cell > 0.32 && dist < petalR ? (dist < 1.5 ? 0.58 : 0.88) : 0;
        const caustic = Math.sin(x * 0.16 + Math.cos(y * 0.14) * 1.6) * 0.12;
        t = polyp > 0 ? polyp : 0.14 + caustic + (n2 - 0.5) * 0.14;
      } else {
        const bayer = ((BAYER_4X4[y & 3]?.[x & 3] ?? 0) + 0.5) / 16;
        const grad = y / Math.max(1, h - 1);
        t = grad + (n1 - 0.5) * 0.2 > bayer ? 0.85 : 0.15;
      }

      const mix = Math.max(0, Math.min(1, 0.5 + (t - 0.5) * contrast));
      const idx = (y * w + x) * 4;
      out[idx] = clampByte(base[0] + (accent[0] - base[0]) * mix);
      out[idx + 1] = clampByte(base[1] + (accent[1] - base[1]) * mix);
      out[idx + 2] = clampByte(base[2] + (accent[2] - base[2]) * mix);
      out[idx + 3] = 255;
    }
  }
  return out;
}

/** Bake and cache a reusable procedural Canvas2D surface tile. Returns null in headless Node. */
export function bakeProceduralSurface(
  kind: ProceduralSurfaceKind,
  opts: ProceduralSurfaceOptions = {},
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const w = Math.max(8, Math.floor(opts.width ?? 128));
  const h = Math.max(8, Math.floor(opts.height ?? 128));
  const key = `${kind}:${w}x${h}:${opts.seed ?? 1337}:${opts.baseHex ?? ''}:${opts.accentHex ?? ''}:${opts.contrast ?? 1}`;
  const cached = surfaceCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const pixels = synthesizeSurfacePixels(kind, w, h, opts);
  const img = ctx.createImageData(w, h);
  img.data.set(pixels);
  ctx.putImageData(img, 0, 0);
  surfaceCache.set(key, canvas);
  return canvas;
}

/** Draw a 9-slice scaled sprite/frame without distorting corners or borders. */
export function drawNineSlice(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource & { readonly width: number; readonly height: number },
  x: number,
  y: number,
  w: number,
  h: number,
  slicePx: number,
): void {
  const sw = source.width;
  const sh = source.height;
  const s = Math.max(1, Math.min(slicePx, Math.floor(sw / 3), Math.floor(sh / 3), Math.floor(w / 2), Math.floor(h / 2)));
  const cw = sw - s * 2;
  const ch = sh - s * 2;
  const dw = Math.max(0, w - s * 2);
  const dh = Math.max(0, h - s * 2);

  ctx.drawImage(source, 0, 0, s, s, x, y, s, s);
  ctx.drawImage(source, s, 0, cw, s, x + s, y, dw, s);
  ctx.drawImage(source, sw - s, 0, s, s, x + s + dw, y, s, s);
  ctx.drawImage(source, 0, s, s, ch, x, y + s, s, dh);
  ctx.drawImage(source, s, s, cw, ch, x + s, y + s, dw, dh);
  ctx.drawImage(source, sw - s, s, s, ch, x + s + dw, y + s, s, dh);
  ctx.drawImage(source, 0, sh - s, s, s, x, y + s + dh, s, s);
  ctx.drawImage(source, s, sh - s, cw, s, x + s, y + s + dh, dw, s);
  ctx.drawImage(source, sw - s, sh - s, s, s, x + s + dw, y + s + dh, s, s);
}

/** Rasterize an inline SVG markup string once into an offscreen HTMLCanvasElement sprite. */
export function rasterizeSvgSprite(svgMarkup: string, width: number, height: number): Promise<HTMLCanvasElement | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.floor(width));
      c.height = Math.max(1, Math.floor(height));
      const ctx = c.getContext('2d');
      if (ctx) ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => resolve(null);
    img.src = encoded;
  });
}

export function clearProceduralSurfaceCache(): void {
  surfaceCache.clear();
}
