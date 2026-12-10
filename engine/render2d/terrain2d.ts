import type { ArtTerrain2DKind } from '../core/art-recipes.ts';
import { clampByte } from '../core/math.ts';
import {
  createMulberry32,
  fbmTileable2D,
  hash2D,
  valueNoiseTileable2D,
  wrapMod,
} from '../core/noise.ts';
import { bakeProceduralAtlas2D, type Texture2DHandle } from './sprites2d.ts';

export type TerrainKind2D = ArtTerrain2DKind;

export const TERRAIN_KINDS_2D: readonly TerrainKind2D[] = [
  'meadow-grass',
  'cobblestone',
  'dark-metal-deck',
  'desert-sand',
  'deep-space-nebula',
  'wood-planks',
  'water-ripples',
  'snow-ice',
  'paper-grain',
  'halftone-paper',
  'blueprint-grid',
  'mosaic-tile',
  'woven-fabric',
  'brass-rivets',
  'dither-matrix',
] as const;

const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hashGrid(ix: number, iy: number, period: number, seed: number): number {
  return hash2D(wrapMod(ix, period), wrapMod(iy, period), seed);
}

function periodicNoise(u: number, v: number, period: number, seed: number): number {
  return valueNoiseTileable2D(u * period, v * period, period, seed);
}

function periodicFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  return fbmTileable2D(u * basePeriod, v * basePeriod, basePeriod, seed, octaves);
}

function mix3(
  rA: number, gA: number, bA: number,
  rB: number, gB: number, bB: number,
  t: number,
): [number, number, number] {
  const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return [rA + (rB - rA) * k, gA + (gB - gA) * k, bA + (bB - bA) * k];
}

function drawWrapped(
  w: number,
  h: number,
  x: number,
  y: number,
  pad: number,
  fn: (ox: number, oy: number) => void,
): void {
  const xs = [x];
  const ys = [y];
  if (x < pad) xs.push(x + w);
  else if (x > w - pad) xs.push(x - w);
  if (y < pad) ys.push(y + h);
  else if (y > h - pad) ys.push(y - h);
  for (const ox of xs) {
    for (const oy of ys) fn(ox, oy);
  }
}

function paintMeadowGrass(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const macro = periodicFbm(u, v, 4, 4, seed);
      const detail = periodicFbm(u + 0.31, v + 0.17, 16, 3, seed + 401);
      const grain = (hashGrid(x, y, w, seed + 911) - 0.5) * 14;
      const base = mix3(24, 52, 31, 46, 92, 47, macro);
      const sun = mix3(base[0], base[1], base[2], 74, 126, 58, Math.max(0, (detail - 0.45) * 1.6));
      const ao = 0.86 + detail * 0.24;
      const idx = (y * w + x) * 4;
      d[idx] = clampByte(sun[0] * ao + grain);
      d[idx + 1] = clampByte(sun[1] * ao + grain * 1.1);
      d[idx + 2] = clampByte(sun[2] * ao + grain * 0.7);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const rand = createMulberry32(seed ^ 0x51a7);
  const tuftCount = Math.round((w * h) / 1500);
  ctx.lineCap = 'round';
  for (let i = 0; i < tuftCount; i += 1) {
    const tx = rand() * w;
    const ty = rand() * h;
    const blades = 3 + Math.floor(rand() * 3);
    const bright = rand() > 0.45;
    drawWrapped(w, h, tx, ty, 18, (ox, oy) => {
      ctx.fillStyle = 'rgba(10, 24, 14, 0.32)';
      ctx.beginPath();
      ctx.ellipse(ox, oy + 2, 5.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let b = 0; b < blades; b += 1) {
        const spread = (b - (blades - 1) * 0.5) * 3.1;
        const bh = 6 + ((i + b) % 4) * 1.8;
        ctx.strokeStyle = bright ? 'rgba(98, 158, 76, 0.72)' : 'rgba(56, 106, 54, 0.68)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ox + spread * 0.4, oy + 1);
        ctx.quadraticCurveTo(ox + spread * 0.9, oy - bh * 0.5, ox + spread * 1.35, oy - bh);
        ctx.stroke();
      }
    });
  }
  const specks = Math.round((w * h) / 9000);
  for (let i = 0; i < specks; i += 1) {
    const fx = rand() * w;
    const fy = rand() * h;
    const warm = rand() > 0.4;
    drawWrapped(w, h, fx, fy, 6, (ox, oy) => {
      ctx.fillStyle = warm ? 'rgba(242, 214, 118, 0.55)' : 'rgba(182, 224, 250, 0.48)';
      ctx.beginPath();
      ctx.arc(ox, oy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function paintCobblestone(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const cells = 8;
  const jitterX = new Float32Array(cells * cells);
  const jitterY = new Float32Array(cells * cells);
  const tone = new Float32Array(cells * cells);
  const rand = createMulberry32(seed ^ 0xc0bb1e);
  for (let i = 0; i < cells * cells; i += 1) {
    jitterX[i] = 0.2 + rand() * 0.6;
    jitterY[i] = 0.2 + rand() * 0.6;
    tone[i] = rand();
  }

  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const gy = v * cells;
    const cy0 = Math.floor(gy);
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const gx = u * cells + (cy0 & 1 ? 0.35 : 0);
      const cx0 = Math.floor(gx);
      let d1 = 99;
      let d2 = 99;
      let bestDx = 0;
      let bestDy = 0;
      let bestTone = 0.5;
      for (let oy = -1; oy <= 1; oy += 1) {
        const ny = wrapMod(cy0 + oy, cells);
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = wrapMod(cx0 + ox, cells);
          const id = ny * cells + nx;
          const px = cx0 + ox + (jitterX[id] ?? 0.5);
          const py = cy0 + oy + (jitterY[id] ?? 0.5);
          const dx = gx - px;
          const dy = (gy - py) * 1.08;
          const dist = Math.hypot(dx, dy);
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
            bestDx = dx;
            bestDy = dy;
            bestTone = tone[id] ?? 0.5;
          } else if (dist < d2) {
            d2 = dist;
          }
        }
      }
      const edge = d2 - d1;
      const grain = periodicFbm(u, v, 24, 3, seed + 303);
      const idx = (y * w + x) * 4;
      if (edge < 0.085) {
        const moss = periodicNoise(u, v, 6, seed + 77);
        const mortar = mix3(16, 20, 27, 28, 44, 32, Math.max(0, (moss - 0.52) * 1.9));
        const ao = 0.65 + (edge / 0.085) * 0.35;
        d[idx] = clampByte(mortar[0] * ao);
        d[idx + 1] = clampByte(mortar[1] * ao);
        d[idx + 2] = clampByte(mortar[2] * ao);
      } else {
        const bevel = Math.min(1, (edge - 0.085) / 0.16);
        const light = 1 + (-bestDx * 0.55 - bestDy * 0.65) * 0.42;
        const base = mix3(44, 51, 66, 68, 76, 94, bestTone);
        const k = (0.72 + bevel * 0.28) * light * (0.88 + grain * 0.24);
        d[idx] = clampByte(base[0] * k);
        d[idx + 1] = clampByte(base[1] * k);
        d[idx + 2] = clampByte(base[2] * k);
      }
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintDarkMetalDeck(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
      const col = Math.floor((u * tiles + (row & 1 ? 0.5 : 0))) % tiles;
      const plateTint = hashGrid(col, row, tiles, seed + 19);

      const patina = periodicFbm(u, v, 6, 3, seed + 101);
      const brush = periodicNoise(u * 0.25, v, 64, seed + 509);
      const micro = (hashGrid(x, y, w, seed + 881) - 0.5) * 7;

      const base = mix3(17, 23, 35, 29, 39, 57, plateTint * 0.55 + patina * 0.45);
      let shade = 0.92 + (brush - 0.5) * 0.14;
      const seamPx = tiles / w;
      if (su < seamPx * 2.2 || sv < seamPx * 2.2) {
        shade *= 0.48;
      } else if (su < seamPx * 4.5 || sv < seamPx * 4.5) {
        shade *= 1.24;
      } else if (su > 1 - seamPx * 2.5 || sv > 1 - seamPx * 2.5) {
        shade *= 0.72;
      }

      const idx = (y * w + x) * 4;
      d[idx] = clampByte(base[0] * shade + micro);
      d[idx + 1] = clampByte(base[1] * shade + micro);
      d[idx + 2] = clampByte(base[2] * shade + micro * 1.15);
      d[idx + 3] = 255;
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

function paintDesertSand(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const warp = periodicFbm(u, v, 4, 3, seed + 61);
      const phase = (u * 2 + v * 6) * Math.PI * 2 + (warp - 0.5) * 4.2;
      const ripple = 0.5 + 0.5 * Math.sin(phase);
      const sparkle = (hashGrid(x, y, w, seed + 733) - 0.5) * 16;
      const shadow = mix3(106, 67, 36, 158, 108, 58, warp);
      const lit = mix3(shadow[0], shadow[1], shadow[2], 204, 152, 88, Math.pow(ripple, 1.35));
      const idx = (y * w + x) * 4;
      d[idx] = clampByte(lit[0] + sparkle);
      d[idx + 1] = clampByte(lit[1] + sparkle * 0.85);
      d[idx + 2] = clampByte(lit[2] + sparkle * 0.6);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const rand = createMulberry32(seed ^ 0x5a4d);
  const pebbles = Math.round((w * h) / 7000);
  for (let i = 0; i < pebbles; i += 1) {
    const px = rand() * w;
    const py = rand() * h;
    const rx = 1.6 + rand() * 2.4;
    const ry = 1.1 + rand() * 1.6;
    drawWrapped(w, h, px, py, 8, (ox, oy) => {
      ctx.fillStyle = 'rgba(64, 38, 18, 0.38)';
      ctx.beginPath();
      ctx.ellipse(ox + 1.1, oy + 1.2, rx, ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(136, 94, 54, 0.82)';
      ctx.beginPath();
      ctx.ellipse(ox, oy, rx, ry, 0.3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function paintDeepSpaceNebula(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const wx = periodicFbm(u, v, 3, 3, seed + 17) - 0.5;
      const wy = periodicFbm(u + 0.4, v + 0.2, 3, 3, seed + 89) - 0.5;
      const cloudA = periodicFbm((u + wx * 0.22 + 1) % 1, (v + wy * 0.22 + 1) % 1, 4, 4, seed + 211);
      const cloudB = periodicFbm((u - wy * 0.18 + 1) % 1, (v + wx * 0.18 + 1) % 1, 6, 4, seed + 379);
      const dust = periodicFbm(u, v, 8, 3, seed + 547);

      let r = 6 + Math.max(0, cloudA - 0.36) * 62 + Math.max(0, cloudB - 0.48) * 24;
      let g = 9 + Math.max(0, cloudB - 0.38) * 58 + Math.max(0, cloudA - 0.45) * 18;
      let b = 22 + Math.max(0, cloudA - 0.32) * 86 + Math.max(0, cloudB - 0.36) * 76;
      const lane = 0.62 + 0.38 * Math.min(1, dust * 1.45);
      r *= lane;
      g *= lane;
      b *= lane;

      const idx = (y * w + x) * 4;
      d[idx] = clampByte(r);
      d[idx + 1] = clampByte(g);
      d[idx + 2] = clampByte(b);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const rand = createMulberry32(seed ^ 0x57a2);
  const stars = Math.round((w * h) / 1400);
  for (let i = 0; i < stars; i += 1) {
    const sx = rand() * w;
    const sy = rand() * h;
    const tier = rand();
    const rad = tier > 0.96 ? 1.8 : tier > 0.75 ? 1.15 : 0.75;
    const huePick = rand();
    const color =
      huePick < 0.55
        ? 'rgba(226, 238, 255, 0.88)'
        : huePick < 0.82
          ? 'rgba(148, 224, 255, 0.82)'
          : 'rgba(255, 220, 168, 0.84)';
    drawWrapped(w, h, sx, sy, 8, (ox, oy) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ox, oy, rad, 0, Math.PI * 2);
      ctx.fill();
      if (tier > 0.975) {
        ctx.strokeStyle = 'rgba(210, 236, 255, 0.42)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(ox - 4.5, oy);
        ctx.lineTo(ox + 4.5, oy);
        ctx.moveTo(ox, oy - 4.5);
        ctx.lineTo(ox, oy + 4.5);
        ctx.stroke();
      }
    });
  }
}

function paintWoodPlanks(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const rows = 8;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * rows);
    const rv = (v * rows) - row;
    const seamY = rv < 0.035 || rv > 0.965 ? 0.38 : 1.0;
    const offset = (row % 2) * 0.5;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const col = (u * 2 + offset) % 1;
      const seamX = col < 0.012 || col > 0.988 ? 0.45 : 1.0;
      const grain = Math.sin((v * 90 + periodicFbm(u * 0.5, v * 2.0, 4, 3, seed + row * 19) * 9.0)) * 0.5 + 0.5;
      const tone = periodicFbm(u, v, 3, 2, seed + row * 41);
      const [r, g, b] = mix3(92, 58, 34, 154, 106, 66, grain * 0.55 + tone * 0.45);
      const k = seamY * seamX;
      const i = (y * w + x) * 4;
      d[i] = clampByte(r * k);
      d[i + 1] = clampByte(g * k);
      d[i + 2] = clampByte(b * k);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintWaterRipples(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const w1 = periodicFbm(u, v, 6, 4, seed);
      const w2 = periodicFbm(u + 0.37, v + 0.23, 12, 3, seed + 173);
      const caustic = Math.pow(Math.max(0, 1 - Math.abs(w1 - w2) * 6.5), 2.2);
      const [r, g, b] = mix3(20, 68, 102, 54, 146, 178, w1 * 0.65 + w2 * 0.35);
      const i = (y * w + x) * 4;
      d[i] = clampByte(r + caustic * 78);
      d[i + 1] = clampByte(g + caustic * 96);
      d[i + 2] = clampByte(b + caustic * 92);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintSnowIce(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const drift = periodicFbm(u, v, 4, 4, seed);
      const sparkle = hashGrid(x, y, w, seed + 811) > 0.992 ? 26 : 0;
      const [r, g, b] = mix3(174, 198, 224, 232, 241, 248, drift);
      const i = (y * w + x) * 4;
      d[i] = clampByte(r + sparkle);
      d[i + 1] = clampByte(g + sparkle);
      d[i + 2] = clampByte(b + sparkle);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintPaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const macro = periodicFbm(u, v, 5, 3, seed);
      const fiber = periodicFbm(u * 2.0, v, 24, 2, seed + 257);
      const [r, g, b] = mix3(212, 198, 174, 242, 234, 218, macro * 0.65 + fiber * 0.35);
      const i = (y * w + x) * 4;
      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintHalftonePaper(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
      const i = (y * w + x) * 4;
      d[i] = clampByte(r + grain);
      d[i + 1] = clampByte(g + grain);
      d[i + 2] = clampByte(b + grain * 0.8);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintBlueprintGrid(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
      const majorLine = mx < major / w * 1.4 || my < major / h * 1.4 ? 0.52 : 0;
      const minorLine = nx < minor / w * 0.9 || ny < minor / h * 0.9 ? 0.2 : 0;
      const cross = (mx < 0.045 && my < major / h * 1.5) || (my < 0.045 && mx < major / w * 1.5) ? 0.35 : 0;
      const lineMix = Math.min(0.85, Math.max(majorLine, minorLine) + cross);
      const [br, bg, bb] = mix3(11, 40, 82, 20, 68, 128, wash);
      const [r, g, b] = mix3(br, bg, bb, 224, 240, 255, lineMix);
      const i = (y * w + x) * 4;
      d[i] = clampByte(r + tooth);
      d[i + 1] = clampByte(g + tooth);
      d[i + 2] = clampByte(b + tooth);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintMosaicTile(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
    const rv = (v * rows) - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const ux = u * cols + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), cols);
      const ru = ux - Math.floor(ux);
      const edge = Math.min(ru, 1 - ru, rv, 1 - rv);
      const i = (y * w + x) * 4;
      if (edge < 0.075) {
        const grout = 0.72 + (edge / 0.075) * 0.28;
        d[i] = clampByte(54 * grout);
        d[i + 1] = clampByte(48 * grout);
        d[i + 2] = clampByte(42 * grout);
      } else {
        const pick = Math.floor(hashGrid(col, row, cols, seed + 83) * palette.length);
        const swatch = palette[pick] ?? palette[0]!;
        const glaze = periodicFbm(u, v, 16, 2, seed + 229);
        const bevel = Math.min(1, (edge - 0.075) / 0.14);
        const sheen = (1 - ru) * 0.16 + (1 - rv) * 0.18;
        const k = (0.76 + bevel * 0.24) * (0.86 + glaze * 0.2 + sheen);
        d[i] = clampByte(swatch[0] * k);
        d[i + 1] = clampByte(swatch[1] * k);
        d[i + 2] = clampByte(swatch[2] * k);
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintWovenFabric(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const threads = 32;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const ty = Math.floor(v * threads);
    const fy = (v * threads) - ty;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const tx = Math.floor(u * threads);
      const fx = (u * threads) - tx;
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
      const i = (y * w + x) * 4;
      d[i] = clampByte(br * shade + fuzz);
      d[i + 1] = clampByte(bg * shade + fuzz);
      d[i + 2] = clampByte(bb * shade + fuzz * 0.9);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintBrassRivets(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
      const sv = (v * tiles) - row;
      const tint = hashGrid(col, row, tiles, seed + 29);
      const patina = periodicFbm(u, v, 6, 3, seed + 193);
      const brush = periodicNoise(u * 0.25, v, 48, seed + 467);
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const [br, bg, bb] = mix3(114, 78, 36, 198, 148, 66, tint * 0.45 + patina * 0.55);
      let [r, g, b] = [br, bg, bb];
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
      const i = (y * w + x) * 4;
      d[i] = clampByte(r * shade);
      d[i + 1] = clampByte(g * shade);
      d[i + 2] = clampByte(b * shade);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function paintDitherMatrix(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

const TERRAIN_PAINTERS: Readonly<Record<TerrainKind2D, (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) => void>> = {
  'meadow-grass': paintMeadowGrass,
  cobblestone: paintCobblestone,
  'dark-metal-deck': paintDarkMetalDeck,
  'desert-sand': paintDesertSand,
  'deep-space-nebula': paintDeepSpaceNebula,
  'wood-planks': paintWoodPlanks,
  'water-ripples': paintWaterRipples,
  'snow-ice': paintSnowIce,
  'paper-grain': paintPaperGrain,
  'halftone-paper': paintHalftonePaper,
  'blueprint-grid': paintBlueprintGrid,
  'mosaic-tile': paintMosaicTile,
  'woven-fabric': paintWovenFabric,
  'brass-rivets': paintBrassRivets,
  'dither-matrix': paintDitherMatrix,
};

/** Paints a seamlessly tiling 2D procedural terrain onto a 2D canvas context. */
export function paintTerrain2D(
  ctx: CanvasRenderingContext2D,
  kind: TerrainKind2D,
  width: number,
  height: number,
  seed = 1337,
): void {
  const painter = TERRAIN_PAINTERS[kind] ?? paintDeepSpaceNebula;
  painter(ctx, width, height, seed);
}

/**
 * Synthesizes a multi-layer, seamlessly tiling 2D terrain texture with deterministic
 * multi-octave periodic noise, ambient occlusion, bevel seams/foliage tufts, and micro-grain.
 */
export function bakeTerrainTexture2D(
  gl: WebGL2RenderingContext,
  kind: TerrainKind2D,
  width = 512,
  height = 512,
  seed = 1337,
): Texture2DHandle {
  return bakeProceduralAtlas2D(
    gl,
    `terrain:${kind}:${seed}`,
    width,
    height,
    (ctx, w, h) => paintTerrain2D(ctx, kind, w, h, seed),
    { repeat: true },
  );
}
