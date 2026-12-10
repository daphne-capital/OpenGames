import { ART_STYLE_RECIPES, getArtStyleRecipe, type ArtStyleId } from '../core/art-recipes.ts';
import { clamp } from '../core/math.ts';
import { getRuntimeColorPaletteMood, getRuntimeLightingMood } from '../core/runtime-recipes.ts';
import type { ColorPaletteMoodId, LightingMoodId, VisualPresetId } from '../core/types.ts';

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

export const PALETTES_2D: Record<VisualPresetId, Palette2D> = /*#__PURE__*/ Object.fromEntries(
  PRESET_IDS.map((id) => [id, buildBasePalette2D(id)]),
) as Record<VisualPresetId, Palette2D>;

export function getPalette2D(preset: VisualPresetId = 'neon-cyber'): Palette2D {
  return PALETTES_2D[preset] ?? PALETTES_2D.custom;
}

function parseHex24(css: string | undefined): number | null {
  if (!css) return null;
  const clean = css.replace(/^#/, '').trim();
  if (clean.length !== 6) return null;
  const parsed = Number.parseInt(clean, 16);
  return Number.isFinite(parsed) ? parsed & 0xffffff : null;
}

/**
 * Desaturates a 24-bit RGB hex color toward its Rec.709 luminance (`saturation` in [0, 1]).
 */
export function desaturateHex(hex: number, saturation: number): number {
  const s = clamp(saturation, 0, 1);
  const c = hex & 0xffffff;
  const r = (c >> 16) & 0xff;
  const g = (c >> 8) & 0xff;
  const b = c & 0xff;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const nr = Math.round(luma + (r - luma) * s) & 0xff;
  const ng = Math.round(luma + (g - luma) * s) & 0xff;
  const nb = Math.round(luma + (b - luma) * s) & 0xff;
  return (nr << 16) | (ng << 8) | nb;
}

/**
 * Applies an Axis 19 `ColorPaletteMoodId` (e.g. `colorblind-okabe-ito`, `high-contrast-accessible`)
 * onto a `Palette2D`. `style-native` and `custom` are zero-op passthroughs.
 */
export function applyColorPaletteMood2D(
  palette: Palette2D,
  moodId?: ColorPaletteMoodId,
): Palette2D {
  if (!moodId) return palette;
  const mood = getRuntimeColorPaletteMood(moodId);
  if (mood.passthrough) return palette;

  const accent = parseHex24(mood.accentHex) ?? palette.accent;
  const danger = parseHex24(mood.dangerHex) ?? palette.enemy;
  const safe = parseHex24(mood.safeHex) ?? palette.pickupCyan;
  const swatches = mood.swatchesHex.map((s) => parseHex24(s)).filter((n): n is number => n !== null);

  if (moodId === 'high-contrast-accessible') {
    return {
      ...palette,
      bgTop: 0x05070c,
      bgBottom: 0x0c1018,
      solidFill: 0x161b26,
      solidStroke: 0xffffff,
      accent,
      player: 0x00e5ff,
      playerGlow: 0x7df3ff,
      enemy: danger,
      enemyGlow: 0xff7b72,
      hazard: danger,
      hazardGlow: 0xff7b72,
      pickupGold: accent,
      pickupCyan: safe,
      projectile: 0xffffff,
      textPrimary: '#ffffff',
      textMuted: '#e2e8f0',
    };
  }

  if (moodId === 'colorblind-okabe-ito') {
    return {
      ...palette,
      accent,
      player: 0x56b4e9,
      playerGlow: 0x8fd0f5,
      enemy: 0xd55e00,
      enemyGlow: 0xf08c3a,
      hazard: 0xcc79a7,
      hazardGlow: 0xe3a5c7,
      pickupGold: 0xe69f00,
      pickupCyan: 0x009e73,
      projectile: 0xf0e442,
      solidStroke: 0x0072b2,
    };
  }

  if (moodId === 'monochrome-accent') {
    return {
      ...palette,
      bgTop: desaturateHex(palette.bgTop, 0.05),
      bgBottom: desaturateHex(palette.bgBottom, 0.05),
      solidFill: desaturateHex(palette.solidFill, 0.05),
      solidStroke: desaturateHex(palette.solidStroke, 0.08),
      accent,
      player: 0xf8fafc,
      playerGlow: 0xe2e8f0,
      enemy: danger,
      enemyGlow: lerpColorHex(danger, 0xffffff, 0.25),
      hazard: danger,
      hazardGlow: lerpColorHex(danger, 0xffffff, 0.25),
      pickupGold: safe,
      pickupCyan: desaturateHex(palette.pickupCyan, 0.12),
      projectile: 0xffffff,
    };
  }

  const anchor = swatches[0] ?? palette.bgTop;
  const secondary = swatches[3] ?? swatches[1] ?? accent;
  const bgMix = moodId === 'sepia-archival' ? 0.36 : 0.26;
  const bgTopBase = moodId === 'sepia-archival' ? desaturateHex(palette.bgTop, 0.25) : palette.bgTop;
  const bgBotBase = moodId === 'sepia-archival' ? desaturateHex(palette.bgBottom, 0.25) : palette.bgBottom;
  const solidBase = moodId === 'sepia-archival' ? desaturateHex(palette.solidFill, 0.25) : palette.solidFill;

  return {
    ...palette,
    bgTop: lerpColorHex(bgTopBase, anchor, bgMix),
    bgBottom: lerpColorHex(bgBotBase, anchor, bgMix * 0.9),
    solidFill: lerpColorHex(solidBase, anchor, bgMix * 0.6),
    solidStroke: lerpColorHex(palette.solidStroke, accent, 0.45),
    accent,
    player: lerpColorHex(palette.player, accent, 0.72),
    playerGlow: lerpColorHex(palette.playerGlow, accent, 0.65),
    enemy: danger,
    enemyGlow: lerpColorHex(danger, 0xffffff, 0.25),
    hazard: danger,
    hazardGlow: lerpColorHex(danger, 0xffd166, 0.28),
    pickupGold: secondary,
    pickupCyan: safe,
    projectile: lerpColorHex(palette.projectile, accent, 0.5),
  };
}

export function getPalette2DForArtStyle(
  artStyle: ArtStyleId,
  lightingMood?: LightingMoodId,
  colorPaletteMood?: ColorPaletteMoodId,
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

  return applyColorPaletteMood2D(
    {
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
    },
    colorPaletteMood,
  );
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
