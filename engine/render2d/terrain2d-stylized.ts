import { clampByte } from '../core/math.ts';
import { wrapMod } from '../core/noise.ts';
import {
  BAYER_4X4,
  drawWrapped,
  hashGrid,
  mix3,
  periodicFbm,
  periodicNoise,
  type TerrainPainter2D,
} from './terrain2d-utils.ts';

export type StylizedTerrainKind2D =
  | 'dark-metal-deck'
  | 'paper-grain'
  | 'halftone-paper'
  | 'blueprint-grid'
  | 'mosaic-tile'
  | 'woven-fabric'
  | 'brass-rivets'
  | 'dither-matrix'
  | 'voxel-grid'
  | 'concrete-slabs'
  | 'porcelain-tile'
  | 'fresco-plaster'
  | 'circuit-trace'
  | 'marble-vein'
  | 'copper-plate'
  | 'greek-terracotta'
  | 'stained-cathedral';

function setPx(d: Uint8ClampedArray, i: number, r: number, g: number, b: number): void {
  d[i] = clampByte(r);
  d[i + 1] = clampByte(g);
  d[i + 2] = clampByte(b);
  d[i + 3] = 255;
}

export function paintDarkMetalDeck(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const row = Math.floor(v * tiles);
      const su = (u * tiles + (row & 1 ? 0.5 : 0)) % 1;
      const sv = (v * tiles) % 1;
      const col = Math.floor(u * tiles + (row & 1 ? 0.5 : 0)) % tiles;
      const plateTint = hashGrid(col, row, tiles, seed + 19);
      const patina = periodicFbm(u, v, 6, 3, seed + 101);
      const brush = periodicNoise(u * 0.25, v, 64, seed + 509);
      const micro = (hashGrid(x, y, w, seed + 881) - 0.5) * 7;

      const base = mix3(17, 23, 35, 29, 39, 57, plateTint * 0.55 + patina * 0.45);
      let shade = 0.92 + (brush - 0.5) * 0.14;
      const seamPx = tiles / w;
      if (su < seamPx * 2.2 || sv < seamPx * 2.2) shade *= 0.48;
      else if (su < seamPx * 4.5 || sv < seamPx * 4.5) shade *= 1.24;
      else if (su > 1 - seamPx * 2.5 || sv > 1 - seamPx * 2.5) shade *= 0.72;

      setPx(d, (y * w + x) * 4, base[0] * shade + micro, base[1] * shade + micro, base[2] * shade + micro * 1.15);
    }
  }
  ctx.putImageData(img, 0, 0);

  const cellW = w / tiles;
  const cellH = h / tiles;
  for (let row = 0; row < tiles; row += 1) {
    const xShift = row & 1 ? cellW * 0.5 : 0;
    for (let col = 0; col < tiles; col += 1) {
      const px = (col * cellW + xShift) % w;
      const py = row * cellH;
      const inset = 10;
      const corners: readonly [number, number][] = [
        [px + inset, py + inset],
        [px + cellW - inset, py + inset],
        [px + inset, py + cellH - inset],
        [px + cellW - inset, py + cellH - inset],
      ];
      for (const [rx, ry] of corners) {
        drawWrapped(w, h, rx % w, ry % h, 8, (ox, oy) => {
          ctx.fillStyle = 'rgba(6, 9, 16, 0.72)';
          ctx.beginPath();
          ctx.arc(ox, oy, 3.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(94, 118, 156, 0.55)';
          ctx.beginPath();
          ctx.arc(ox - 0.6, oy - 0.6, 1.7, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      if (((row + col) & 1) === 0) {
        const vx = (px + cellW * 0.5) % w;
        const vy = py + cellH * 0.5;
        drawWrapped(w, h, vx, vy, 32, (ox, oy) => {
          for (let s = -2; s <= 2; s += 1) {
            const ly = oy + s * 5;
            ctx.fillStyle = 'rgba(7, 10, 18, 0.68)';
            ctx.fillRect(ox - 20, ly - 1.5, 40, 2.4);
            ctx.fillStyle = 'rgba(78, 102, 138, 0.25)';
            ctx.fillRect(ox - 20, ly + 0.9, 40, 0.9);
          }
        });
      }
    }
  }
}

export function paintPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const macro = periodicFbm(u, v, 5, 3, seed);
      const fiber = periodicFbm(u * 2.0, v, 24, 2, seed + 257);
      const [r, g, b] = mix3(212, 198, 174, 242, 234, 218, macro * 0.65 + fiber * 0.35);
      setPx(d, (y * w + x) * 4, r, g, b);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintHalftonePaper(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const cells = 32;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const paper = periodicFbm(u, v, 6, 3, seed + 31);
      const tone = periodicFbm(u + 0.19, v + 0.43, 4, 3, seed + 149);
      const rx = ((u + v) * cells) % 1 - 0.5;
      const ry = ((u - v + 2) * cells) % 1 - 0.5;
      const dist = Math.hypot(rx, ry);
      const dotR = 0.14 + tone * 0.24;
      const dotMask = dist < dotR ? 1 : dist < dotR + 0.06 ? 1 - (dist - dotR) / 0.06 : 0;
      const grain = (hashGrid(x, y, w, seed + 613) - 0.5) * 10;
      const [pr, pg, pb] = mix3(238, 226, 198, 252, 245, 224, paper);
      const [r, g, b] = mix3(pr, pg, pb, 206, 166, 118, dotMask * 0.52);
      setPx(d, (y * w + x) * 4, r + grain, g + grain, b + grain * 0.8);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintBlueprintGrid(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const major = 4;
  const minor = 16;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const wash = periodicFbm(u, v, 4, 3, seed + 53);
      const tooth = (hashGrid(x, y, w, seed + 317) - 0.5) * 7;
      const mx = Math.min((u * major) % 1, 1 - ((u * major) % 1));
      const my = Math.min((v * major) % 1, 1 - ((v * major) % 1));
      const nx = Math.min((u * minor) % 1, 1 - ((u * minor) % 1));
      const ny = Math.min((v * minor) % 1, 1 - ((v * minor) % 1));
      const majorLine = mx < (major / w) * 1.4 || my < (major / h) * 1.4 ? 0.52 : 0;
      const minorLine = nx < (minor / w) * 0.9 || ny < (minor / h) * 0.9 ? 0.2 : 0;
      const cross =
        (mx < 0.045 && my < (major / h) * 1.5) || (my < 0.045 && mx < (major / w) * 1.5) ? 0.35 : 0;
      const lineMix = Math.min(0.85, Math.max(majorLine, minorLine) + cross);
      const [br, bg, bb] = mix3(11, 40, 82, 20, 68, 128, wash);
      const [r, g, b] = mix3(br, bg, bb, 224, 240, 255, lineMix);
      setPx(d, (y * w + x) * 4, r + tooth, g + tooth, b + tooth);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintMosaicTile(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const cols = 12;
  const rows = 12;
  const palette: readonly (readonly [number, number, number])[] = [
    [186, 114, 68],
    [46, 88, 134],
    [208, 162, 74],
    [62, 122, 114],
    [152, 72, 58],
  ];
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * rows);
    const rv = v * rows - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const ux = u * cols + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), cols);
      const ru = ux - Math.floor(ux);
      const edge = Math.min(ru, 1 - ru, rv, 1 - rv);
      const i = (y * w + x) * 4;
      if (edge < 0.075) {
        const grout = 0.72 + (edge / 0.075) * 0.28;
        setPx(d, i, 54 * grout, 48 * grout, 42 * grout);
      } else {
        const pick = Math.floor(hashGrid(col, row, cols, seed + 83) * palette.length);
        const swatch = palette[pick] ?? palette[0]!;
        const glaze = periodicFbm(u, v, 16, 2, seed + 229);
        const bevel = Math.min(1, (edge - 0.075) / 0.14);
        const sheen = (1 - ru) * 0.16 + (1 - rv) * 0.18;
        const k = (0.76 + bevel * 0.24) * (0.86 + glaze * 0.2 + sheen);
        setPx(d, i, swatch[0] * k, swatch[1] * k, swatch[2] * k);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintWovenFabric(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const threads = 32;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const ty = Math.floor(v * threads);
    const fy = v * threads - ty;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const tx = Math.floor(u * threads);
      const fx = u * threads - tx;
      const warpOver = ((tx + ty) & 1) === 0;
      const archX = Math.sin(fx * Math.PI);
      const archY = Math.sin(fy * Math.PI);
      const weave = warpOver ? archX * 0.72 + archY * 0.28 : archY * 0.72 + archX * 0.28;
      const dye = periodicFbm(u, v, 5, 3, seed + 137);
      const fuzz = (hashGrid(x, y, w, seed + 701) - 0.5) * 14;
      const [br, bg, bb] = warpOver
        ? mix3(196, 174, 146, 228, 210, 184, dye)
        : mix3(164, 142, 118, 206, 186, 160, dye);
      const shade = 0.74 + weave * 0.34;
      setPx(d, (y * w + x) * 4, br * shade + fuzz, bg * shade + fuzz, bb * shade + fuzz * 0.9);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintBrassRivets(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const row = Math.floor(v * tiles);
      const ux = u * tiles + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), tiles);
      const su = ux - Math.floor(ux);
      const sv = v * tiles - row;
      const tint = hashGrid(col, row, tiles, seed + 29);
      const patina = periodicFbm(u, v, 6, 3, seed + 193);
      const brush = periodicNoise(u * 0.25, v, 48, seed + 467);
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      let [r, g, b] = mix3(114, 78, 36, 198, 148, 66, tint * 0.45 + patina * 0.55);
      let shade = 0.88 + (brush - 0.5) * 0.2;
      if (edge < 0.022) {
        [r, g, b] = mix3(36, 26, 14, 54, 112, 92, Math.max(0, (patina - 0.45) * 1.6));
        shade = 0.72;
      } else if (edge < 0.048) {
        shade *= su < 0.05 || sv < 0.05 ? 1.24 : 0.74;
      }
      const rx = Math.min(su, 1 - su) - 0.11;
      const ry = Math.min(sv, 1 - sv) - 0.11;
      const rDist = Math.hypot(rx, ry);
      if (rDist < 0.046) {
        const dome = Math.sqrt(Math.max(0, 1 - (rDist / 0.046) ** 2));
        const spec = Math.max(0, 1 - Math.hypot(rx + 0.014, ry + 0.014) / 0.032);
        shade = 0.58 + dome * 0.55 + spec * 0.45;
      }
      setPx(d, (y * w + x) * 4, r * shade, g * shade, b * shade);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintDitherMatrix(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const levels: readonly (readonly [number, number, number])[] = [
    [18, 24, 34],
    [46, 62, 74],
    [104, 134, 118],
    [182, 206, 162],
  ];
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const field = periodicFbm(u, v, 4, 3, seed + 67) * 0.72 + periodicNoise(u, v, 12, seed + 389) * 0.28;
      const bayer = ((BAYER_4X4[y & 3]?.[x & 3] ?? 0) + 0.5) / 16;
      const scaled = field * (levels.length - 1);
      const baseIdx = Math.floor(scaled);
      const frac = scaled - baseIdx;
      const pick = Math.max(0, Math.min(levels.length - 1, baseIdx + (frac > bayer ? 1 : 0)));
      const swatch = levels[pick] ?? levels[0]!;
      const i = (y * w + x) * 4;
      d[i] = swatch[0];
      d[i + 1] = swatch[1];
      d[i + 2] = swatch[2];
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintVoxelGrid(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const blocks = 8;
  const micro = 32;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const by = Math.floor(v * blocks);
    const sv = v * blocks - by;
    const my = Math.floor(v * micro);
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const bx = Math.floor(u * blocks);
      const su = u * blocks - bx;
      const mx = Math.floor(u * micro);
      const blockTone = hashGrid(bx, by, blocks, seed + 13);
      const microTone = hashGrid(mx, my, micro, seed + 71);
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const [br, bg, bb] = mix3(74, 112, 78, 128, 166, 108, blockTone * 0.72 + microTone * 0.28);
      let shade = 0.88 + (microTone - 0.5) * 0.22;
      if (edge < 0.036) shade *= 0.44;
      else if (su < 0.1 || sv < 0.1) shade *= 1.18;
      else if (su > 0.9 || sv > 0.9) shade *= 0.74;
      setPx(d, (y * w + x) * 4, br * shade, bg * shade, bb * shade);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintConcreteSlabs(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * tiles);
    const sv = v * tiles - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const ux = u * tiles + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), tiles);
      const su = ux - Math.floor(ux);
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const slabTone = hashGrid(col, row, tiles, seed + 29);
      const mottle = periodicFbm(u, v, 5, 3, seed + 47);
      const board = periodicNoise(u * 0.5, v * 4, 32, seed + 223);
      const speck = (hashGrid(x, y, w, seed + 937) - 0.5) * 12;
      const [br, bg, bb] = mix3(114, 118, 124, 162, 166, 170, slabTone * 0.4 + mottle * 0.6);
      let shade = 0.9 + (board - 0.5) * 0.12;
      if (edge < 0.024) shade *= 0.48;
      else if (edge < 0.05) shade *= su < 0.05 || sv < 0.05 ? 1.12 : 0.82;
      const rx = Math.min(su, 1 - su) - 0.14;
      const ry = Math.min(sv, 1 - sv) - 0.14;
      const rDist = Math.hypot(rx, ry);
      if (rDist < 0.036) shade *= 0.58 + (rDist / 0.036) * 0.34;
      setPx(d, (y * w + x) * 4, br * shade + speck, bg * shade + speck, bb * shade + speck * 1.05);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintPorcelainTile(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * tiles);
    const sv = v * tiles - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const col = Math.floor(u * tiles);
      const su = u * tiles - col;
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const glaze = periodicFbm(u, v, 8, 2, seed + 41);
      const dx = su - 0.5;
      const dy = sv - 0.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const petals = ((col + row) & 1) === 0 ? 4 : 8;
      const petalR = 0.16 + 0.11 * Math.cos(ang * petals);
      const floral = r < petalR ? (r < 0.055 ? 0.92 : 0.72) : r < petalR + 0.03 ? 0.35 : 0;
      const corner = Math.hypot(Math.min(su, 1 - su), Math.min(sv, 1 - sv)) < 0.145 ? 0.68 : 0;
      const frame = edge > 0.072 && edge < 0.1 ? 0.62 : 0;
      const cobalt = Math.min(0.95, Math.max(floral, corner, frame));
      const [wr, wg, wb] = mix3(234, 240, 248, 249, 251, 255, glaze);
      const [cr, cg, cb] = mix3(wr, wg, wb, 34, 76, 156, cobalt);
      const sheen = 0.94 + (1 - su) * 0.05 + (1 - sv) * 0.05;
      const i = (y * w + x) * 4;
      if (edge < 0.038) {
        const g = 0.78 + (edge / 0.038) * 0.22;
        setPx(d, i, 192 * g, 198 * g, 208 * g);
      } else {
        setPx(d, i, cr * sheen, cg * sheen, cb * sheen);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintFrescoPlaster(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const lime = periodicFbm(u, v, 4, 3, seed + 61);
      const ochre = periodicFbm(u + 0.31, v + 0.17, 6, 3, seed + 173);
      const trowel = periodicNoise(u * 0.5, v * 2, 24, seed + 293);
      const c1 = Math.abs(periodicFbm(u, v, 10, 3, seed + 419) - 0.5);
      const c2 = Math.abs(periodicFbm(u + 0.43, v + 0.29, 18, 2, seed + 577) - 0.5);
      const crack = Math.min(c1, c2) < 0.018 ? 1 - Math.min(c1, c2) / 0.018 : 0;
      const grit = (hashGrid(x, y, w, seed + 733) - 0.5) * 11;
      const [br, bg, bb] = mix3(220, 202, 174, 242, 232, 212, lime);
      const [wr, wg, wb] = mix3(br, bg, bb, 186, 128, 86, Math.max(0, (ochre - 0.32) * 0.85));
      const [r, g, b] = mix3(wr, wg, wb, 110, 88, 66, crack * 0.62);
      const shade = 0.94 + (trowel - 0.5) * 0.14;
      setPx(d, (y * w + x) * 4, r * shade + grit, g * shade + grit, b * shade + grit * 0.85);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintCircuitTrace(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const cells = 8;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const cy = Math.floor(v * cells);
    const fv = v * cells - cy;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const cx = Math.floor(u * cells);
      const fu = u * cells - cx;
      const ch = hashGrid(cx, cy, cells, seed + 19);
      const sub = periodicFbm(u, v, 6, 2, seed + 89);
      const weave = 0.5 + 0.5 * Math.sin(u * 96 * Math.PI) * Math.sin(v * 96 * Math.PI);
      const hBus = ch > 0.22 && (Math.abs(fv - 0.25) < 0.06 || Math.abs(fv - 0.75) < 0.055);
      const vBus = ch < 0.78 && Math.abs(fu - 0.5) < 0.06;
      const diag = ((cx + cy) & 1) === 0 && Math.abs(fu - fv) < 0.06;
      const vDist = Math.hypot(fu - 0.5, fv - 0.5);
      const drill = vDist < 0.065;
      const goldPad = !drill && vDist < 0.16;
      let [r, g, b] = mix3(11, 38, 30, 22, 66, 50, sub * 0.7 + weave * 0.3);
      if (hBus || vBus || diag) [r, g, b] = mix3(38, 118, 76, 188, 142, 46, ch > 0.55 ? 0.72 : 0.28);
      if (goldPad) [r, g, b] = mix3(204, 158, 48, 242, 206, 94, 1 - vDist / 0.16);
      if (drill) [r, g, b] = [8, 16, 14];
      setPx(d, (y * w + x) * 4, r, g, b);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintMarbleVein(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const wx = periodicFbm(u, v, 4, 3, seed + 43) - 0.5;
      const wy = periodicFbm(u + 0.31, v + 0.19, 4, 3, seed + 127) - 0.5;
      const warp = periodicFbm((u + wx * 0.24 + 1) % 1, (v + wy * 0.24 + 1) % 1, 5, 4, seed + 251);
      const v1 = Math.pow(1 - Math.abs(Math.sin((u * 2 + v * 3 + warp * 2.4) * Math.PI)), 5);
      const v2 = Math.pow(1 - Math.abs(Math.sin((u * 5 - v * 2 + warp * 3.1) * Math.PI)), 9);
      const cloud = periodicFbm(u, v, 3, 3, seed + 409);
      const grain = (hashGrid(x, y, w, seed + 719) - 0.5) * 5;
      const [br, bg, bb] = mix3(226, 222, 215, 248, 246, 242, cloud);
      const [mr, mg, mb] = mix3(br, bg, bb, 128, 124, 120, Math.min(0.86, v1 * 0.78));
      const [r, g, b] = mix3(mr, mg, mb, 166, 152, 134, Math.min(0.65, v2 * 0.6));
      const sheen = 0.96 + (1 - u) * 0.03 + (1 - v) * 0.03;
      setPx(d, (y * w + x) * 4, r * sheen + grain, g * sheen + grain, b * sheen + grain);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintCopperPlate(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 2;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const sv = (v * tiles) % 1;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const su = (u * tiles) % 1;
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const tone = periodicFbm(u, v, 5, 3, seed + 71);
      const brush = periodicNoise(u * 0.5, v, 48, seed + 197);
      const h1 = 0.5 + 0.5 * Math.sin((u * 36 + v * 36 + (tone - 0.5) * 2.2) * Math.PI * 2);
      const h2 = 0.5 + 0.5 * Math.sin((u * 36 - v * 36) * Math.PI * 2);
      const etch = Math.min(0.86, (h1 < 0.22 ? 0.68 : 0) + (tone < 0.56 && h2 < 0.2 ? 0.42 : 0));
      const [cr, cg, cb] = mix3(148, 78, 48, 218, 138, 94, tone * 0.65 + brush * 0.35);
      const [r, g, b] = mix3(cr, cg, cb, 50, 25, 18, etch);
      const bevel = edge < 0.022 ? 0.56 : edge < 0.048 ? (su < 0.05 || sv < 0.05 ? 1.18 : 0.78) : 1.0;
      setPx(d, (y * w + x) * 4, r * bevel, g * bevel, b * bevel);
    }
  }
  ctx.putImageData(img, 0, 0);
}

const MEANDER_8X8: readonly number[] = [
  0b11111110, 0b10000010, 0b10111010, 0b10101010,
  0b10100010, 0b10111110, 0b10000000, 0b11111111,
];

export function paintGreekTerracotta(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const bv = (v * 4) % 1;
    const inFrieze = bv >= 0.14 && bv < 0.42;
    const isRule = Math.abs(bv - 0.1) < 0.025 || Math.abs(bv - 0.46) < 0.025;
    const my = Math.min(7, Math.floor(((bv - 0.14) / 0.28) * 8));
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const clay = periodicFbm(u, v, 6, 3, seed + 53);
      const wheel = 0.5 + 0.5 * Math.sin((v * 72 + (clay - 0.5) * 1.4) * Math.PI * 2);
      const grit = (hashGrid(x, y, w, seed + 743) - 0.5) * 10;
      const mx = Math.floor(u * 32) & 7;
      const keyOn = inFrieze && (((MEANDER_8X8[my] ?? 0) >> (7 - mx)) & 1) === 1;
      const wave = bv > 0.56 && bv < 0.86 && Math.abs((bv - 0.71) - Math.sin(u * Math.PI * 8) * 0.08) < 0.028;
      const blackGlaze = keyOn || wave;
      const [tr, tg, tb] = mix3(176, 82, 48, 218, 122, 74, clay * 0.68 + wheel * 0.32);
      const glazeSheen = 0.88 + (1 - bv) * 0.18 + wheel * 0.08;
      let [r, g, b] = blackGlaze ? [24 * glazeSheen, 20 * glazeSheen, 24 * glazeSheen] : [tr, tg, tb];
      if (isRule) [r, g, b] = mix3(r, g, b, 236, 198, 136, 0.72);
      setPx(d, (y * w + x) * 4, r + grit, g + grit * 0.85, b + grit * 0.7);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintStainedCathedral(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const tiles = 2;
  const jewels: readonly (readonly [number, number, number])[] = [
    [194, 38, 60],
    [38, 86, 192],
    [228, 168, 42],
    [36, 144, 96],
    [136, 56, 176],
  ];
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * tiles);
    const sv = v * tiles - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const col = Math.floor(u * tiles);
      const su = u * tiles - col;
      const dx = su - 0.5;
      const dy = sv - 0.5;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + Math.PI;
      const spokes = 12;
      const spokeIdx = Math.floor((ang / (Math.PI * 2)) * spokes);
      const spokeFrac = ((ang / (Math.PI * 2)) * spokes) % 1;
      const spokeEdge = Math.min(spokeFrac, 1 - spokeFrac) * Math.max(0.18, r * 2.4);
      const ringEdge = Math.min(Math.abs(r - 0.13), Math.abs(r - 0.27), Math.abs(r - 0.41));
      const frameEdge = Math.min(su, 1 - su, sv, 1 - sv);
      const inRose = r < 0.42;
      const qx = ((su + sv) * 6) % 1;
      const qy = ((su - sv + 2) * 6) % 1;
      const quarryEdge = Math.min(qx, 1 - qx, qy, 1 - qy);
      const lead = inRose
        ? (ringEdge < 0.018 || (r > 0.12 && spokeEdge < 0.032))
        : (frameEdge < 0.022 || quarryEdge < 0.055);
      const glass = periodicFbm(u, v, 14, 3, seed + 389);
      const i = (y * w + x) * 4;
      if (lead) {
        const bevel = 0.72 + glass * 0.4;
        setPx(d, i, 24 * bevel, 26 * bevel, 34 * bevel);
      } else {
        const ringIdx = r < 0.13 ? 0 : r < 0.27 ? 1 : r < 0.42 ? 2 : 3;
        const cellId = inRose ? spokeIdx + ringIdx * 7 : Math.floor((su + sv) * 6) * 5 + Math.floor((su - sv + 2) * 6);
        const pick = Math.floor(hashGrid(cellId + col * 11, ringIdx + row * 13, 32, seed + 97) * jewels.length);
        const swatch = jewels[pick] ?? jewels[0]!;
        const glow = inRose ? 0.84 + Math.min(0.32, ringEdge * 3.8) : 0.72 + Math.min(0.28, quarryEdge * 1.4);
        const k = glow * (0.86 + glass * 0.28);
        setPx(d, i, swatch[0] * k, swatch[1] * k, swatch[2] * k);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

export const STYLIZED_TERRAIN_PAINTERS_2D: Readonly<Record<StylizedTerrainKind2D, TerrainPainter2D>> = {
  'dark-metal-deck': paintDarkMetalDeck,
  'paper-grain': paintPaperGrain,
  'halftone-paper': paintHalftonePaper,
  'blueprint-grid': paintBlueprintGrid,
  'mosaic-tile': paintMosaicTile,
  'woven-fabric': paintWovenFabric,
  'brass-rivets': paintBrassRivets,
  'dither-matrix': paintDitherMatrix,
  'voxel-grid': paintVoxelGrid,
  'concrete-slabs': paintConcreteSlabs,
  'porcelain-tile': paintPorcelainTile,
  'fresco-plaster': paintFrescoPlaster,
  'circuit-trace': paintCircuitTrace,
  'marble-vein': paintMarbleVein,
  'copper-plate': paintCopperPlate,
  'greek-terracotta': paintGreekTerracotta,
  'stained-cathedral': paintStainedCathedral,
};
