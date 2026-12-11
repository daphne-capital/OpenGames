import type { ArtPbrGroundKind } from '../core/art-recipes.ts';
import { clamp01, smoothstep } from '../core/math.ts';
import {
  fbmTileable2D,
  hash2D,
  valueNoiseTileable2D,
  worleyTileable2D,
  wrapMod,
} from '../core/noise.ts';

export interface PbrPixelSample {
  readonly h: number;
  readonly ao: number;
  readonly rough: number;
  readonly metal: number;
  readonly accentMix: number;
  readonly shade: number;
  readonly bumpStrength: number;
}

export const DEFAULT_PBR_COLORS: Readonly<Record<ArtPbrGroundKind, { readonly base: number; readonly accent: number }>> = {
  'panel-armor': { base: 0xd8e2ef, accent: 0x38bdf8 },
  'weathered-basalt': { base: 0x4b5563, accent: 0x94a3b8 },
  'verdant-terrain': { base: 0x2f6f4e, accent: 0x7c9a32 },
  'brushed-alloy': { base: 0x94a3b8, accent: 0xe2e8f0 },
  'energy-shield': { base: 0x38bdf8, accent: 0xe0f2fe },
  'wood-planks': { base: 0x8b5a36, accent: 0x56341d },
  'stone-masonry': { base: 0x5c6472, accent: 0x333944 },
  'snow-ice': { base: 0xdce8f4, accent: 0x9ec5e6 },
  'volcanic-rock': { base: 0x2a2428, accent: 0xea580c },
  'terracotta-clay': { base: 0xc27a56, accent: 0x8f4d32 },
  'ceramic-mosaic': { base: 0xb8764b, accent: 0x265c8f },
  'riveted-brass': { base: 0x8a6436, accent: 0xd9a441 },
  'woven-textile': { base: 0xc9b497, accent: 0x8f6e56 },
  'drafting-grid': { base: 0x134585, accent: 0xeaf4ff },
  'voxel-grid': { base: 0x738c64, accent: 0x4b5c6b },
  'concrete-slabs': { base: 0x8e9399, accent: 0x565b63 },
  'porcelain-tile': { base: 0xf0f4f8, accent: 0x244e9c },
  'fresco-plaster': { base: 0xe6d6bc, accent: 0xb06e44 },
  'circuit-trace': { base: 0x12362a, accent: 0xd8a838 },
  'sand-zen-rake': { base: 0xeae5d9, accent: 0xb8afa0 },
  'marble-vein': { base: 0xf0ede8, accent: 0x7e7a76 },
  'copper-plate': { base: 0xc4734a, accent: 0x4e2618 },
  'jade-carving': { base: 0x2d8a68, accent: 0xa4e2c2 },
  'greek-terracotta': { base: 0xc46038, accent: 0x1d181a },
  'runestone-slate': { base: 0x4b5563, accent: 0xa8c8dc },
  'bamboo-tatami': { base: 0xc8be84, accent: 0x24303e },
  'lava-basalt': { base: 0x242028, accent: 0xf97316 },
  'coral-reef': { base: 0xc6b692, accent: 0xec5f6c },
};

const MEANDER_PBR_8X8: readonly number[] = [
  0b11111110, 0b10000010, 0b10111010, 0b10101010,
  0b10100010, 0b10111110, 0b10000000, 0b11111111,
];

/** Evaluates a pure, deterministic per-pixel PBR height/ORM/albedo sample at tileable UV `(u, v)`. */
export function evaluatePbrSample(kind: ArtPbrGroundKind, u: number, v: number, seed: number): PbrPixelSample {
  if (kind === 'panel-armor') {
    const gx = (u * 4) % 1;
    const gy = (v * 4) % 1;
    const pidX = Math.floor(u * 4);
    const pidY = Math.floor(v * 4);
    const panelTone = (hash2D(pidX, pidY, seed) - 0.5) * 0.14;
    const bevel = smoothstep(0.015, 0.075, Math.min(gx, 1 - gx, gy, 1 - gy));
    const subSeam = smoothstep(0.008, 0.032, Math.abs(((u * 8 + (pidY & 1) * 0.5) % 1) - 0.5));
    const rivet =
      1 -
      (1 - smoothstep(0.014, 0.032, Math.hypot(Math.min(gx, 1 - gx) - 0.12, Math.min(gy, 1 - gy) - 0.12))) * 0.45;
    const grain = valueNoiseTileable2D(u * 32, v * 8, 32, seed + 17) * 0.07;
    const wear = fbmTileable2D(u * 8, v * 8, 8, seed + 41, 3) * 0.09;
    return {
      h: bevel * (0.72 + 0.16 * subSeam) * rivet + grain + wear,
      ao: 0.52 + 0.48 * bevel * Math.min(1, subSeam + 0.35),
      rough: clamp01(0.24 + (1 - bevel) * 0.32 + wear * 1.1),
      metal: clamp01(0.84 - (1 - bevel) * 0.25),
      shade: (0.86 + panelTone + grain * 0.5) * (0.68 + 0.32 * bevel),
      accentMix: pidY === 1 && bevel > 0.7 ? 0.28 : (1 - subSeam) * 0.18,
      bumpStrength: 3.6,
    };
  }
  if (kind === 'weathered-basalt') {
    const w1 = worleyTileable2D(u * 6, v * 6, 6, seed);
    const w2 = worleyTileable2D(u * 14, v * 14, 14, seed + 313);
    const ridge = clamp01((w1.f2 - w1.f1) * 1.65);
    const microCrack = clamp01((w2.f2 - w2.f1) * 1.9);
    const detail = fbmTileable2D(u * 8, v * 8, 8, seed + 97, 4);
    const h = ridge * 0.52 + microCrack * 0.2 + detail * 0.36;
    return {
      h,
      ao: clamp01(0.42 + ridge * 0.42 + microCrack * 0.18),
      rough: clamp01(0.92 - ridge * 0.2 + (detail - 0.5) * 0.14),
      metal: clamp01(0.08 + (w1.cellId > 0.82 ? 0.22 : 0.04)),
      shade: 0.62 + h * 0.55,
      accentMix: smoothstep(0.58, 0.92, h) * 0.38,
      bumpStrength: 4.5,
    };
  }
  if (kind === 'verdant-terrain') {
    const macro = fbmTileable2D(u * 5, v * 5, 5, seed + 53, 4);
    const turf = fbmTileable2D(u * 20, v * 20, 20, seed + 191, 3);
    const pebbles = worleyTileable2D(u * 16, v * 16, 16, seed + 607);
    const stoneMask = 1 - smoothstep(0.11, 0.22, pebbles.f1);
    return {
      h: macro * 0.55 + turf * 0.32 + stoneMask * 0.22,
      ao: clamp01(0.58 + macro * 0.3 + turf * 0.16),
      rough: clamp01(0.88 - stoneMask * 0.18 + (turf - 0.5) * 0.12),
      metal: 0.04,
      shade: 0.72 + macro * 0.38 + (turf - 0.5) * 0.22,
      accentMix: clamp01(smoothstep(0.46, 0.78, macro) * 0.55 + stoneMask * 0.25),
      bumpStrength: 3.1,
    };
  }
  if (kind === 'brushed-alloy') {
    const streak =
      valueNoiseTileable2D(((u * 0.125) % 1) * 64, v * 64, 64, seed + 71) * 0.55 +
      valueNoiseTileable2D(u * 64, v * 64, 64, seed + 11) * 0.25 +
      valueNoiseTileable2D(u * 24, v * 96, 96, seed + 29) * 0.2;
    const rib = smoothstep(0.02, 0.06, Math.abs(((v * 3) % 1) - 0.5));
    return {
      h: rib * (0.65 + streak * 0.35),
      ao: 0.72 + 0.28 * rib,
      rough: clamp01(0.17 + streak * 0.19 + (1 - rib) * 0.18),
      metal: clamp01(0.92 - (1 - rib) * 0.12),
      shade: 0.88 + (streak - 0.5) * 0.22,
      accentMix: clamp01((streak - 0.45) * 0.65),
      bumpStrength: 2.4,
    };
  }
  if (kind === 'wood-planks') {
    const row = Math.floor(v * 6);
    const rv = v * 6 - row;
    const seamY = smoothstep(0.0, 0.04, rv) * smoothstep(0.0, 0.04, 1 - rv);
    const grain = Math.sin(v * 72 + fbmTileable2D(u * 4, v * 8, 4, seed + row * 23, 3) * 8) * 0.5 + 0.5;
    const h = seamY * (0.55 + grain * 0.35);
    return {
      h,
      ao: 0.45 + 0.55 * seamY,
      rough: clamp01(0.62 + (1 - grain) * 0.22),
      metal: 0.02,
      shade: 0.72 + h * 0.36,
      accentMix: clamp01((1 - grain) * 0.55 + (1 - seamY) * 0.4),
      bumpStrength: 2.6,
    };
  }
  if (kind === 'stone-masonry') {
    const row = Math.floor(v * 6);
    const rv = v * 6 - row;
    const cu = (u * 4 + (row % 2) * 0.5) % 1;
    const mortar =
      smoothstep(0.0, 0.055, rv) *
      smoothstep(0.0, 0.055, 1 - rv) *
      smoothstep(0.0, 0.045, cu) *
      smoothstep(0.0, 0.045, 1 - cu);
    const rock = fbmTileable2D(u * 8, v * 8, 8, seed + row * 17, 4);
    const h = mortar * (0.48 + rock * 0.46);
    return {
      h,
      ao: 0.38 + 0.62 * mortar,
      rough: clamp01(0.74 + (1 - rock) * 0.18),
      metal: 0.04,
      shade: 0.68 + h * 0.42,
      accentMix: clamp01((1 - mortar) * 0.75 + (1 - rock) * 0.2),
      bumpStrength: 3.8,
    };
  }
  if (kind === 'snow-ice') {
    const drift = fbmTileable2D(u * 5, v * 5, 5, seed, 4);
    const glaze = fbmTileable2D((u + 0.21) * 14, (v + 0.13) * 14, 14, seed + 59, 2);
    const h = drift * 0.7 + glaze * 0.3;
    return {
      h,
      ao: 0.84 + 0.16 * drift,
      rough: clamp01(0.24 + (1 - glaze) * 0.34),
      metal: 0.04,
      shade: 0.86 + h * 0.2,
      accentMix: clamp01((1 - drift) * 0.45),
      bumpStrength: 1.6,
    };
  }
  if (kind === 'volcanic-rock') {
    const crag = fbmTileable2D(u * 6, v * 6, 6, seed, 4);
    const crack = Math.abs(fbmTileable2D((u + 0.17) * 8, (v + 0.41) * 8, 8, seed + 131, 3) - 0.5);
    const magma = smoothstep(0.06, 0.015, crack);
    const h = crag * (1 - magma * 0.65);
    return {
      h,
      ao: 0.42 + 0.58 * crag,
      rough: clamp01(0.84 - magma * 0.45),
      metal: 0.06,
      shade: 0.55 + h * 0.42 + magma * 0.55,
      accentMix: clamp01(magma * 0.92),
      bumpStrength: 4.2,
    };
  }
  if (kind === 'terracotta-clay') {
    const mold = fbmTileable2D(u * 5, v * 5, 5, seed + 43, 4);
    const pores = worleyTileable2D(u * 18, v * 18, 18, seed + 251);
    const pit = smoothstep(0.08, 0.22, pores.f1);
    const grain = valueNoiseTileable2D(u * 32, v * 32, 32, seed + 509);
    const h = mold * 0.58 + pit * 0.24 + grain * 0.18;
    return {
      h,
      ao: clamp01(0.56 + pit * 0.26 + mold * 0.18),
      rough: clamp01(0.82 + (1 - pit) * 0.12 + (grain - 0.5) * 0.08),
      metal: 0.02,
      shade: 0.78 + h * 0.34,
      accentMix: clamp01((1 - mold) * 0.45 + (1 - pit) * 0.35),
      bumpStrength: 2.9,
    };
  }
  if (kind === 'ceramic-mosaic') {
    const tiles = 8;
    const row = Math.floor(v * tiles);
    const rv = v * tiles - row;
    const ux = u * tiles + (row & 1 ? 0.5 : 0);
    const col = wrapMod(Math.floor(ux), tiles);
    const ru = ux - Math.floor(ux);
    const grout = smoothstep(0.025, 0.095, Math.min(ru, 1 - ru, rv, 1 - rv));
    const tileId = hash2D(col, row, seed + 89);
    const glaze = fbmTileable2D(u * 16, v * 16, 16, seed + 307, 3);
    return {
      h: grout * (0.64 + tileId * 0.16 + glaze * 0.2),
      ao: 0.36 + 0.64 * grout,
      rough: clamp01(0.88 - grout * 0.64 + (glaze - 0.5) * 0.12),
      metal: 0.06,
      shade: 0.66 + grout * 0.36 + (tileId - 0.5) * 0.18,
      accentMix: clamp01(grout > 0.5 ? tileId : 0.15),
      bumpStrength: 3.5,
    };
  }
  if (kind === 'riveted-brass') {
    const tiles = 4;
    const row = Math.floor(v * tiles);
    const ux = u * tiles + (row & 1 ? 0.5 : 0);
    const col = wrapMod(Math.floor(ux), tiles);
    const su = ux - Math.floor(ux);
    const sv = v * tiles - row;
    const bevel = smoothstep(0.015, 0.065, Math.min(su, 1 - su, sv, 1 - sv));
    const rDist = Math.hypot(Math.min(su, 1 - su) - 0.11, Math.min(sv, 1 - sv) - 0.11);
    const rivetDome = (1 - smoothstep(0.018, 0.045, rDist)) * 0.36;
    const brush = valueNoiseTileable2D(u * 12, v * 48, 48, seed + 163);
    const patina = fbmTileable2D(u * 6, v * 6, 6, seed + 409, 3);
    const plateTone = (hash2D(col, row, seed + 23) - 0.5) * 0.14;
    return {
      h: bevel * (0.58 + brush * 0.12) + rivetDome,
      ao: clamp01(0.45 + bevel * 0.5 + rivetDome * 0.2),
      rough: clamp01(0.24 + (1 - bevel) * 0.42 + patina * 0.18),
      metal: clamp01(0.88 - (1 - bevel) * 0.38 - patina * 0.1),
      shade: (0.82 + plateTone + brush * 0.16) * (0.64 + 0.36 * bevel) + rivetDome * 0.3,
      accentMix: clamp01(bevel * (0.45 + brush * 0.25) + rivetDome * 0.8),
      bumpStrength: 3.7,
    };
  }
  if (kind === 'woven-textile') {
    const threads = 16;
    const tx = Math.floor(u * threads);
    const ty = Math.floor(v * threads);
    const fx = u * threads - tx;
    const fy = v * threads - ty;
    const over = ((tx + ty) & 1) === 0;
    const arch = over
      ? Math.sin(fx * Math.PI) * 0.72 + Math.sin(fy * Math.PI) * 0.28
      : Math.sin(fy * Math.PI) * 0.72 + Math.sin(fx * Math.PI) * 0.28;
    const fiber = fbmTileable2D(u * 24, v * 24, 24, seed + 179, 3);
    const h = arch * 0.74 + fiber * 0.26;
    return {
      h,
      ao: clamp01(0.5 + arch * 0.48),
      rough: clamp01(0.86 + (1 - arch) * 0.1 + (fiber - 0.5) * 0.06),
      metal: 0.01,
      shade: 0.76 + h * 0.32,
      accentMix: clamp01((over ? 0.2 : 0.65) + (fiber - 0.5) * 0.25),
      bumpStrength: 3.2,
    };
  }
  if (kind === 'drafting-grid') {
    const major = 4;
    const minor = 16;
    const mx = Math.min((u * major) % 1, 1 - ((u * major) % 1));
    const my = Math.min((v * major) % 1, 1 - ((v * major) % 1));
    const nx = Math.min((u * minor) % 1, 1 - ((u * minor) % 1));
    const ny = Math.min((v * minor) % 1, 1 - ((v * minor) % 1));
    const majLine = 1 - smoothstep(0.008, 0.022, Math.min(mx, my));
    const minLine = (1 - smoothstep(0.014, 0.042, Math.min(nx, ny))) * 0.45;
    const line = Math.max(majLine, minLine);
    const paper = fbmTileable2D(u * 8, v * 8, 8, seed + 61, 4);
    return {
      h: paper * 0.62 + line * 0.38,
      ao: 0.84 + paper * 0.16,
      rough: clamp01(0.84 - line * 0.24 + (paper - 0.5) * 0.08),
      metal: 0.02,
      shade: 0.84 + paper * 0.22,
      accentMix: clamp01(line * 0.82),
      bumpStrength: 2.2,
    };
  }
  if (kind === 'voxel-grid') {
    const blocks = 8;
    const micro = 32;
    const bx = Math.floor(u * blocks);
    const by = Math.floor(v * blocks);
    const su = u * blocks - bx;
    const sv = v * blocks - by;
    const bevel = smoothstep(0.02, 0.11, Math.min(su, 1 - su, sv, 1 - sv));
    const blockElev = hash2D(bx, by, seed + 13);
    const mx = Math.floor(u * micro);
    const my = Math.floor(v * micro);
    const mu = u * micro - mx;
    const mv = v * micro - my;
    const microVal = hash2D(mx, my, seed + 71);
    const microBevel = smoothstep(0.05, 0.2, Math.min(mu, 1 - mu, mv, 1 - mv));
    return {
      h: bevel * (0.48 + blockElev * 0.24 + microVal * 0.18 + microBevel * 0.1),
      ao: clamp01(0.42 + bevel * 0.46 + microBevel * 0.12),
      rough: clamp01(0.76 - bevel * 0.14 + (microVal - 0.5) * 0.16),
      metal: 0.04,
      shade: (0.72 + blockElev * 0.24 + (microVal - 0.5) * 0.16) * (0.64 + 0.36 * bevel),
      accentMix: clamp01((1 - bevel) * 0.55 + (blockElev > 0.62 ? 0.32 : microVal * 0.22)),
      bumpStrength: 3.4,
    };
  }
  if (kind === 'concrete-slabs') {
    const tiles = 4;
    const row = Math.floor(v * tiles);
    const ux = u * tiles + (row & 1 ? 0.5 : 0);
    const col = wrapMod(Math.floor(ux), tiles);
    const su = ux - Math.floor(ux);
    const sv = v * tiles - row;
    const joint = smoothstep(0.014, 0.052, Math.min(su, 1 - su, sv, 1 - sv));
    const dDist = Math.hypot(Math.min(su, 1 - su) - 0.14, Math.min(sv, 1 - sv) - 0.14);
    const dimple = smoothstep(0.016, 0.042, dDist);
    const boardGrain = valueNoiseTileable2D(u * 8, v * 48, 48, seed + 157);
    const mottle = fbmTileable2D(u * 6, v * 6, 6, seed + 47, 3);
    const pores = worleyTileable2D(u * 24, v * 24, 24, seed + 311);
    const poreMask = smoothstep(0.05, 0.16, pores.f1);
    const slabTone = (hash2D(col, row, seed + 29) - 0.5) * 0.12;
    return {
      h: joint * (0.58 + boardGrain * 0.16 + mottle * 0.14 + poreMask * 0.12) * (0.68 + 0.32 * dimple),
      ao: clamp01((0.44 + 0.56 * joint) * (0.62 + 0.38 * dimple) * (0.88 + 0.12 * poreMask)),
      rough: clamp01(0.86 + (1 - joint) * 0.08 + (1 - poreMask) * 0.06 + (mottle - 0.5) * 0.08),
      metal: 0.03,
      shade:
        (0.78 + slabTone + boardGrain * 0.12 + (mottle - 0.5) * 0.14) *
        (0.62 + 0.38 * joint) *
        (0.72 + 0.28 * dimple),
      accentMix: clamp01((1 - joint) * 0.72 + (1 - dimple) * 0.58 + (1 - poreMask) * 0.28),
      bumpStrength: 3.5,
    };
  }
  if (kind === 'porcelain-tile') {
    const tiles = 4;
    const col = Math.floor(u * tiles);
    const row = Math.floor(v * tiles);
    const su = u * tiles - col;
    const sv = v * tiles - row;
    const edge = Math.min(su, 1 - su, sv, 1 - sv);
    const grout = smoothstep(0.018, 0.072, edge);
    const dx = su - 0.5;
    const dy = sv - 0.5;
    const r = Math.hypot(dx, dy);
    const petals = ((col + row) & 1) === 0 ? 4 : 8;
    const petalR = 0.16 + 0.11 * Math.cos(Math.atan2(dy, dx) * petals);
    const floral = 1 - smoothstep(petalR - 0.03, petalR + 0.02, r);
    const corner = 1 - smoothstep(0.11, 0.16, Math.hypot(Math.min(su, 1 - su), Math.min(sv, 1 - sv)));
    const frame = smoothstep(0.068, 0.078, edge) * (1 - smoothstep(0.095, 0.106, edge));
    const motif = Math.max(floral, corner * 0.88, frame * 0.78);
    const glaze = fbmTileable2D(u * 12, v * 12, 12, seed + 211, 3);
    const crackle = smoothstep(0.008, 0.035, Math.abs(fbmTileable2D(u * 18, v * 18, 18, seed + 433, 2) - 0.5));
    return {
      h: grout * (0.62 + glaze * 0.2 + motif * 0.14 + crackle * 0.04),
      ao: clamp01(0.46 + grout * 0.5 * (0.9 + crackle * 0.1)),
      rough: clamp01(0.84 - grout * 0.68 + (glaze - 0.5) * 0.08 + (1 - crackle) * 0.12),
      metal: 0.04,
      shade: 0.72 + grout * (0.28 + (glaze - 0.5) * 0.1),
      accentMix: clamp01(grout * motif * 0.92),
      bumpStrength: 3.4,
    };
  }
  if (kind === 'fresco-plaster') {
    const plaster = fbmTileable2D(u * 5, v * 5, 5, seed + 61, 4);
    const trowel = valueNoiseTileable2D(u * 12, v * 28, 28, seed + 193);
    const sand = fbmTileable2D(u * 24, v * 24, 24, seed + 349, 2);
    const w = worleyTileable2D(u * 9, v * 9, 9, seed + 521);
    const crack = smoothstep(0.012, 0.065, w.f2 - w.f1);
    const wash = fbmTileable2D(((u + 0.27) % 1) * 4, ((v + 0.13) % 1) * 4, 4, seed + 709, 3);
    const h = (plaster * 0.46 + trowel * 0.24 + sand * 0.18) * (0.45 + 0.55 * crack);
    return {
      h,
      ao: clamp01(0.42 + crack * 0.44 + plaster * 0.14),
      rough: clamp01(0.86 - wash * 0.08 + (1 - crack) * 0.1 + (sand - 0.5) * 0.08),
      metal: 0.02,
      shade: (0.76 + plaster * 0.26 + (trowel - 0.5) * 0.12) * (0.68 + 0.32 * crack),
      accentMix: clamp01(smoothstep(0.38, 0.78, wash) * 0.68 + (1 - crack) * 0.48),
      bumpStrength: 3.6,
    };
  }
  if (kind === 'circuit-trace') {
    const cells = 8;
    const cx = Math.floor(u * cells);
    const cy = Math.floor(v * cells);
    const fu = u * cells - cx;
    const fv = v * cells - cy;
    const ch = hash2D(cx, cy, seed + 97);
    const hTrace = ch > 0.22 ? 1 - smoothstep(0.045, 0.095, Math.abs(fv - 0.25)) : 0;
    const vTrace = ch < 0.78 ? 1 - smoothstep(0.045, 0.095, Math.abs(fu - 0.5)) : 0;
    const dTrace = ((cx + cy) & 1) === 0 ? 1 - smoothstep(0.045, 0.095, Math.abs(fu - fv)) : 0;
    const trace = Math.max(hTrace, vTrace, dTrace * 0.9);
    const vDist = Math.hypot(fu - 0.5, fv - 0.5);
    const padOuter = 1 - smoothstep(0.14, 0.19, vDist);
    const drill = 1 - smoothstep(0.055, 0.085, vDist);
    const goldPad = Math.max(0, padOuter - drill);
    const weave = fbmTileable2D(u * 24, v * 24, 24, seed + 307, 3);
    const h = clamp01(0.32 + weave * 0.16 + trace * 0.34 + goldPad * 0.44 - drill * 0.32);
    return {
      h,
      ao: clamp01(0.48 + (1 - drill) * (0.34 + trace * 0.1 + goldPad * 0.08)),
      rough: clamp01(0.42 - trace * 0.12 - goldPad * 0.22 + drill * 0.36 + (weave - 0.5) * 0.1),
      metal: clamp01(0.08 + trace * 0.22 + goldPad * 0.84 - drill * 0.08),
      shade: (0.76 + weave * 0.22 + trace * 0.18 + goldPad * 0.24) * (1 - drill * 0.76),
      accentMix: clamp01(trace * 0.38 + goldPad * 0.94),
      bumpStrength: 3.8,
    };
  }
  if (kind === 'sand-zen-rake') {
    const sway = Math.sin(u * Math.PI * 4) * 0.34 + (fbmTileable2D(u * 3, v * 3, 3, seed + 37, 2) - 0.5) * 0.45;
    const rake = 0.5 + 0.5 * Math.sin((v * 14 + sway) * Math.PI * 2);
    const grit = fbmTileable2D(u * 24, v * 24, 24, seed + 131, 3);
    const pebbles = worleyTileable2D(u * 28, v * 28, 28, seed + 307);
    const grain = 1 - smoothstep(0.08, 0.22, pebbles.f1);
    const h = clamp01(rake * 0.66 + grit * 0.22 + grain * 0.14);
    return {
      h,
      ao: clamp01(0.56 + rake * 0.34 + grit * 0.1),
      rough: clamp01(0.86 + (1 - rake) * 0.08 + (grit - 0.5) * 0.06),
      metal: 0.02,
      shade: 0.8 + rake * 0.22 + (grit - 0.5) * 0.12 - grain * 0.08,
      accentMix: clamp01((1 - rake) * 0.62 + grain * 0.35),
      bumpStrength: 3.6,
    };
  }
  if (kind === 'marble-vein') {
    const wx = fbmTileable2D(u * 4, v * 4, 4, seed + 47, 3) - 0.5;
    const wy = fbmTileable2D(((u + 0.31) % 1) * 4, ((v + 0.19) % 1) * 4, 4, seed + 127, 3) - 0.5;
    const warp = fbmTileable2D(((u + wx * 0.24 + 1) % 1) * 5, ((v + wy * 0.24 + 1) % 1) * 5, 5, seed + 251, 4);
    const v1 = Math.pow(1 - Math.abs(Math.sin((u * 2 + v * 3 + warp * 2.4) * Math.PI)), 5);
    const v2 = Math.pow(1 - Math.abs(Math.sin((u * 5 - v * 2 + warp * 3.1) * Math.PI)), 9);
    const vein = clamp01(v1 * 0.8 + v2 * 0.55);
    const polish = fbmTileable2D(u * 18, v * 18, 18, seed + 409, 3);
    const h = clamp01(0.72 + polish * 0.18 - vein * 0.38);
    return {
      h,
      ao: clamp01(0.78 + (1 - vein) * 0.18 + polish * 0.04),
      rough: clamp01(0.18 + vein * 0.28 + (polish - 0.5) * 0.08),
      metal: 0.04,
      shade: 0.86 + polish * 0.16 - vein * 0.14,
      accentMix: clamp01(vein * 0.9),
      bumpStrength: 2.9,
    };
  }
  if (kind === 'copper-plate') {
    const tiles = 2;
    const su = (u * tiles) % 1;
    const sv = (v * tiles) % 1;
    const bevel = smoothstep(0.014, 0.052, Math.min(su, 1 - su, sv, 1 - sv));
    const tone = fbmTileable2D(u * 6, v * 6, 6, seed + 71, 3);
    const brush = valueNoiseTileable2D(u * 16, v * 48, 48, seed + 197);
    const h1 = 1 - smoothstep(0.16, 0.3, 0.5 + 0.5 * Math.sin((u * 28 + v * 28 + (tone - 0.5) * 2.0) * Math.PI * 2));
    const h2 = tone < 0.56 ? 1 - smoothstep(0.14, 0.28, 0.5 + 0.5 * Math.sin((u * 28 - v * 28) * Math.PI * 2)) : 0;
    const etch = clamp01(Math.max(h1, h2 * 0.78));
    const h = clamp01(bevel * (0.76 + brush * 0.14 - etch * 0.42));
    return {
      h,
      ao: clamp01((0.46 + bevel * 0.54) * (1 - etch * 0.36)),
      rough: clamp01(0.24 + etch * 0.48 + (1 - bevel) * 0.24 + (tone - 0.5) * 0.12),
      metal: clamp01(0.9 - etch * 0.52 - (1 - bevel) * 0.26),
      shade: (0.78 + tone * 0.22 + (brush - 0.5) * 0.14) * (0.68 + 0.32 * bevel) * (1 - etch * 0.28),
      accentMix: clamp01(etch * 0.88 + (1 - bevel) * 0.55),
      bumpStrength: 3.6,
    };
  }
  if (kind === 'jade-carving') {
    const tiles = 4;
    const col = Math.floor(u * tiles);
    const row = Math.floor(v * tiles);
    const su = u * tiles - col;
    const sv = v * tiles - row;
    const edge = Math.min(su, 1 - su, sv, 1 - sv);
    const bevel = smoothstep(0.018, 0.068, edge);
    const dx = Math.abs(su - 0.5);
    const dy = Math.abs(sv - 0.5);
    const fret = smoothstep(0.085, 0.1, edge) * (1 - smoothstep(0.135, 0.15, edge));
    const diamond = 1 - smoothstep(0.018, 0.042, Math.abs(dx + dy - 0.25));
    const groove = Math.max(fret, diamond * 0.9);
    const cloud = fbmTileable2D(u * 5, v * 5, 5, seed + 131, 4);
    const vein = Math.pow(1 - Math.abs(Math.sin((u * 3 + v * 2 + cloud * 2.2) * Math.PI)), 5);
    const crystal = worleyTileable2D(u * 14, v * 14, 14, seed + 353);
    const h = clamp01(bevel * (0.74 + cloud * 0.16 + crystal.f1 * 0.1 - groove * 0.38));
    return {
      h,
      ao: clamp01((0.46 + bevel * 0.54) * (1 - groove * 0.34)),
      rough: clamp01(0.2 + groove * 0.36 + (1 - bevel) * 0.32 + (cloud - 0.5) * 0.1),
      metal: 0.06,
      shade: (0.76 + cloud * 0.24 + hash2D(col, row, seed + 19) * 0.1) * (0.68 + 0.32 * bevel) * (1 - groove * 0.24),
      accentMix: clamp01(vein * 0.78 + (Math.max(dx, dy) < 0.14 ? 0.22 : 0) - groove * 0.35),
      bumpStrength: 3.8,
    };
  }
  if (kind === 'greek-terracotta') {
    const bv = (v * 4) % 1;
    const inFrieze = bv >= 0.14 && bv < 0.42;
    const my = Math.min(7, Math.floor(((bv - 0.14) / 0.28) * 8));
    const mx = Math.floor(u * 32) & 7;
    const keyOn = inFrieze && (((MEANDER_PBR_8X8[my] ?? 0) >> (7 - mx)) & 1) === 1 ? 1 : 0;
    const wave =
      bv > 0.56 && bv < 0.86 ? 1 - smoothstep(0.018, 0.036, Math.abs(bv - 0.71 - Math.sin(u * Math.PI * 8) * 0.08)) : 0;
    const rule =
      Math.max(1 - smoothstep(0.01, 0.026, Math.abs(bv - 0.1)), 1 - smoothstep(0.01, 0.026, Math.abs(bv - 0.46)));
    const motif = Math.max(keyOn, wave);
    const clay = fbmTileable2D(u * 6, v * 6, 6, seed + 53, 3);
    const wheel = 0.5 + 0.5 * Math.sin((v * 64 + (clay - 0.5) * 1.4) * Math.PI * 2);
    const pores = worleyTileable2D(u * 22, v * 22, 22, seed + 419);
    const pit = smoothstep(0.06, 0.2, pores.f1);
    const h = clamp01(0.42 + clay * 0.18 + wheel * 0.14 + pit * 0.12 + motif * 0.24 + rule * 0.1);
    return {
      h,
      ao: clamp01(0.56 + pit * 0.24 + (1 - motif * 0.18) * 0.2),
      rough: clamp01(0.82 - motif * 0.52 - rule * 0.16 + (1 - pit) * 0.1),
      metal: 0.04,
      shade: 0.78 + clay * 0.22 + wheel * 0.12 - (1 - pit) * 0.14,
      accentMix: clamp01(motif * 0.94 + rule * 0.42),
      bumpStrength: 3.6,
    };
  }
  if (kind === 'runestone-slate') {
    const tiles = 4;
    const row = Math.floor(v * tiles);
    const ux = u * tiles + (row & 1 ? 0.5 : 0);
    const col = wrapMod(Math.floor(ux), tiles);
    const su = ux - Math.floor(ux);
    const sv = v * tiles - row;
    const joint = smoothstep(0.016, 0.056, Math.min(su, 1 - su, sv, 1 - sv));
    const glyphKind = Math.floor(hash2D(col, row, seed + 211) * 4);
    const cx = su - 0.5;
    const cy = sv - 0.5;
    const inBox = su > 0.24 && su < 0.76 && sv > 0.2 && sv < 0.8;
    let rune = 0;
    if (inBox) {
      const stave = 1 - smoothstep(0.016, 0.034, Math.abs(cx));
      const b0 = glyphKind === 0 && cy < 0.18 ? 1 - smoothstep(0.014, 0.032, Math.abs(Math.abs(cx) - (0.22 - cy))) : 0;
      const b1 =
        glyphKind === 1 && cx > 0
          ? Math.max(1 - smoothstep(0.014, 0.032, Math.abs(cx - (cy + 0.14))), 1 - smoothstep(0.014, 0.032, Math.abs(cx - (cy - 0.08))))
          : 0;
      const b2 = glyphKind === 2 ? 1 - smoothstep(0.016, 0.034, Math.abs(Math.abs(cx) + Math.abs(cy) - 0.19)) : 0;
      const b3 =
        glyphKind === 3
          ? Math.max(1 - smoothstep(0.014, 0.032, Math.abs(cx - cy * 0.85)), 1 - smoothstep(0.014, 0.032, Math.abs(cx + cy * 0.85)))
          : 0;
      rune = Math.max(stave, b0, b1, b2, b3);
    }
    const slate = fbmTileable2D(u * 6, v * 6, 6, seed + 79, 4);
    const cleave = valueNoiseTileable2D(u * 8, v * 36, 36, seed + 307);
    const pits = worleyTileable2D(u * 18, v * 18, 18, seed + 613);
    const h = clamp01(joint * (0.58 + slate * 0.24 + cleave * 0.14 + smoothstep(0.06, 0.2, pits.f1) * 0.08) - rune * 0.42);
    return {
      h,
      ao: clamp01((0.42 + joint * 0.58) * (1 - rune * 0.36)),
      rough: clamp01(0.88 - rune * 0.32 + (1 - cleave) * 0.08),
      metal: clamp01(0.06 + rune * 0.14),
      shade: (0.72 + slate * 0.26 + (cleave - 0.5) * 0.14) * (0.64 + 0.36 * joint),
      accentMix: clamp01(rune * 0.82 + (1 - joint) * 0.24),
      bumpStrength: 4.2,
    };
  }
  if (kind === 'bamboo-tatami') {
    const row = Math.floor(v * 4);
    const ux = u * 2 + (row & 1 ? 0.5 : 0);
    const su = ux - Math.floor(ux);
    const sv = v * 4 - row;
    const seamY = smoothstep(0.014, 0.045, Math.min(sv, 1 - sv));
    const heri = 1 - smoothstep(0.055, 0.085, Math.min(su, 1 - su));
    const fiber = fbmTileable2D(u * 8, v * 8, 8, seed + 109, 3);
    const reed = 0.5 + 0.5 * Math.sin((v * 96 + (fiber - 0.5) * 0.7) * Math.PI * 2);
    const brocade = 0.5 + 0.5 * Math.sin((u + v) * 64 * Math.PI) * Math.sin((u - v) * 64 * Math.PI);
    const h = clamp01(seamY * (heri > 0.5 ? 0.52 + brocade * 0.2 : 0.42 + reed * 0.42 + fiber * 0.16));
    return {
      h,
      ao: clamp01((0.46 + seamY * 0.54) * (0.76 + reed * 0.24)),
      rough: clamp01(0.84 - heri * 0.36 + (fiber - 0.5) * 0.08),
      metal: clamp01(0.02 + heri * 0.08),
      shade: (0.76 + h * 0.3 + (hash2D(wrapMod(Math.floor(ux), 2), row, seed + 31) - 0.5) * 0.1) * (0.68 + 0.32 * seamY),
      accentMix: clamp01(heri * 0.92 + (1 - seamY) * 0.55),
      bumpStrength: 3.4,
    };
  }
  if (kind === 'lava-basalt') {
    const w1 = worleyTileable2D(u * 6, v * 6, 6, seed + 19);
    const w2 = worleyTileable2D(u * 14, v * 14, 14, seed + 227);
    const magma = 1 - smoothstep(0.03, 0.14, w1.f2 - w1.f1);
    const crag = fbmTileable2D(u * 8, v * 8, 8, seed + 97, 4);
    const micro = clamp01((w2.f2 - w2.f1) * 1.8);
    const h = clamp01((1 - magma) * (0.48 + crag * 0.34 + micro * 0.18) + magma * 0.12);
    return {
      h,
      ao: clamp01(0.42 + (1 - magma) * (0.36 + micro * 0.22) + magma * 0.48),
      rough: clamp01(0.58 - magma * 0.42 + (crag - 0.5) * 0.2),
      metal: clamp01(0.14 - magma * 0.1),
      shade: 0.56 + h * 0.42 + magma * 0.72,
      accentMix: clamp01(magma * 0.96),
      bumpStrength: 4.4,
    };
  }
  if (kind === 'coral-reef') {
    const sand = fbmTileable2D(u * 6, v * 6, 6, seed + 41, 4);
    const ripple = 0.5 + 0.5 * Math.sin((u * 4 + v * 7 + sand * 1.8) * Math.PI * 2);
    const polyp = worleyTileable2D(u * 10, v * 10, 10, seed + 173);
    const mound = polyp.cellId > 0.42 ? 1 - smoothstep(0.12, 0.36, polyp.f1) : 0;
    const pores = worleyTileable2D(u * 28, v * 28, 28, seed + 409);
    const dimple = smoothstep(0.06, 0.22, pores.f1);
    const h = clamp01(0.26 + ripple * 0.2 + sand * 0.14 + mound * (0.36 * dimple + 0.14));
    return {
      h,
      ao: clamp01(0.54 + ripple * 0.2 + dimple * 0.26),
      rough: clamp01(0.82 - mound * 0.08 + (1 - dimple) * 0.1),
      metal: 0.02,
      shade: 0.74 + h * 0.32 + (sand - 0.5) * 0.12,
      accentMix: clamp01(mound * 0.92),
      bumpStrength: 3.8,
    };
  }
  const cells = worleyTileable2D(u * 10, v * 10, 10, seed + 809);
  const latticeEdge = 1 - smoothstep(0.02, 0.11, cells.f2 - cells.f1);
  const wave = 0.5 + 0.5 * Math.sin((u * 3 + v * 4) * Math.PI * 2);
  return {
    h: latticeEdge * 0.72 + wave * 0.28,
    ao: 0.85 + 0.15 * latticeEdge,
    rough: clamp01(0.12 + (1 - latticeEdge) * 0.16),
    metal: 0.18,
    shade: 0.78 + latticeEdge * 0.45,
    accentMix: clamp01(latticeEdge * 0.75 + wave * 0.15),
    bumpStrength: 3.0,
  };
}
