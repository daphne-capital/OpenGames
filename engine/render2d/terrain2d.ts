import { bakeProceduralAtlas2D, type Texture2DHandle } from './sprites2d.ts';

export type TerrainKind2D =
  | 'meadow-grass'
  | 'cobblestone'
  | 'dark-metal-deck'
  | 'desert-sand'
  | 'deep-space-nebula'
  | 'wood-planks'
  | 'water-ripples'
  | 'snow-ice'
  | 'paper-grain';

function makePrng(seed: number): () => number {
  let s = (seed >>> 0) || 0x9e3779b9;
  return (): number => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashGrid(ix: number, iy: number, period: number, seed: number): number {
  const px = ((ix % period) + period) % period;
  const py = ((iy % period) + period) % period;
  let h = (Math.imul(px, 374761393) + Math.imul(py, 668265263) + Math.imul(seed | 1, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function periodicNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = hashGrid(ix, iy, period, seed);
  const n10 = hashGrid(ix + 1, iy, period, seed);
  const n01 = hashGrid(ix, iy + 1, period, seed);
  const n11 = hashGrid(ix + 1, iy + 1, period, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function periodicFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let p = basePeriod;
  for (let o = 0; o < octaves; o += 1) {
    sum += periodicNoise(u, v, p, seed + o * 97) * amp;
    norm += amp;
    amp *= 0.5;
    p *= 2;
  }
  return sum / Math.max(1e-5, norm);
}

function clampByte(v: number): number {
  return v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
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

  const rand = makePrng(seed ^ 0x51a7);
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
  const rand = makePrng(seed ^ 0xc0bb1e);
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
        const ny = (((cy0 + oy) % cells) + cells) % cells;
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = (((cx0 + ox) % cells) + cells) % cells;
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

  const rand = makePrng(seed ^ 0x5a4d);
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

  const rand = makePrng(seed ^ 0x57a2);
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
    (ctx, w, h) => {
      if (kind === 'meadow-grass') paintMeadowGrass(ctx, w, h, seed);
      else if (kind === 'cobblestone') paintCobblestone(ctx, w, h, seed);
      else if (kind === 'dark-metal-deck') paintDarkMetalDeck(ctx, w, h, seed);
      else if (kind === 'desert-sand') paintDesertSand(ctx, w, h, seed);
      else if (kind === 'wood-planks') paintWoodPlanks(ctx, w, h, seed);
      else if (kind === 'water-ripples') paintWaterRipples(ctx, w, h, seed);
      else if (kind === 'snow-ice') paintSnowIce(ctx, w, h, seed);
      else if (kind === 'paper-grain') paintPaperGrain(ctx, w, h, seed);
      else paintDeepSpaceNebula(ctx, w, h, seed);
    },
    { repeat: true },
  );
}
