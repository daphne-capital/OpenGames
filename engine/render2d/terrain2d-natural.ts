import { clampByte } from '../core/math.ts';
import { createMulberry32, wrapMod } from '../core/noise.ts';
import {
  drawWrapped,
  hashGrid,
  mix3,
  periodicFbm,
  periodicNoise,
  type TerrainPainter2D,
} from './terrain2d-utils.ts';

export type NaturalTerrainKind2D =
  | 'meadow-grass'
  | 'cobblestone'
  | 'desert-sand'
  | 'deep-space-nebula'
  | 'wood-planks'
  | 'water-ripples'
  | 'snow-ice'
  | 'sand-zen-rake'
  | 'jade-carving'
  | 'runestone-slate'
  | 'bamboo-tatami'
  | 'lava-basalt'
  | 'coral-reef';

export function paintMeadowGrass(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintCobblestone(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintDesertSand(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintDeepSpaceNebula(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintWoodPlanks(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const rows = 8;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * rows);
    const rv = v * rows - row;
    const seamY = rv < 0.035 || rv > 0.965 ? 0.38 : 1.0;
    const offset = (row % 2) * 0.5;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const col = (u * 2 + offset) % 1;
      const seamX = col < 0.012 || col > 0.988 ? 0.45 : 1.0;
      const grain = Math.sin(v * 90 + periodicFbm(u * 0.5, v * 2.0, 4, 3, seed + row * 19) * 9.0) * 0.5 + 0.5;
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

export function paintWaterRipples(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintSnowIce(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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

export function paintSandZenRake(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const sway = Math.sin(u * Math.PI * 4) * 0.32 + (periodicFbm(u, v, 3, 2, seed + 29) - 0.5) * 0.42;
      const phase = (v * 14 + sway) * Math.PI * 2;
      const ridge = 0.5 + 0.5 * Math.sin(phase);
      const slope = Math.cos(phase);
      const grit = periodicFbm(u, v, 24, 3, seed + 223);
      const speckHash = hashGrid(x, y, w, seed + 617);
      const speck = speckHash > 0.968 ? -32 : speckHash < 0.03 ? 12 : (speckHash - 0.5) * 10;
      const [r, g, b] = mix3(196, 190, 176, 244, 240, 230, ridge * 0.74 + grit * 0.26);
      const shade = 0.91 + slope * 0.09;
      const i = (y * w + x) * 4;
      d[i] = clampByte(r * shade + speck);
      d[i + 1] = clampByte(g * shade + speck);
      d[i + 2] = clampByte(b * shade + speck * 0.92);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintJadeCarving(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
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
      const wx = periodicFbm(u, v, 4, 3, seed + 37) - 0.5;
      const wy = periodicFbm(u + 0.29, v + 0.17, 4, 3, seed + 131) - 0.5;
      const cloud = periodicFbm((u + wx * 0.2 + 1) % 1, (v + wy * 0.2 + 1) % 1, 6, 4, seed + 257);
      const vein = Math.pow(1 - Math.abs(Math.sin((u * 3 + v * 2 + cloud * 2.2) * Math.PI)), 6);
      const tileTone = hashGrid(col, row, tiles, seed + 19);
      const dx = Math.abs(su - 0.5);
      const dy = Math.abs(sv - 0.5);
      const fretOuter = edge > 0.09 && edge < 0.145;
      const fretStep = (edge > 0.18 && edge < 0.22 && (dx < 0.28 || dy < 0.28)) || (dx + dy > 0.22 && dx + dy < 0.28);
      const boss = Math.max(dx, dy) < 0.14;
      const carved = fretOuter || fretStep ? 1 : 0;
      const i = (y * w + x) * 4;
      if (edge < 0.036) {
        const g = 0.58 + (edge / 0.036) * 0.42;
        d[i] = clampByte(16 * g);
        d[i + 1] = clampByte(44 * g);
        d[i + 2] = clampByte(38 * g);
      } else {
        const [jr, jg, jb] = mix3(24, 92, 68, 72, 168, 126, cloud * 0.72 + tileTone * 0.28);
        const [vr, vg, vb] = mix3(jr, jg, jb, 168, 228, 194, Math.min(0.85, vein * 0.75 + (boss ? 0.18 : 0)));
        const [r, g, b] = carved ? mix3(vr, vg, vb, 18, 62, 52, 0.54) : [vr, vg, vb];
        const bevel = edge < 0.078 ? (su < 0.08 || sv < 0.08 ? 1.18 : 0.76) : 1.0;
        const sheen = (0.9 + (1 - su) * 0.08 + (1 - sv) * 0.09) * bevel;
        d[i] = clampByte(r * sheen);
        d[i + 1] = clampByte(g * sheen);
        d[i + 2] = clampByte(b * sheen);
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintRunestoneSlate(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const rows = 4;
  const cols = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * rows);
    const sv = v * rows - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const ux = u * cols + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), cols);
      const su = ux - Math.floor(ux);
      const edge = Math.min(su, 1 - su, sv, 1 - sv);
      const slabTone = hashGrid(col, row, cols, seed + 43);
      const glyphKind = Math.floor(hashGrid(col, row, cols, seed + 211) * 4);
      const slate = periodicFbm(u, v, 6, 4, seed + 79);
      const cleave = periodicNoise(u * 0.5, v * 4, 32, seed + 307);
      const grit = (hashGrid(x, y, w, seed + 887) - 0.5) * 11;
      const inBox = su > 0.24 && su < 0.76 && sv > 0.2 && sv < 0.8;
      const cx = su - 0.5;
      const cy = sv - 0.5;
      let rune = false;
      if (inBox) {
        const stave = Math.abs(cx) < 0.028;
        const branchA = glyphKind === 0 && Math.abs(Math.abs(cx) - (0.22 - cy)) < 0.026 && cy < 0.18;
        const branchB = glyphKind === 1 && ((cx > 0 && Math.abs(cx - (cy + 0.14)) < 0.026) || (cx > 0 && Math.abs(cx - (cy - 0.08)) < 0.026));
        const branchC = glyphKind === 2 && Math.abs(Math.abs(cx) + Math.abs(cy) - 0.19) < 0.028;
        const branchD = glyphKind === 3 && (Math.abs(cx - cy * 0.85) < 0.026 || Math.abs(cx + cy * 0.85) < 0.026);
        rune = stave || branchA || branchB || branchC || branchD;
      }
      const i = (y * w + x) * 4;
      if (edge < 0.032) {
        const ao = 0.55 + (edge / 0.032) * 0.45;
        d[i] = clampByte(24 * ao);
        d[i + 1] = clampByte(30 * ao);
        d[i + 2] = clampByte(38 * ao);
      } else {
        const [sr, sg, sb] = mix3(54, 62, 74, 96, 108, 122, slate * 0.62 + slabTone * 0.38);
        const shade = (0.86 + (cleave - 0.5) * 0.2) * (edge < 0.064 ? (su < 0.07 || sv < 0.07 ? 1.14 : 0.76) : 1);
        const [r, g, b] = rune ? mix3(sr * shade, sg * shade, sb * shade, 154, 198, 224, 0.58) : [sr * shade, sg * shade, sb * shade];
        d[i] = clampByte(r + grit);
        d[i + 1] = clampByte(g + grit);
        d[i + 2] = clampByte(b + grit * 1.1);
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintBambooTatami(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const cols = 2;
  const rows = 4;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    const row = Math.floor(v * rows);
    const sv = v * rows - row;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const ux = u * cols + (row & 1 ? 0.5 : 0);
      const col = wrapMod(Math.floor(ux), cols);
      const su = ux - Math.floor(ux);
      const matTone = hashGrid(col, row, cols, seed + 31);
      const straw = periodicFbm(u, v, 6, 3, seed + 109);
      const grain = (hashGrid(x, y, w, seed + 757) - 0.5) * 9;
      const isHeri = su < 0.068 || su > 0.932;
      const isSeam = sv < 0.022 || sv > 0.978 || su < 0.012 || su > 0.988;
      const idx = (y * w + x) * 4;
      if (isSeam) {
        d[idx] = 16; d[idx + 1] = 20; d[idx + 2] = 24;
      } else if (isHeri) {
        const brocade = 0.5 + 0.5 * Math.sin((u + v) * 96 * Math.PI) * Math.sin((u - v) * 96 * Math.PI);
        const [r, g, b] = mix3(24, 34, 46, 52, 68, 86, brocade * 0.65 + straw * 0.35);
        d[idx] = clampByte(r + grain * 0.4); d[idx + 1] = clampByte(g + grain * 0.4); d[idx + 2] = clampByte(b + grain * 0.5);
      } else {
        const rib = 0.5 + 0.5 * Math.sin((v * 144 + (straw - 0.5) * 0.9) * Math.PI * 2);
        const cross = 0.5 + 0.5 * Math.sin(u * 48 * Math.PI * 2);
        const [r, g, b] = mix3(166, 162, 108, 214, 206, 148, rib * 0.58 + straw * 0.28 + matTone * 0.14);
        const shade = (0.9 + cross * 0.07) * (su < 0.095 || su > 0.905 ? 0.88 : 1.0);
        d[idx] = clampByte(r * shade + grain); d[idx + 1] = clampByte(g * shade + grain); d[idx + 2] = clampByte(b * shade + grain * 0.8);
      }
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintLavaBasalt(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const cells = 6;
  const jx = new Float32Array(cells * cells);
  const jy = new Float32Array(cells * cells);
  const tone = new Float32Array(cells * cells);
  const rand = createMulberry32(seed ^ 0x1a7a);
  for (let i = 0; i < cells * cells; i += 1) {
    jx[i] = 0.18 + rand() * 0.64; jy[i] = 0.18 + rand() * 0.64; tone[i] = rand();
  }
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const wx = (periodicFbm(u, v, 5, 3, seed + 47) - 0.5) * 0.26;
      const wy = (periodicFbm(u + 0.37, v + 0.19, 5, 3, seed + 139) - 0.5) * 0.26;
      const gx = (u + wx + 1) * cells;
      const gy = (v + wy + 1) * cells;
      const cx0 = Math.floor(gx);
      const cy0 = Math.floor(gy);
      let d1 = 99; let d2 = 99; let bestTone = 0.5;
      for (let oy = -1; oy <= 1; oy += 1) {
        const ny = wrapMod(cy0 + oy, cells);
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = wrapMod(cx0 + ox, cells);
          const id = ny * cells + nx;
          const dist = Math.hypot(gx - (cx0 + ox + (jx[id] ?? 0.5)), gy - (cy0 + oy + (jy[id] ?? 0.5)));
          if (dist < d1) { d2 = d1; d1 = dist; bestTone = tone[id] ?? 0.5; }
          else if (dist < d2) d2 = dist;
        }
      }
      const edge = d2 - d1;
      const crag = periodicFbm(u, v, 14, 3, seed + 313);
      const idx = (y * w + x) * 4;
      if (edge < 0.105) {
        const heat = Math.max(0, 1 - edge / 0.105);
        const core = Math.pow(heat, 1.6) * (0.72 + crag * 0.42);
        const [r, g, b] = core > 0.55
          ? mix3(246, 108, 22, 255, 228, 124, (core - 0.55) / 0.45)
          : mix3(112, 22, 14, 246, 108, 22, core / 0.55);
        d[idx] = clampByte(r); d[idx + 1] = clampByte(g); d[idx + 2] = clampByte(b);
      } else {
        const glow = Math.exp(-(edge - 0.105) * 14) * 0.65;
        const [br, bg, bb] = mix3(20, 18, 24, 54, 50, 62, bestTone * 0.45 + crag * 0.55);
        const bevel = edge < 0.17 ? 1.18 : 1.0;
        d[idx] = clampByte(br * bevel + glow * 142);
        d[idx + 1] = clampByte(bg * bevel + glow * 44);
        d[idx + 2] = clampByte(bb * bevel + glow * 12);
      }
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function paintCoralReef(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y += 1) {
    const v = y / h;
    for (let x = 0; x < w; x += 1) {
      const u = x / w;
      const sand = periodicFbm(u, v, 5, 4, seed + 23);
      const c1 = periodicFbm(u, v, 8, 3, seed + 157);
      const c2 = periodicFbm(u + 0.31, v + 0.27, 12, 3, seed + 283);
      const caustic = Math.pow(Math.max(0, 1 - Math.abs(c1 - c2) * 6.2), 2.1);
      const ripple = 0.5 + 0.5 * Math.sin((u * 3 + v * 7 + (sand - 0.5) * 1.8) * Math.PI * 2);
      const grit = (hashGrid(x, y, w, seed + 691) - 0.5) * 12;
      const [sr, sg, sb] = mix3(156, 154, 122, 224, 208, 166, sand * 0.58 + ripple * 0.42);
      const idx = (y * w + x) * 4;
      d[idx] = clampByte(sr + caustic * 54 + grit);
      d[idx + 1] = clampByte(sg + caustic * 92 + grit);
      d[idx + 2] = clampByte(sb + caustic * 96 + grit * 0.7);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const rand = createMulberry32(seed ^ 0xc02a1);
  const hues: readonly [string, string][] = [
    ['rgba(236, 94, 98, 0.86)', 'rgba(255, 186, 164, 0.72)'],
    ['rgba(244, 148, 68, 0.84)', 'rgba(255, 224, 146, 0.72)'],
    ['rgba(168, 92, 198, 0.82)', 'rgba(232, 182, 248, 0.68)'],
    ['rgba(46, 174, 158, 0.82)', 'rgba(154, 242, 226, 0.68)'],
  ];
  const clusters = Math.max(8, Math.round((w * h) / 2600));
  for (let i = 0; i < clusters; i += 1) {
    const cx = rand() * w;
    const cy = rand() * h;
    const lobes = 4 + Math.floor(rand() * 4);
    const pair = hues[Math.floor(rand() * hues.length)] ?? hues[0]!;
    const baseR = 3.2 + rand() * 3.8;
    drawWrapped(w, h, cx, cy, 18, (ox, oy) => {
      ctx.fillStyle = 'rgba(24, 62, 74, 0.28)';
      ctx.beginPath();
      ctx.ellipse(ox + 1.5, oy + 2.2, baseR * 1.55, baseR * 1.1, 0.2, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < lobes; k += 1) {
        const ang = (k / lobes) * Math.PI * 2 + (i & 3) * 0.4;
        const px = ox + Math.cos(ang) * baseR * 0.85;
        const py = oy + Math.sin(ang) * baseR * 0.75;
        const r = baseR * (0.55 + ((k + i) % 3) * 0.14);
        ctx.fillStyle = pair[0];
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pair[1];
        ctx.beginPath();
        ctx.arc(px - r * 0.22, py - r * 0.22, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
}

export const NATURAL_TERRAIN_PAINTERS_2D: Readonly<Record<NaturalTerrainKind2D, TerrainPainter2D>> = {
  'meadow-grass': paintMeadowGrass,
  cobblestone: paintCobblestone,
  'desert-sand': paintDesertSand,
  'deep-space-nebula': paintDeepSpaceNebula,
  'wood-planks': paintWoodPlanks,
  'water-ripples': paintWaterRipples,
  'snow-ice': paintSnowIce,
  'sand-zen-rake': paintSandZenRake,
  'jade-carving': paintJadeCarving,
  'runestone-slate': paintRunestoneSlate,
  'bamboo-tatami': paintBambooTatami,
  'lava-basalt': paintLavaBasalt,
  'coral-reef': paintCoralReef,
};
