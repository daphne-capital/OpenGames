import { getArtStyleRecipe, type ArtStyleId } from '../core/art-recipes.ts';
import type { VisualPresetId } from '../core/types.ts';

export interface Palette2D {
  readonly id: VisualPresetId;
  readonly bgTop: number;
  readonly bgBottom: number;
  readonly grid: number;
  readonly gridAlpha: number;
  readonly accent: number;
  readonly player: number;
  readonly playerGlow: number;
  readonly enemy: number;
  readonly enemyGlow: number;
  readonly pickupGold: number;
  readonly pickupCyan: number;
  readonly solidFill: number;
  readonly solidStroke: number;
  readonly hazard: number;
  readonly hazardGlow: number;
  readonly projectile: number;
  readonly textPrimary: string;
  readonly textMuted: string;
  readonly bloomIntensity: number;
  readonly bloomThreshold: number;
  readonly vignette: number;
  readonly scanlines: number;
}

export const PALETTES_2D: Record<VisualPresetId, Palette2D> = {
  'neon-cyber': {
    id: 'neon-cyber',
    bgTop: 0x060818,
    bgBottom: 0x120928,
    grid: 0x1f6feb,
    gridAlpha: 0,
    accent: 0xff2a85,
    player: 0x00f0ff,
    playerGlow: 0x52ffff,
    enemy: 0xff2a6d,
    enemyGlow: 0xff5c93,
    pickupGold: 0xffd166,
    pickupCyan: 0x05ffa1,
    solidFill: 0x141b33,
    solidStroke: 0x3b4f8c,
    hazard: 0xff5400,
    hazardGlow: 0xff8800,
    projectile: 0x80f8ff,
    textPrimary: '#f0f7ff',
    textMuted: '#8ca2c8',
    bloomIntensity: 0.24,
    bloomThreshold: 0.89,
    vignette: 0.42,
    scanlines: 0.04,
  },
  'sunny-stylized': {
    id: 'sunny-stylized',
    bgTop: 0x173766,
    bgBottom: 0x265d9c,
    grid: 0x8ecae6,
    gridAlpha: 0,
    accent: 0xffb703,
    player: 0x4ef06a,
    playerGlow: 0x8cff9e,
    enemy: 0xff4d6d,
    enemyGlow: 0xff758f,
    pickupGold: 0xffbe0b,
    pickupCyan: 0x38bdf8,
    solidFill: 0x283e60,
    solidStroke: 0x6c93c4,
    hazard: 0xfb5607,
    hazardGlow: 0xff8533,
    projectile: 0xfff3b0,
    textPrimary: '#ffffff',
    textMuted: '#c6ddf5',
    bloomIntensity: 0.18,
    bloomThreshold: 0.93,
    vignette: 0.22,
    scanlines: 0.0,
  },
  'retro-crt': {
    id: 'retro-crt',
    bgTop: 0x040c08,
    bgBottom: 0x0a1912,
    grid: 0x1f6f4a,
    gridAlpha: 0,
    accent: 0x39ff14,
    player: 0x4dff88,
    playerGlow: 0x8affb0,
    enemy: 0xff4422,
    enemyGlow: 0xff7744,
    pickupGold: 0xffcc33,
    pickupCyan: 0x33ffee,
    solidFill: 0x0f261c,
    solidStroke: 0x2e8b57,
    hazard: 0xff6600,
    hazardGlow: 0xff9933,
    projectile: 0xb8ffd0,
    textPrimary: '#d8ffe4',
    textMuted: '#6fb989',
    bloomIntensity: 0.22,
    bloomThreshold: 0.90,
    vignette: 0.64,
    scanlines: 0.30,
  },
  'tactical-clean': {
    id: 'tactical-clean',
    bgTop: 0x0c1219,
    bgBottom: 0x16212e,
    grid: 0x334e68,
    gridAlpha: 0,
    accent: 0x38bdf8,
    player: 0x38bdf8,
    playerGlow: 0x7dd3fc,
    enemy: 0xef4444,
    enemyGlow: 0xf87171,
    pickupGold: 0xfbbf24,
    pickupCyan: 0x2dd4bf,
    solidFill: 0x1e293b,
    solidStroke: 0x475569,
    hazard: 0xf97316,
    hazardGlow: 0xfb923c,
    projectile: 0xe0f2fe,
    textPrimary: '#f1f5f9',
    textMuted: '#94a3b8',
    bloomIntensity: 0.18,
    bloomThreshold: 0.94,
    vignette: 0.28,
    scanlines: 0.02,
  },
  'orbital-hdr': {
    id: 'orbital-hdr',
    bgTop: 0x03050c,
    bgBottom: 0x091026,
    grid: 0x2c4282,
    gridAlpha: 0,
    accent: 0x6366f1,
    player: 0x5eeeff,
    playerGlow: 0xa5f7ff,
    enemy: 0xff3358,
    enemyGlow: 0xff6b8b,
    pickupGold: 0xffd60a,
    pickupCyan: 0x00f5d4,
    solidFill: 0x111827,
    solidStroke: 0x3b4a6b,
    hazard: 0xff4d00,
    hazardGlow: 0xff8800,
    projectile: 0xcbf4ff,
    textPrimary: '#f8fafc',
    textMuted: '#93a4c3',
    bloomIntensity: 0.25,
    bloomThreshold: 0.88,
    vignette: 0.48,
    scanlines: 0.0,
  },
  custom: {
    id: 'custom',
    bgTop: 0x161b26,
    bgBottom: 0x222938,
    grid: 0x475569,
    gridAlpha: 0,
    accent: 0x38bdf8,
    player: 0x38bdf8,
    playerGlow: 0x7dd3fc,
    enemy: 0xef4444,
    enemyGlow: 0xf87171,
    pickupGold: 0xf59e0b,
    pickupCyan: 0x2dd4bf,
    solidFill: 0x273244,
    solidStroke: 0x64748b,
    hazard: 0xf97316,
    hazardGlow: 0xfb923c,
    projectile: 0xf8fafc,
    textPrimary: '#f8fafc',
    textMuted: '#cbd5e1',
    bloomIntensity: 0.16,
    bloomThreshold: 0.92,
    vignette: 0.20,
    scanlines: 0.0,
  },
};

export function getPalette2D(preset: VisualPresetId = 'neon-cyber'): Palette2D {
  return PALETTES_2D[preset];
}

export function getPalette2DForArtStyle(artStyle: ArtStyleId): Palette2D {
  const recipe = getArtStyleRecipe(artStyle);
  const base = getPalette2D(recipe.basePreset);
  const p = recipe.palette2d;
  return {
    id: recipe.basePreset,
    bgTop: p.bgTop,
    bgBottom: p.bgBottom,
    grid: base.grid,
    gridAlpha: 0,
    accent: p.accent,
    player: p.player,
    playerGlow: p.playerGlow,
    enemy: p.enemy,
    enemyGlow: p.enemyGlow,
    pickupGold: p.pickupGold,
    pickupCyan: p.pickupCyan,
    solidFill: p.solidFill,
    solidStroke: p.solidStroke,
    hazard: p.hazard,
    hazardGlow: p.hazardGlow,
    projectile: p.projectile,
    textPrimary: p.textPrimary,
    textMuted: p.textMuted,
    bloomIntensity: Math.max(0, Math.min(0.26, recipe.bloomStrength)),
    bloomThreshold: Math.max(0.88, Math.min(1.0, recipe.bloomThreshold)),
    vignette: p.vignette,
    scanlines: p.scanlines,
  };
}

/**
 * Converts a 24-bit integer hex color (e.g. 0x00f0ff) into normalized [r, g, b, a],
 * scaling RGB by hdrBoost for emissive HDR surfaces.
 */
export function hexToRgba(
  hex: number,
  alpha = 1,
  hdrBoost = 1
): [number, number, number, number] {
  const c = hex & 0xffffff;
  const inv = (1 / 255) * hdrBoost;
  return [
    ((c >> 16) & 0xff) * inv,
    ((c >> 8) & 0xff) * inv,
    (c & 0xff) * inv,
    alpha,
  ];
}

/**
 * Allocation-free writer of normalized/HDR RGBA values into a Float32Array buffer.
 */
export function writeHexRgba(
  out: Float32Array,
  offset: number,
  hex: number,
  alpha = 1,
  hdrBoost = 1
): void {
  const c = hex & 0xffffff;
  const inv = (1 / 255) * hdrBoost;
  out[offset] = ((c >> 16) & 0xff) * inv;
  out[offset + 1] = ((c >> 8) & 0xff) * inv;
  out[offset + 2] = (c & 0xff) * inv;
  out[offset + 3] = alpha;
}

/**
 * Converts a 24-bit integer hex color to a CSS rgba() or #rrggbb string.
 */
export function hexToCss(hex: number, alpha = 1): string {
  const c = hex & 0xffffff;
  if (alpha >= 0.999) {
    return `#${c.toString(16).padStart(6, '0')}`;
  }
  const r = (c >> 16) & 0xff;
  const g = (c >> 8) & 0xff;
  const b = c & 0xff;
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

/**
 * Linearly interpolates between two 24-bit RGB hex colors.
 */
export function lerpColorHex(hexA: number, hexB: number, t: number): number {
  const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * k) & 0xff;
  const g = Math.round(ag + (bg - ag) * k) & 0xff;
  const b = Math.round(ab + (bb - ab) * k) & 0xff;
  return (r << 16) | (g << 8) | b;
}
