/**
 * Comprehensive Art Direction Recipe Catalog (`ART_STYLE_IDS`, 39 styles).
 * Single source of truth for `@engine`, `shell.ts`, `@engine/2d`, `@engine/3d`, and `tools/new-game.mjs`.
 * Pure TypeScript data — zero DOM or Three.js imports.
 */

import type { ShellThemeOverrides, VisualPresetId } from './types.ts';

export const ART_STYLE_IDS = [
  'neon-cyber', 'sunny-stylized', 'retro-crt', 'tactical-clean', 'orbital-hdr',
  'pixel-8bit', 'pixel-16bit', 'hand-painted-parchment', 'watercolor-storybook', 'ink-cel-manga',
  'dark-gothic', 'cozy-pastel', 'tabletop-wood', 'noir-monochrome', 'synthwave-vapor',
  'voxel-blocky', 'lowpoly-clay', 'sci-fi-industrial', 'isometric-diorama', 'minimalist-bauhaus',
  'ukiyo-woodblock', 'papercraft-origami', 'stained-glass', 'monochrome-1bit', 'retro-gb-4shade',
  'lowpoly-ps1', 'comic-halftone', 'rubberhose-1930s', 'sumi-e-wash', 'art-deco-gilded',
  'blueprint-schematic', 'chalkboard-sketch', 'bioluminescent-abyss', 'botanical-herbarium', 'embroidered-textile',
  'mosaic-byzantine', 'steampunk-brass', 'analog-vhs', 'custom',
] as const;

export type ArtStyleId = (typeof ART_STYLE_IDS)[number];
export type ArtTypographyKind = 'sans' | 'mono' | 'serif' | 'rounded' | 'display';
export type ArtSurfaceKind =
  | 'parchment' | 'wood' | 'stone' | 'linen' | 'water' | 'pixel-dither'
  | 'halftone' | 'blueprint' | 'chalk' | 'mosaic' | 'woven-felt';
export type ArtTerrain2DKind =
  | 'meadow-grass' | 'cobblestone' | 'dark-metal-deck' | 'desert-sand' | 'deep-space-nebula'
  | 'wood-planks' | 'water-ripples' | 'snow-ice' | 'paper-grain'
  | 'halftone-paper' | 'blueprint-grid' | 'mosaic-tile' | 'woven-fabric' | 'brass-rivets' | 'dither-matrix';
export type ArtPbrGroundKind =
  | 'panel-armor' | 'weathered-basalt' | 'verdant-terrain' | 'brushed-alloy' | 'energy-shield'
  | 'wood-planks' | 'stone-masonry' | 'snow-ice' | 'volcanic-rock'
  | 'terracotta-clay' | 'ceramic-mosaic' | 'riveted-brass' | 'woven-textile' | 'drafting-grid';
export type ArtBackdropPresetId =
  | 'twilight-sky' | 'deep-nebula' | 'parchment-map' | 'forest-canopy' | 'gothic-cathedral'
  | 'synthwave-horizon' | 'abyssal-ocean' | 'watercolor-meadow' | 'art-deco-sunburst'
  | 'sumi-ink-mountains' | 'blueprint-grid' | 'halftone-comic' | 'chalkboard-slate' | 'desert-mosaic';
export type ArtOutlineStyle = 'none' | 'ink' | 'chalk' | 'stitch' | 'grout' | 'gold' | 'drafting';

export interface ArtOutlineHint {
  readonly widthPx: number;
  readonly style: ArtOutlineStyle;
}

export interface ArtPalette2DRecipe {
  readonly bgTop: number;
  readonly bgBottom: number;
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
  readonly vignette: number;
  readonly scanlines: number;
}

/** Plain-data mirror of Partial<Preset3DConfig> so @engine stays Three.js-free. */
export interface ArtPreset3DOverrides {
  readonly bgHex?: number;
  readonly fogHex?: number;
  readonly fogDensity?: number;
  readonly zenithHex?: number;
  readonly horizonHex?: number;
  readonly solarGlowHex?: number;
  readonly nadirHex?: number;
  readonly hemiSkyHex?: number;
  readonly hemiGroundHex?: number;
  readonly hemiIntensity?: number;
  readonly keyHex?: number;
  readonly keyIntensity?: number;
  readonly rimHex?: number;
  readonly rimIntensity?: number;
  readonly starCount?: number;
  readonly starOpacity?: number;
  readonly groundKind?: ArtPbrGroundKind;
  readonly groundBaseHex?: number;
  readonly groundAccentHex?: number;
  readonly horizonHexAccent?: number;
  readonly hasPlanetaryBody?: boolean;
  readonly bloomStrength?: number;
  readonly bloomThreshold?: number;
  readonly exposure?: number;
}

export interface ArtStyleRecipe {
  readonly id: ArtStyleId;
  readonly label: string;
  readonly basePreset: VisualPresetId;
  readonly preferCanvas2d: boolean;
  readonly pixelArt: boolean;
  readonly bloomStrength: number;
  readonly bloomThreshold: number;
  readonly surfaceKind: ArtSurfaceKind;
  readonly terrain2dKind: ArtTerrain2DKind;
  readonly pbrGroundKind: ArtPbrGroundKind;
  readonly backdropPreset: ArtBackdropPresetId;
  readonly outlineHint: ArtOutlineHint;
  readonly grainAmount: number;
  readonly ditherSteps: 0 | 2 | 4 | 32;
  readonly typography: ArtTypographyKind;
  readonly themeOverrides: ShellThemeOverrides;
  readonly palette2d: ArtPalette2DRecipe;
  readonly preset3dOverrides: ArtPreset3DOverrides;
}

export const ART_FONT_STACKS: Readonly<Record<ArtTypographyKind, string>> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
  mono: 'ui-monospace, "Cascadia Mono", "Consolas", "PingFang SC", "Microsoft YaHei", monospace',
  serif: 'Georgia, "Times New Roman", "Songti SC", "Noto Serif SC", "SimSun", serif',
  rounded: 'ui-rounded, "SF Pro Rounded", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  display: '"Trebuchet MS", "Arial Black", Impact, "PingFang SC", "Microsoft YaHei", sans-serif',
};

const ART_STYLE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(ART_STYLE_IDS);

export function isArtStyleId(value: string | undefined | null): value is ArtStyleId {
  return typeof value === 'string' && ART_STYLE_SET.has(value);
}

interface CompactArtDef {
  readonly label: string;
  readonly basePreset: VisualPresetId;
  readonly preferCanvas2d: boolean;
  readonly pixelArt: boolean;
  readonly bloomStrength: number;
  readonly bloomThreshold: number;
  readonly surfaceKind: ArtSurfaceKind;
  readonly terrain2dKind: ArtTerrain2DKind;
  readonly pbrGroundKind: ArtPbrGroundKind;
  readonly backdropPreset?: ArtBackdropPresetId;
  readonly outlineHint?: ArtOutlineHint;
  readonly grainAmount?: number;
  readonly ditherSteps?: 0 | 2 | 4 | 32;
  readonly typography: ArtTypographyKind;
  readonly theme: ShellThemeOverrides;
  readonly p2: readonly [number, number, number, number, number, number, number, number, number, string, string, number, number];
  readonly p3: ArtPreset3DOverrides;
}

const DEFAULT_OUTLINE_NONE: ArtOutlineHint = { widthPx: 0, style: 'none' };

function defaultBackdropFor(d: CompactArtDef): ArtBackdropPresetId {
  if (d.terrain2dKind === 'deep-space-nebula') return 'deep-nebula';
  if (d.terrain2dKind === 'blueprint-grid') return 'blueprint-grid';
  if (d.terrain2dKind === 'halftone-paper') return 'halftone-comic';
  if (d.terrain2dKind === 'water-ripples') return 'abyssal-ocean';
  if (d.terrain2dKind === 'paper-grain') return 'parchment-map';
  if (d.terrain2dKind === 'meadow-grass') return 'watercolor-meadow';
  if (d.terrain2dKind === 'desert-sand' || d.terrain2dKind === 'mosaic-tile') return 'desert-mosaic';
  return 'twilight-sky';
}

function buildRecipe(id: ArtStyleId, d: CompactArtDef): ArtStyleRecipe {
  const [bgTop, bgBottom, accent, player, enemy, pickupGold, solidFill, solidStroke, hazard, textPrimary, textMuted, vignette, scanlines] = d.p2;
  return {
    id,
    label: d.label,
    basePreset: d.basePreset,
    preferCanvas2d: d.preferCanvas2d,
    pixelArt: d.pixelArt,
    bloomStrength: d.bloomStrength,
    bloomThreshold: d.bloomThreshold,
    surfaceKind: d.surfaceKind,
    terrain2dKind: d.terrain2dKind,
    pbrGroundKind: d.pbrGroundKind,
    backdropPreset: d.backdropPreset ?? defaultBackdropFor(d),
    outlineHint: d.outlineHint ?? (d.pixelArt ? { widthPx: 1, style: 'ink' } : DEFAULT_OUTLINE_NONE),
    grainAmount: d.grainAmount ?? 0,
    ditherSteps: d.ditherSteps ?? 0,
    typography: d.typography,
    themeOverrides: { font: ART_FONT_STACKS[d.typography], ...d.theme },
    palette2d: {
      bgTop, bgBottom, accent, player, playerGlow: player, enemy, enemyGlow: enemy,
      pickupGold, pickupCyan: accent, solidFill, solidStroke, hazard, hazardGlow: hazard,
      projectile: pickupGold, textPrimary, textMuted, vignette, scanlines,
    },
    preset3dOverrides: {
      groundKind: d.pbrGroundKind,
      bloomStrength: d.bloomStrength,
      bloomThreshold: d.bloomThreshold,
      ...d.p3,
    },
  };
}

const RAW_ART: Readonly<Record<ArtStyleId, CompactArtDef>> = {
  'neon-cyber': {
    label: 'Neon Cyber', basePreset: 'neon-cyber', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.24, bloomThreshold: 0.89, surfaceKind: 'pixel-dither', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'panel-armor',
    backdropPreset: 'synthwave-horizon', grainAmount: 0.02, typography: 'sans',
    theme: { accent: '#00f0ff', accent2: '#ff2a85', accentInk: '#03131d', surface: 'rgba(10,15,30,0.84)', radius: '16px' },
    p2: [0x060818, 0x120928, 0xff2a85, 0x00f0ff, 0xff2a6d, 0xffd166, 0x1e293b, 0x38bdf8, 0xff5a1f, '#f8fafc', '#94a3b8', 0.38, 0.0],
    p3: { bgHex: 0x070a1c, fogHex: 0x120b28, zenithHex: 0x07091b, horizonHex: 0x261347, hasPlanetaryBody: true, starCount: 520 },
  },
  'sunny-stylized': {
    label: 'Sunny Stylized', basePreset: 'sunny-stylized', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.16, bloomThreshold: 0.94, surfaceKind: 'linen', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain', typography: 'rounded',
    theme: { accent: '#ffb703', accent2: '#38bdf8', accentInk: '#1c1100', radius: '20px' },
    p2: [0x173766, 0x265d9c, 0xffb703, 0x4ef06a, 0xff4d6d, 0xffd166, 0x2d6a4f, 0x95d5b2, 0xf77f00, '#ffffff', '#cbd5e1', 0.18, 0.0],
    p3: { bgHex: 0x62b6f7, fogHex: 0x8cc9f7, zenithHex: 0x3b8ed6, horizonHex: 0xbde0fe, groundBaseHex: 0x4d9a4a, starCount: 0 },
  },
  'retro-crt': {
    label: 'Retro CRT', basePreset: 'retro-crt', preferCanvas2d: false, pixelArt: true,
    bloomStrength: 0.22, bloomThreshold: 0.90, surfaceKind: 'pixel-dither', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'deep-nebula', outlineHint: DEFAULT_OUTLINE_NONE, grainAmount: 0.08, ditherSteps: 32, typography: 'mono',
    theme: { accent: '#39ff88', accent2: '#ffcc33', accentInk: '#03190c', radius: '6px', radiusSm: '4px' },
    p2: [0x040c08, 0x0a1912, 0x39ff14, 0x4dff88, 0xff4422, 0xffcc33, 0x112b1c, 0x39ff88, 0xff6600, '#d8ffe4', '#6ee7a8', 0.44, 0.30],
    p3: { bgHex: 0x05110a, fogHex: 0x092014, zenithHex: 0x030c07, horizonHex: 0x103520, starCount: 240 },
  },
  'tactical-clean': {
    label: 'Tactical Clean', basePreset: 'tactical-clean', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.16, bloomThreshold: 0.93, surfaceKind: 'stone', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'panel-armor',
    backdropPreset: 'blueprint-grid', typography: 'sans',
    theme: { accent: '#ff8a2b', accent2: '#38bdf8', accentInk: '#170a00', surface: 'rgba(16,21,28,0.88)', radius: '8px' },
    p2: [0x0c1219, 0x16212e, 0x38bdf8, 0x38bdf8, 0xef4444, 0xf59e0b, 0x243447, 0x64748b, 0xf97316, '#f1f5f9', '#94a3b8', 0.22, 0.0],
    p3: { bgHex: 0x101720, fogHex: 0x17212e, zenithHex: 0x0e151e, horizonHex: 0x243447, starCount: 0 },
  },
  'orbital-hdr': {
    label: 'Orbital HDR', basePreset: 'orbital-hdr', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.24, bloomThreshold: 0.88, surfaceKind: 'stone', terrain2dKind: 'deep-space-nebula', pbrGroundKind: 'weathered-basalt', typography: 'sans',
    theme: { accent: '#7dd3fc', accent2: '#fbbf24', accentInk: '#061524', radius: '12px' },
    p2: [0x03050c, 0x091026, 0x6366f1, 0x5eeeff, 0xff3358, 0xfbbf24, 0x1e293b, 0x60a5fa, 0xf97316, '#f8fafc', '#94a3b8', 0.34, 0.0],
    p3: { bgHex: 0x030612, fogHex: 0x070d20, starCount: 920, hasPlanetaryBody: true },
  },
  'pixel-8bit': {
    label: '8-Bit Pixel', basePreset: 'retro-crt', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'cobblestone', pbrGroundKind: 'weathered-basalt',
    ditherSteps: 4, typography: 'mono',
    theme: { accent: '#ffd83d', accent2: '#ff4f4f', accentInk: '#120c00', surface: 'rgba(18,14,30,0.94)', surfaceStrong: 'rgba(14,10,24,0.98)', glow: 'none', radius: '2px', radiusSm: '2px' },
    p2: [0x141020, 0x221c35, 0xff5555, 0x55ccff, 0xff4466, 0xffd83d, 0x3b2f5e, 0x9988cc, 0xff7722, '#ffffff', '#b8b0d0', 0.12, 0.0],
    p3: { bgHex: 0x181328, fogHex: 0x241d3a, zenithHex: 0x141020, horizonHex: 0x352a54, starCount: 0, exposure: 1.0 },
  },
  'pixel-16bit': {
    label: '16-Bit Pixel', basePreset: 'custom', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain',
    backdropPreset: 'forest-canopy', typography: 'mono',
    theme: { accent: '#f4b41b', accent2: '#3ec1d3', accentInk: '#171002', surface: 'rgba(24,30,52,0.92)', surfaceStrong: 'rgba(19,24,42,0.97)', glow: 'none', radius: '6px', radiusSm: '4px' },
    p2: [0x1b2640, 0x2c3e66, 0xf4a261, 0x4cc9f0, 0xe63946, 0xf4b41b, 0x2a4d5c, 0x8ecae6, 0xf77f00, '#f8fafc', '#a9bbd4', 0.14, 0.0],
    p3: { bgHex: 0x3a86ff, fogHex: 0x5fa8f5, zenithHex: 0x2654a8, horizonHex: 0x8ecae6, groundBaseHex: 0x3f8f4e, starCount: 0 },
  },
  'hand-painted-parchment': {
    label: 'Hand-Painted Parchment', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'terracotta-clay',
    outlineHint: { widthPx: 1.5, style: 'ink' }, grainAmount: 0.08, typography: 'serif',
    theme: { fg: '#2b2016', muted: '#5e4b38', accent: '#9b2c2c', accent2: '#b7791f', accentInk: '#fdf6e3', surface: 'rgba(244,234,213,0.92)', surfaceStrong: 'rgba(239,226,200,0.97)', btnBg: 'rgba(222,205,174,0.95)', border: 'rgba(114,82,48,0.45)', glow: 'none', radius: '6px', radiusSm: '4px' },
    p2: [0xe9dcc2, 0xd5c19e, 0x9b2c2c, 0x2b5876, 0x8b1e24, 0xb7791f, 0xc4ab82, 0x725230, 0xa83226, '#2b2016', '#5e4b38', 0.16, 0.0],
    p3: { bgHex: 0xd8c39e, fogHex: 0xd8c39e, fogDensity: 0.008, zenithHex: 0xcab086, horizonHex: 0xe9dcc2, groundBaseHex: 0xb89c72, starCount: 0 },
  },
  'watercolor-storybook': {
    label: 'Watercolor Storybook', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'linen', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain',
    outlineHint: { widthPx: 1, style: 'ink' }, grainAmount: 0.06, typography: 'serif',
    theme: { fg: '#23312e', muted: '#4d625d', accent: '#d97757', accent2: '#4f8a7b', accentInk: '#fffaf5', surface: 'rgba(245,242,235,0.90)', surfaceStrong: 'rgba(248,245,238,0.96)', btnBg: 'rgba(229,235,227,0.95)', border: 'rgba(79,138,123,0.38)', glow: 'none', radius: '18px' },
    p2: [0xdbe9e1, 0xbfd6d9, 0xd97757, 0x3d7a68, 0xc85555, 0xe2a93b, 0x99b8a9, 0x4f7364, 0xd9664a, '#23312e', '#4d625d', 0.12, 0.0],
    p3: { bgHex: 0xc4dfe6, fogHex: 0xd3e6ea, zenithHex: 0x9bc4cf, horizonHex: 0xe6f0ec, groundBaseHex: 0x6a9975, starCount: 0 },
  },
  'ink-cel-manga': {
    label: 'Ink & Cel Manga', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'halftone-paper', pbrGroundKind: 'terracotta-clay',
    outlineHint: { widthPx: 2.2, style: 'ink' }, grainAmount: 0.04, typography: 'display',
    theme: { fg: '#111111', muted: '#44403c', accent: '#e11d48', accent2: '#111111', accentInk: '#ffffff', surface: 'rgba(250,247,240,0.95)', surfaceStrong: 'rgba(255,253,248,0.98)', btnBg: '#f5efe2', border: '#111111', glow: 'none', radius: '4px', radiusSm: '2px' },
    p2: [0xf4efe6, 0xe4dac9, 0xe11d48, 0x1d4ed8, 0xbe123c, 0xd97706, 0xd6cfc2, 0x111111, 0xe11d48, '#111111', '#44403c', 0.10, 0.0],
    p3: { bgHex: 0xede6d6, fogHex: 0xe6decc, zenithHex: 0xdfd5c0, horizonHex: 0xf7f2e8, rimHex: 0x1f2937, groundBaseHex: 0xc9bfa9, starCount: 0 },
  },
  'dark-gothic': {
    label: 'Dark Gothic', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.14, bloomThreshold: 0.92, surfaceKind: 'stone', terrain2dKind: 'cobblestone', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'gothic-cathedral', grainAmount: 0.06, typography: 'serif',
    theme: { accent: '#d4a359', accent2: '#b91c1c', accentInk: '#160d06', fg: '#f3ead8', muted: '#b5a692', surface: 'rgba(18,13,22,0.88)', border: 'rgba(212,163,89,0.42)', radius: '4px' },
    p2: [0x0b0910, 0x1b1221, 0xc81e3a, 0xd6b87c, 0xb91c1c, 0xeab308, 0x261d2e, 0x7c5e3a, 0xdc2626, '#f3ead8', '#b5a692', 0.48, 0.0],
    p3: { bgHex: 0x130e1d, fogHex: 0x1c1226, zenithHex: 0x0b0812, horizonHex: 0x2a182e, rimHex: 0x9f1239, groundBaseHex: 0x1c1924, starCount: 160 },
  },
  'cozy-pastel': {
    label: 'Cozy Pastel', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'linen', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain',
    grainAmount: 0.03, typography: 'rounded',
    theme: { fg: '#3d2c2e', muted: '#735d61', accent: '#f28482', accent2: '#84a59d', accentInk: '#ffffff', surface: 'rgba(255,249,243,0.92)', surfaceStrong: 'rgba(255,250,245,0.97)', btnBg: '#f6e7dc', border: 'rgba(242,132,130,0.38)', glow: 'none', radius: '22px' },
    p2: [0xf7e8dc, 0xe8d8e8, 0xf28482, 0x52b788, 0xe07a5f, 0xf6bd60, 0xe8d4c8, 0xb5838d, 0xe07a5f, '#3d2c2e', '#735d61', 0.08, 0.0],
    p3: { bgHex: 0xf8d8c8, fogHex: 0xf6dfd4, zenithHex: 0xf4c4b4, horizonHex: 0xfff0e6, groundBaseHex: 0x7eb894, starCount: 0 },
  },
  'tabletop-wood': {
    label: 'Tabletop Wood & Felt', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'wood', terrain2dKind: 'wood-planks', pbrGroundKind: 'wood-planks',
    backdropPreset: 'parchment-map', outlineHint: { widthPx: 1, style: 'gold' }, grainAmount: 0.05, typography: 'serif',
    theme: { accent: '#d4a03e', accent2: '#2e7d5b', accentInk: '#1e1306', fg: '#f7f1e3', muted: '#cbbba0', surface: 'rgba(46,29,18,0.90)', surfaceStrong: 'rgba(38,23,14,0.96)', btnBg: 'rgba(66,42,26,0.95)', border: 'rgba(212,160,62,0.48)', glow: 'none', radius: '10px' },
    p2: [0x233b2e, 0x182b21, 0xd4a03e, 0xf5efe0, 0xc0392b, 0xe5b84b, 0x422a1a, 0xd4a03e, 0xc0392b, '#f7f1e3', '#cbbba0', 0.24, 0.0],
    p3: { bgHex: 0x261a12, fogHex: 0x2c1e15, keyHex: 0xffe8c8, groundBaseHex: 0x244735, starCount: 0 },
  },
  'noir-monochrome': {
    label: 'Noir Monochrome', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.08, bloomThreshold: 0.94, surfaceKind: 'stone', terrain2dKind: 'cobblestone', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'gothic-cathedral', outlineHint: { widthPx: 1.5, style: 'ink' }, grainAmount: 0.14, typography: 'serif',
    theme: { accent: '#dc2626', accent2: '#e2e8f0', accentInk: '#ffffff', fg: '#f3f4f6', muted: '#9ca3af', surface: 'rgba(12,13,16,0.88)', border: 'rgba(229,231,235,0.34)', radius: '2px' },
    p2: [0x0b0c0e, 0x1c1e24, 0xdc2626, 0xf1f5f9, 0xb91c1c, 0xe2e8f0, 0x272a30, 0x9ca3af, 0xdc2626, '#f3f4f6', '#9ca3af', 0.56, 0.0],
    p3: { bgHex: 0x111317, fogHex: 0x161920, keyHex: 0xf8fafc, groundBaseHex: 0x22252b, starCount: 0 },
  },
  'synthwave-vapor': {
    label: 'Synthwave Outrun', basePreset: 'neon-cyber', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.25, bloomThreshold: 0.88, surfaceKind: 'pixel-dither', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'panel-armor',
    backdropPreset: 'synthwave-horizon', grainAmount: 0.04, typography: 'display',
    theme: { accent: '#ff6ec7', accent2: '#ffbe0b', accentInk: '#160424', surface: 'rgba(24,8,48,0.84)', border: 'rgba(255,110,199,0.45)', radius: '12px' },
    p2: [0x120428, 0x3b0764, 0xff6ec7, 0x00f5d4, 0xff2a6d, 0xffbe0b, 0x2b1055, 0xff6ec7, 0xff5400, '#fff1fc', '#d8b4fe', 0.36, 0.08],
    p3: { bgHex: 0x16052e, fogHex: 0x3b0d59, zenithHex: 0x110324, horizonHex: 0xff4d9e, solarGlowHex: 0xffbe0b, hasPlanetaryBody: true, starCount: 420 },
  },
  'voxel-blocky': {
    label: 'Voxel Blocky', basePreset: 'sunny-stylized', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.08, bloomThreshold: 0.95, surfaceKind: 'pixel-dither', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain',
    backdropPreset: 'forest-canopy', typography: 'mono',
    theme: { accent: '#ff9f1c', accent2: '#2ec4b6', accentInk: '#1b1102', surface: 'rgba(24,36,54,0.88)', radius: '4px', radiusSm: '2px' },
    p2: [0x4ea8de, 0x72efdd, 0xff9f1c, 0x2ec4b6, 0xe71d36, 0xffbf69, 0x3a6b35, 0x8ac926, 0xe71d36, '#ffffff', '#dbeafe', 0.10, 0.0],
    p3: { bgHex: 0x6ec1f8, fogHex: 0x93d4fb, zenithHex: 0x3b9ae1, horizonHex: 0xbde4ff, groundBaseHex: 0x4c9a3d, starCount: 0 },
  },
  'lowpoly-clay': {
    label: 'Low-Poly Clay', basePreset: 'sunny-stylized', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.06, bloomThreshold: 0.96, surfaceKind: 'linen', terrain2dKind: 'desert-sand', pbrGroundKind: 'terracotta-clay',
    grainAmount: 0.05, typography: 'rounded',
    theme: { accent: '#e76f51', accent2: '#2a9d8f', accentInk: '#fffaf5', fg: '#2b2420', muted: '#66564c', surface: 'rgba(248,240,229,0.92)', surfaceStrong: 'rgba(252,246,238,0.97)', btnBg: '#efe1cf', radius: '18px' },
    p2: [0xe9c89b, 0xd69f7e, 0x2a9d8f, 0xe76f51, 0x6d597a, 0xf4a261, 0xc99672, 0x8c5a3c, 0xd62828, '#2b2420', '#66564c', 0.14, 0.0],
    p3: { bgHex: 0xf1d5b1, fogHex: 0xebd0ad, keyHex: 0xfff1dc, groundBaseHex: 0xd4a373, starCount: 0 },
  },
  'sci-fi-industrial': {
    label: 'Sci-Fi Industrial', basePreset: 'tactical-clean', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.18, bloomThreshold: 0.91, surfaceKind: 'stone', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'brushed-alloy',
    backdropPreset: 'blueprint-grid', grainAmount: 0.04, typography: 'mono',
    theme: { accent: '#f59e0b', accent2: '#22d3ee', accentInk: '#171002', surface: 'rgba(18,22,27,0.88)', border: 'rgba(245,158,11,0.42)', radius: '4px' },
    p2: [0x11161b, 0x1d252c, 0xf59e0b, 0x22d3ee, 0xef4444, 0xfbbf24, 0x2b343e, 0x64748b, 0xf97316, '#f8fafc', '#94a3b8', 0.28, 0.0],
    p3: { bgHex: 0x131920, fogHex: 0x1c252e, keyHex: 0xffe4b5, groundBaseHex: 0x2b343e, starCount: 0 },
  },
  'isometric-diorama': {
    label: 'Isometric Diorama', basePreset: 'sunny-stylized', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.12, bloomThreshold: 0.94, surfaceKind: 'stone', terrain2dKind: 'cobblestone', pbrGroundKind: 'verdant-terrain',
    grainAmount: 0.02, typography: 'sans',
    theme: { accent: '#e9c46a', accent2: '#48cae4', accentInk: '#1b1606', surface: 'rgba(22,34,52,0.86)', border: 'rgba(233,196,106,0.40)', radius: '14px' },
    p2: [0x1d3557, 0x457b9d, 0xe9c46a, 0x2a9d8f, 0xe76f51, 0xf4a261, 0x355070, 0x8ecae6, 0xe63946, '#f1faee', '#a8dadc', 0.20, 0.0],
    p3: { bgHex: 0x90c2e7, fogHex: 0xaad2ee, zenithHex: 0x4a89bd, horizonHex: 0xd0e7f7, groundBaseHex: 0x557a65, starCount: 0 },
  },
  'minimalist-bauhaus': {
    label: 'Minimalist Bauhaus', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'linen', terrain2dKind: 'blueprint-grid', pbrGroundKind: 'drafting-grid',
    outlineHint: { widthPx: 1.5, style: 'drafting' }, typography: 'sans',
    theme: { fg: '#141414', muted: '#525252', accent: '#d62828', accent2: '#1d4ed8', accentInk: '#ffffff', surface: 'rgba(247,244,238,0.95)', surfaceStrong: 'rgba(255,253,249,0.98)', btnBg: '#ebe6dc', border: '#141414', glow: 'none', radius: '0px', radiusSm: '0px' },
    p2: [0xf2efe9, 0xe6e1d6, 0xd62828, 0x1d3557, 0xe63946, 0xf4b41b, 0xd9d2c5, 0x141414, 0xd62828, '#141414', '#525252', 0.06, 0.0],
    p3: { bgHex: 0xe8e3d9, fogHex: 0xe8e3d9, fogDensity: 0.004, zenithHex: 0xdfd8cc, horizonHex: 0xf4f0e8, groundBaseHex: 0xd9d2c5, starCount: 0 },
  },
  'ukiyo-woodblock': {
    label: 'Ukiyo-e Woodblock', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'wood-planks',
    backdropPreset: 'sumi-ink-mountains', outlineHint: { widthPx: 2, style: 'ink' }, grainAmount: 0.09, typography: 'serif',
    theme: { fg: '#1e2430', muted: '#546175', accent: '#c93a2b', accent2: '#1f4e79', accentInk: '#fdf8ee', surface: 'rgba(244,236,216,0.94)', surfaceStrong: 'rgba(250,244,228,0.98)', btnBg: '#e7dac0', border: 'rgba(31,78,121,0.48)', glow: 'none', radius: '4px' },
    p2: [0xf1e8d2, 0xd9cdb2, 0xc93a2b, 0x1f4e79, 0xc93a2b, 0xd99b26, 0x2f4858, 0x1e2430, 0xb83227, '#1e2430', '#546175', 0.14, 0.0],
    p3: { bgHex: 0xeadfc7, fogHex: 0xdfd2b6, keyHex: 0xfff5e0, groundBaseHex: 0x2c4b66, starCount: 0 },
  },
  'papercraft-origami': {
    label: 'Papercraft Origami', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'linen', terrain2dKind: 'meadow-grass', pbrGroundKind: 'verdant-terrain',
    grainAmount: 0.07, typography: 'rounded',
    theme: { fg: '#262934', muted: '#5e6577', accent: '#e76f51', accent2: '#2a9d8f', accentInk: '#ffffff', surface: 'rgba(252,248,240,0.94)', surfaceStrong: 'rgba(255,252,246,0.98)', btnBg: '#efe7d8', border: 'rgba(42,157,143,0.40)', glow: 'none', radius: '6px' },
    p2: [0xf8f3e8, 0xe8dfd0, 0xe76f51, 0x2a9d8f, 0xd64550, 0xe9c46a, 0xd8cfc0, 0x264653, 0xe76f51, '#262934', '#5e6577', 0.10, 0.0],
    p3: { bgHex: 0xf4ede0, fogHex: 0xede4d4, keyHex: 0xfffaf0, groundBaseHex: 0x76b39d, starCount: 0 },
  },
  'stained-glass': {
    label: 'Luminous Stained Glass', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.16, bloomThreshold: 0.91, surfaceKind: 'stone', terrain2dKind: 'cobblestone', pbrGroundKind: 'stone-masonry',
    backdropPreset: 'gothic-cathedral', outlineHint: { widthPx: 2.2, style: 'grout' }, grainAmount: 0.03, typography: 'serif',
    theme: { fg: '#fef3c7', muted: '#cbd5e1', accent: '#f59e0b', accent2: '#38bdf8', accentInk: '#140c02', surface: 'rgba(15,12,26,0.90)', surfaceStrong: 'rgba(10,8,20,0.96)', btnBg: 'rgba(28,22,48,0.94)', border: 'rgba(245,158,11,0.52)', radius: '6px' },
    p2: [0x0c0918, 0x1d1433, 0xf59e0b, 0x38bdf8, 0xe11d48, 0xfbbf24, 0x1f1936, 0x090710, 0xf43f5e, '#fef3c7', '#cbd5e1', 0.34, 0.0],
    p3: { bgHex: 0x0f0b1e, fogHex: 0x1b1432, keyHex: 0xfde68a, rimHex: 0x38bdf8, groundBaseHex: 0x1d1633, starCount: 160 },
  },
  'monochrome-1bit': {
    label: 'Monochrome 1-Bit Dither', basePreset: 'custom', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'dither-matrix', pbrGroundKind: 'drafting-grid',
    backdropPreset: 'halftone-comic', outlineHint: { widthPx: 2, style: 'ink' }, grainAmount: 0, ditherSteps: 2, typography: 'mono',
    theme: { fg: '#f4f1ea', muted: '#b8b3a8', accent: '#f4f1ea', accent2: '#d6d1c4', accentInk: '#141311', surface: 'rgba(20,19,17,0.96)', surfaceStrong: '#141311', btnBg: '#22201d', border: '#f4f1ea', glow: 'none', radius: '0px', radiusSm: '0px' },
    p2: [0x141311, 0x1e1c18, 0xf4f1ea, 0xf4f1ea, 0xd6d1c4, 0xf4f1ea, 0x2c2924, 0xf4f1ea, 0xe8e4db, '#f4f1ea', '#b8b3a8', 0.14, 0.0],
    p3: { bgHex: 0x141311, fogHex: 0x1c1a17, keyHex: 0xf4f1ea, groundBaseHex: 0x262420, starCount: 0, exposure: 1.0 },
  },
  'retro-gb-4shade': {
    label: 'Handheld 4-Shade Olive', basePreset: 'retro-crt', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'dither-matrix', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'twilight-sky', outlineHint: { widthPx: 1, style: 'ink' }, grainAmount: 0.04, ditherSteps: 4, typography: 'mono',
    theme: { fg: '#0f380f', muted: '#306230', accent: '#0f380f', accent2: '#306230', accentInk: '#9bbc0f', surface: 'rgba(155,188,15,0.95)', surfaceStrong: '#9bbc0f', btnBg: '#8bac0f', border: '#0f380f', glow: 'none', radius: '2px', radiusSm: '2px' },
    p2: [0x9bbc0f, 0x8bac0f, 0x306230, 0x0f380f, 0x306230, 0x0f380f, 0x8bac0f, 0x0f380f, 0x0f380f, '#0f380f', '#306230', 0.10, 0.06],
    p3: { bgHex: 0x8bac0f, fogHex: 0x8bac0f, keyHex: 0x9bbc0f, groundBaseHex: 0x306230, starCount: 0, exposure: 0.96 },
  },
  'lowpoly-ps1': {
    label: 'Low-Poly 32-Bit PS1', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.08, bloomThreshold: 0.94, surfaceKind: 'pixel-dither', terrain2dKind: 'cobblestone', pbrGroundKind: 'stone-masonry',
    backdropPreset: 'twilight-sky', grainAmount: 0.08, ditherSteps: 32, typography: 'mono',
    theme: { fg: '#e7edf5', muted: '#98a6b8', accent: '#ff9e3d', accent2: '#4cc9f0', accentInk: '#16110a', surface: 'rgba(24,28,40,0.92)', border: 'rgba(152,166,184,0.45)', radius: '2px', radiusSm: '2px' },
    p2: [0x1c2233, 0x2f3b52, 0xff9e3d, 0x4cc9f0, 0xe63946, 0xffd166, 0x3c475c, 0x8d99ae, 0xf77f00, '#e7edf5', '#98a6b8', 0.26, 0.04],
    p3: { bgHex: 0x232b3e, fogHex: 0x2f3b52, fogDensity: 0.011, keyHex: 0xf4e8d1, groundBaseHex: 0x4a5568, starCount: 80, exposure: 0.98 },
  },
  'comic-halftone': {
    label: 'Silver-Age Comic Halftone', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'halftone', terrain2dKind: 'halftone-paper', pbrGroundKind: 'terracotta-clay',
    backdropPreset: 'halftone-comic', outlineHint: { widthPx: 2.5, style: 'ink' }, grainAmount: 0.06, typography: 'display',
    theme: { fg: '#141414', muted: '#47433b', accent: '#e63946', accent2: '#ffb703', accentInk: '#ffffff', surface: 'rgba(255,250,235,0.96)', surfaceStrong: '#fffaf0', btnBg: '#fde68a', border: '#141414', glow: 'none', radius: '2px', radiusSm: '0px' },
    p2: [0xfff6dd, 0xf5e3b3, 0xe63946, 0x1d4ed8, 0xd62828, 0xffb703, 0xf1d592, 0x141414, 0xe63946, '#141414', '#47433b', 0.08, 0.0],
    p3: { bgHex: 0xf7e8c4, fogHex: 0xf1deb0, keyHex: 0xfff8e7, groundBaseHex: 0xe2c78a, starCount: 0 },
  },
  'rubberhose-1930s': {
    label: '1930s Rubberhose Ink', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'wood-planks',
    backdropPreset: 'parchment-map', outlineHint: { widthPx: 2.5, style: 'ink' }, grainAmount: 0.16, typography: 'display',
    theme: { fg: '#1e1915', muted: '#594c41', accent: '#b93829', accent2: '#d49a3a', accentInk: '#fdf7eb', surface: 'rgba(241,230,206,0.95)', surfaceStrong: '#f3e9d2', btnBg: '#e4d3b0', border: '#1e1915', glow: 'none', radius: '14px' },
    p2: [0xefe2c6, 0xd9c59e, 0xb93829, 0x2c4a6b, 0x9b2c2c, 0xd49a3a, 0xcab48c, 0x1e1915, 0xb93829, '#1e1915', '#594c41', 0.24, 0.0],
    p3: { bgHex: 0xe3d1ae, fogHex: 0xd8c39b, keyHex: 0xfff1d6, groundBaseHex: 0xb99e74, starCount: 0 },
  },
  'sumi-e-wash': {
    label: 'Sumi-e Ink Wash', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'stone-masonry',
    backdropPreset: 'sumi-ink-mountains', outlineHint: { widthPx: 1.5, style: 'ink' }, grainAmount: 0.10, typography: 'serif',
    theme: { fg: '#1b1d1f', muted: '#5c6166', accent: '#b83227', accent2: '#3f4a52', accentInk: '#faf7f0', surface: 'rgba(246,242,233,0.93)', surfaceStrong: '#f7f3ea', btnBg: '#e9e3d5', border: 'rgba(27,29,31,0.42)', glow: 'none', radius: '2px' },
    p2: [0xf3eee3, 0xdcd5c7, 0xb83227, 0x1b1d1f, 0x9b2226, 0xc7923a, 0xc9c2b4, 0x2d3135, 0xb83227, '#1b1d1f', '#5c6166', 0.16, 0.0],
    p3: { bgHex: 0xe8e2d5, fogHex: 0xe2dbcc, fogDensity: 0.009, keyHex: 0xfbf8f1, groundBaseHex: 0xb6afa0, starCount: 0 },
  },
  'art-deco-gilded': {
    label: 'Art Deco Gilded', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.16, bloomThreshold: 0.91, surfaceKind: 'stone', terrain2dKind: 'mosaic-tile', pbrGroundKind: 'riveted-brass',
    backdropPreset: 'art-deco-sunburst', outlineHint: { widthPx: 1.5, style: 'gold' }, grainAmount: 0.04, typography: 'display',
    theme: { fg: '#f6ebd4', muted: '#bfb08e', accent: '#d4af37', accent2: '#1b7a68', accentInk: '#120e05', surface: 'rgba(14,20,24,0.90)', surfaceStrong: 'rgba(10,15,18,0.96)', border: 'rgba(212,175,55,0.62)', radius: '2px' },
    p2: [0x0d1519, 0x16262c, 0xd4af37, 0x2ec4b6, 0xc83e4d, 0xf2c94c, 0x1c2f36, 0xd4af37, 0xe63946, '#f6ebd4', '#bfb08e', 0.30, 0.0],
    p3: { bgHex: 0x0e181d, fogHex: 0x16252c, keyHex: 0xffe4a1, rimHex: 0x2ec4b6, groundBaseHex: 0x1c2b30, starCount: 120 },
  },
  'blueprint-schematic': {
    label: 'Cyanotype Blueprint', basePreset: 'tactical-clean', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'blueprint', terrain2dKind: 'blueprint-grid', pbrGroundKind: 'drafting-grid',
    backdropPreset: 'blueprint-grid', outlineHint: { widthPx: 1.5, style: 'drafting' }, grainAmount: 0.05, typography: 'mono',
    theme: { fg: '#eaf4ff', muted: '#9cc5f2', accent: '#ffffff', accent2: '#7dd3fc', accentInk: '#0b2545', surface: 'rgba(11,42,84,0.92)', surfaceStrong: 'rgba(8,33,68,0.97)', btnBg: 'rgba(18,62,120,0.92)', border: 'rgba(234,244,255,0.58)', glow: 'none', radius: '2px' },
    p2: [0x0b2c59, 0x103c78, 0xffffff, 0x7dd3fc, 0xffb703, 0xfef08a, 0x14488a, 0xdbeafe, 0xf97316, '#eaf4ff', '#9cc5f2', 0.18, 0.0],
    p3: { bgHex: 0x0c3061, fogHex: 0x103c78, keyHex: 0xeaf4ff, groundBaseHex: 0x134585, starCount: 0 },
  },
  'chalkboard-sketch': {
    label: 'Chalkboard Slate', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'chalk', terrain2dKind: 'paper-grain', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'chalkboard-slate', outlineHint: { widthPx: 2, style: 'chalk' }, grainAmount: 0.14, typography: 'rounded',
    theme: { fg: '#f4f3ee', muted: '#b8bdb5', accent: '#ffd166', accent2: '#8ecae6', accentInk: '#1b2421', surface: 'rgba(29,39,36,0.92)', surfaceStrong: '#1b2623', btnBg: 'rgba(43,57,52,0.94)', border: 'rgba(244,243,238,0.48)', glow: 'none', radius: '10px' },
    p2: [0x1d2825, 0x263430, 0xffd166, 0x8ecae6, 0xf28482, 0xffe66d, 0x2e3f3a, 0xeae8e1, 0xf28482, '#f4f3ee', '#b8bdb5', 0.22, 0.0],
    p3: { bgHex: 0x1f2b28, fogHex: 0x263430, keyHex: 0xf4f3ee, groundBaseHex: 0x293834, starCount: 0 },
  },
  'bioluminescent-abyss': {
    label: 'Bioluminescent Abyss', basePreset: 'orbital-hdr', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.22, bloomThreshold: 0.89, surfaceKind: 'water', terrain2dKind: 'water-ripples', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'abyssal-ocean', grainAmount: 0.03, typography: 'sans',
    theme: { fg: '#e2fbf9', muted: '#7fc9c4', accent: '#2ef2d6', accent2: '#9b5de5', accentInk: '#03191b', surface: 'rgba(5,20,34,0.88)', border: 'rgba(46,242,214,0.44)', radius: '16px' },
    p2: [0x030e1c, 0x07233b, 0x2ef2d6, 0x48fae0, 0xf15bb5, 0xfee440, 0x0b2d47, 0x2ef2d6, 0xf15bb5, '#e2fbf9', '#7fc9c4', 0.42, 0.0],
    p3: { bgHex: 0x031121, fogHex: 0x062038, fogDensity: 0.008, zenithHex: 0x020a14, horizonHex: 0x0a3754, rimHex: 0x2ef2d6, groundBaseHex: 0x0a2538, starCount: 280 },
  },
  'botanical-herbarium': {
    label: 'Botanical Herbarium', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'verdant-terrain',
    backdropPreset: 'forest-canopy', outlineHint: { widthPx: 1.2, style: 'ink' }, grainAmount: 0.08, typography: 'serif',
    theme: { fg: '#203025', muted: '#526858', accent: '#2f6f4e', accent2: '#c97b36', accentInk: '#f9f6ee', surface: 'rgba(247,243,232,0.94)', surfaceStrong: '#faf6ec', btnBg: '#e7e1cf', border: 'rgba(47,111,78,0.42)', glow: 'none', radius: '8px' },
    p2: [0xf4efe1, 0xe2dbc6, 0x2f6f4e, 0x3b865c, 0xb84a39, 0xd49a3a, 0xd2cab4, 0x355c44, 0xc2543d, '#203025', '#526858', 0.12, 0.0],
    p3: { bgHex: 0xdfeadb, fogHex: 0xd9e6d5, keyHex: 0xfff8e8, groundBaseHex: 0x5c8b62, starCount: 0 },
  },
  'embroidered-textile': {
    label: 'Embroidered Felt & Quilt', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'woven-felt', terrain2dKind: 'woven-fabric', pbrGroundKind: 'woven-textile',
    backdropPreset: 'watercolor-meadow', outlineHint: { widthPx: 2, style: 'stitch' }, grainAmount: 0.10, typography: 'rounded',
    theme: { fg: '#332622', muted: '#6b5750', accent: '#c94c4c', accent2: '#3b7a8c', accentInk: '#fffaf2', surface: 'rgba(249,241,229,0.94)', surfaceStrong: '#fbf4e8', btnBg: '#ecddc7', border: 'rgba(201,76,76,0.46)', glow: 'none', radius: '16px' },
    p2: [0xf3e8d8, 0xe4d4be, 0xc94c4c, 0x3b7a8c, 0xc94c4c, 0xe0a43b, 0xd7c3a8, 0x7c5c4a, 0xd1495b, '#332622', '#6b5750', 0.12, 0.0],
    p3: { bgHex: 0xeee1cc, fogHex: 0xe8d9c2, keyHex: 0xfff6e5, groundBaseHex: 0x769473, starCount: 0 },
  },
  'mosaic-byzantine': {
    label: 'Byzantine Ceramic Mosaic', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0.06, bloomThreshold: 0.95, surfaceKind: 'mosaic', terrain2dKind: 'mosaic-tile', pbrGroundKind: 'ceramic-mosaic',
    backdropPreset: 'desert-mosaic', outlineHint: { widthPx: 1.5, style: 'grout' }, grainAmount: 0.05, typography: 'serif',
    theme: { fg: '#f9f2e2', muted: '#cbbca0', accent: '#e0a43b', accent2: '#2364aa', accentInk: '#1b1407', surface: 'rgba(28,38,62,0.92)', surfaceStrong: 'rgba(21,30,50,0.96)', border: 'rgba(224,164,59,0.58)', radius: '6px' },
    p2: [0x1b3459, 0x2b4d78, 0xe0a43b, 0x3da5d9, 0xc84b31, 0xf2c14e, 0x2a4569, 0xe0a43b, 0xd95d39, '#f9f2e2', '#cbbca0', 0.20, 0.0],
    p3: { bgHex: 0x264268, fogHex: 0x305078, keyHex: 0xffe9ba, groundBaseHex: 0xb8764b, starCount: 0 },
  },
  'steampunk-brass': {
    label: 'Steampunk Riveted Brass', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.14, bloomThreshold: 0.92, surfaceKind: 'wood', terrain2dKind: 'brass-rivets', pbrGroundKind: 'riveted-brass',
    backdropPreset: 'parchment-map', outlineHint: { widthPx: 1.2, style: 'gold' }, grainAmount: 0.06, typography: 'serif',
    theme: { fg: '#f4e8d4', muted: '#bfa98a', accent: '#d98a2b', accent2: '#3fa796', accentInk: '#1c1104', surface: 'rgba(34,24,18,0.92)', surfaceStrong: 'rgba(26,18,13,0.97)', border: 'rgba(217,138,43,0.54)', radius: '6px' },
    p2: [0x1e1611, 0x30231a, 0xd98a2b, 0x4cc9b0, 0xc84b31, 0xf2b749, 0x3d2c20, 0xc98a3c, 0xe05a2b, '#f4e8d4', '#bfa98a', 0.30, 0.0],
    p3: { bgHex: 0x241a13, fogHex: 0x34261c, keyHex: 0xffd79b, rimHex: 0x4cc9b0, groundBaseHex: 0x4a3525, starCount: 0 },
  },
  'analog-vhs': {
    label: 'Analog VHS Magnetic', basePreset: 'retro-crt', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.20, bloomThreshold: 0.90, surfaceKind: 'pixel-dither', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'synthwave-horizon', grainAmount: 0.22, ditherSteps: 32, typography: 'mono',
    theme: { fg: '#ebe6f5', muted: '#a59cb8', accent: '#ff5c8a', accent2: '#4deeea', accentInk: '#140819', surface: 'rgba(18,14,28,0.90)', border: 'rgba(255,92,138,0.44)', radius: '4px' },
    p2: [0x0f0c18, 0x1f1730, 0xff5c8a, 0x4deeea, 0xff4d6d, 0xfee440, 0x261d38, 0x7b6d96, 0xff5400, '#ebe6f5', '#a59cb8', 0.44, 0.24],
    p3: { bgHex: 0x120e1c, fogHex: 0x211833, keyHex: 0xf4dcf8, rimHex: 0x4deeea, groundBaseHex: 0x241c33, starCount: 180 },
  },
  custom: {
    label: 'Custom Style', basePreset: 'custom', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.14, bloomThreshold: 0.92, surfaceKind: 'linen', terrain2dKind: 'dark-metal-deck', pbrGroundKind: 'panel-armor', typography: 'sans',
    theme: {},
    p2: [0x161b26, 0x222938, 0x38bdf8, 0x38bdf8, 0xef4444, 0xf59e0b, 0x2a3346, 0x64748b, 0xf97316, '#f8fafc', '#94a3b8', 0.22, 0.0],
    p3: { bgHex: 0x161b26, fogHex: 0x222938, starCount: 0 },
  },
};

export const ART_STYLE_RECIPES: Readonly<Record<ArtStyleId, ArtStyleRecipe>> = Object.fromEntries(
  ART_STYLE_IDS.map((id) => [id, buildRecipe(id, RAW_ART[id])]),
) as Record<ArtStyleId, ArtStyleRecipe>;

export function getArtStyleRecipe(artStyle?: ArtStyleId | string | null): ArtStyleRecipe {
  if (isArtStyleId(artStyle)) return ART_STYLE_RECIPES[artStyle];
  return ART_STYLE_RECIPES.custom;
}

export function resolveArtThemeOverrides(
  artStyle?: ArtStyleId | string | null,
  explicit?: ShellThemeOverrides,
): ShellThemeOverrides | undefined {
  const art = isArtStyleId(artStyle) ? ART_STYLE_RECIPES[artStyle].themeOverrides : undefined;
  if (!art && !explicit) return undefined;
  return { ...(art ?? {}), ...(explicit ?? {}) };
}
