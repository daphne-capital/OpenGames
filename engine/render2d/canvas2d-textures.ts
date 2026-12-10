/**
 * Cached procedural surface, 9-slice frame, and SVG sprite baker for Canvas2D / WebGL2 games.
 * Generates tactile parchment, wood, stone, linen, water, and dithered pixel textures once at boot.
 */

export type ProceduralSurfaceKind = 'parchment' | 'wood' | 'stone' | 'linen' | 'water' | 'pixel-dither';

export interface ProceduralSurfaceOptions {
  readonly width?: number;
  readonly height?: number;
  readonly seed?: number;
  readonly baseHex?: string;
  readonly accentHex?: string;
  readonly contrast?: number;
}

const surfaceCache = new Map<string, HTMLCanvasElement>();

function hash2D(x: number, y: number, seed: number): number {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 0xffffffff;
}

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
      } else {
        const bayer = ((BAYER_4X4[y & 3]?.[x & 3] ?? 0) + 0.5) / 16;
        const grad = y / Math.max(1, h - 1);
        t = grad + (n1 - 0.5) * 0.2 > bayer ? 0.85 : 0.15;
      }

      const mix = Math.max(0, Math.min(1, 0.5 + (t - 0.5) * contrast));
      const idx = (y * w + x) * 4;
      out[idx] = Math.round(base[0] + (accent[0] - base[0]) * mix);
      out[idx + 1] = Math.round(base[1] + (accent[1] - base[1]) * mix);
      out[idx + 2] = Math.round(base[2] + (accent[2] - base[2]) * mix);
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
