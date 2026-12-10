import { ART_STYLE_RECIPES, getArtStyleRecipe, type ArtStyleId } from '../core/art-recipes.ts';
import { clamp } from '../core/math.ts';
import { getRuntimeLightingMood } from '../core/runtime-recipes.ts';
import type { LightingMoodId, VisualPresetId } from '../core/types.ts';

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
  readonly grain?: number;
  readonly ditherSteps?: number;
}

const PRESET_IDS: readonly VisualPresetId[] = [
  'neon-cyber',
  'sunny-stylized',
  'retro-crt',
  'tactical-clean',
  'orbital-hdr',
  'custom',
] as const;

const PRESET_GRID_HEX: Readonly<Record<VisualPresetId, number>> = {
  'neon-cyber': 0x1f6feb,
  'sunny-stylized': 0x8ecae6,
  'retro-crt': 0x1f6f4a,
  'tactical-clean': 0x334e68,
  'orbital-hdr': 0x2c4282,
  custom: 0x475569,
};

function buildBasePalette2D(preset: VisualPresetId): Palette2D {
  const recipe = ART_STYLE_RECIPES[preset];
  const p = recipe.palette2d;
  return {
    id: preset,
    bgTop: p.bgTop,
    bgBottom: p.bgBottom,
    grid: PRESET_GRID_HEX[preset],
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
    bloomIntensity: clamp(recipe.bloomStrength, 0, 0.26),
    bloomThreshold: clamp(recipe.bloomThreshold, 0.88, 1.0),
    vignette: p.vignette,
    scanlines: p.scanlines,
    grain: 0,
    ditherSteps: 0,
  };
}

export const PALETTES_2D: Record<VisualPresetId, Palette2D> = Object.fromEntries(
  PRESET_IDS.map((id) => [id, buildBasePalette2D(id)]),
) as Record<VisualPresetId, Palette2D>;

export function getPalette2D(preset: VisualPresetId = 'neon-cyber'): Palette2D {
  return PALETTES_2D[preset] ?? PALETTES_2D.custom;
}

export function getPalette2DForArtStyle(
  artStyle: ArtStyleId,
  lightingMood?: LightingMoodId,
): Palette2D {
  const recipe = getArtStyleRecipe(artStyle);
  const base = getPalette2D(recipe.basePreset);
  const p = recipe.palette2d;
  let bgTop = p.bgTop;
  let bgBottom = p.bgBottom;
  let solidFill = p.solidFill;
  let vignette = p.vignette;

  if (lightingMood && lightingMood !== 'studio-flat' && lightingMood !== 'custom') {
    const mood = getRuntimeLightingMood(lightingMood);
    if (mood.ambient2dAlpha > 0) {
      bgTop = lerpColorHex(bgTop, mood.ambient2dHex, mood.ambient2dAlpha);
      bgBottom = lerpColorHex(bgBottom, mood.ambient2dHex, mood.ambient2dAlpha * 0.85);
      solidFill = lerpColorHex(solidFill, mood.ambient2dHex, mood.ambient2dAlpha * 0.45);
    }
    vignette = clamp(vignette + mood.vignetteDelta, 0, 0.78);
  }

  return {
    id: recipe.basePreset,
    bgTop,
    bgBottom,
    grid: base.grid,
    gridAlpha: 0,
    accent: p.accent,
    player: p.player,
    playerGlow: p.playerGlow,
    enemy: p.enemy,
    enemyGlow: p.enemyGlow,
    pickupGold: p.pickupGold,
    pickupCyan: p.pickupCyan,
    solidFill,
    solidStroke: p.solidStroke,
    hazard: p.hazard,
    hazardGlow: p.hazardGlow,
    projectile: p.projectile,
    textPrimary: p.textPrimary,
    textMuted: p.textMuted,
    bloomIntensity: clamp(recipe.bloomStrength, 0, 0.26),
    bloomThreshold: clamp(recipe.bloomThreshold, 0.88, 1.0),
    vignette,
    scanlines: p.scanlines,
    grain: recipe.grainAmount,
    ditherSteps: recipe.ditherSteps,
  };
}

/**
 * Converts a 24-bit integer hex color (e.g. 0x00f0ff) into normalized [r, g, b, a],
 * scaling RGB by hdrBoost for emissive HDR surfaces.
 */
export function hexToRgba(
  hex: number,
  alpha = 1,
  hdrBoost = 1,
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
  hdrBoost = 1,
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
  const a = clamp(alpha, 0, 1);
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
