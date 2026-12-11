/**
 * Comprehensive Art Direction Recipe Catalog (`ART_STYLE_IDS`, 100 styles).
 * Single source of truth for `@engine`, `shell.ts`, `@engine/2d`, `@engine/3d`, and `tools/new-game.mjs`.
 * Pure TypeScript data — zero DOM or Three.js imports.
 */

import { DEFAULT_OUTLINE_NONE, RAW_ART, type CompactArtDef } from './art-recipes-data.ts';
import { RAW_ART_EXT } from './art-recipes-data-ext.ts';
import { RAW_ART_EXT2 } from './art-recipes-data-ext2.ts';
import type { ShellThemeOverrides, VisualPresetId } from './types.ts';

export const ART_STYLE_IDS = [
  'neon-cyber', 'sunny-stylized', 'retro-crt', 'tactical-clean', 'orbital-hdr',
  'pixel-8bit', 'pixel-16bit', 'hand-painted-parchment', 'watercolor-storybook', 'ink-cel-manga',
  'dark-gothic', 'cozy-pastel', 'tabletop-wood', 'noir-monochrome', 'synthwave-vapor',
  'voxel-blocky', 'lowpoly-clay', 'sci-fi-industrial', 'isometric-diorama', 'minimalist-bauhaus',
  'ukiyo-woodblock', 'papercraft-origami', 'stained-glass', 'monochrome-1bit', 'retro-gb-4shade',
  'lowpoly-ps1', 'comic-halftone', 'rubberhose-1930s', 'sumi-e-wash', 'art-deco-gilded',
  'blueprint-schematic', 'chalkboard-sketch', 'bioluminescent-abyss', 'botanical-herbarium', 'embroidered-textile',
  'mosaic-byzantine', 'steampunk-brass', 'analog-vhs',
  'y2k-liquid-chrome', 'risograph-duotone', 'cel-oceanic', 'tarot-occult', 'paper-theater',
  'brutalist-concrete', 'vector-wireframe', 'gouache-storybook', 'kawaii-sticker', 'frosted-glass',
  'isometric-pixel',
  'linocut-woodcut', 'pastel-chalk-soft', 'neon-noir-rain', 'porcelain-delft', 'retro-ega-16',
  'terracotta-fresco', 'hologram-wire', 'alchemy-manuscript',
  'cassette-futurism', 'solarpunk-ceramic', 'zine-collage', 'pico-micro-pixel', 'nordic-tapestry',
  'amber-phosphor-crt', 'obsidian-gold-lacquer',
  'isometric-bauhaus', 'vaporwave-mallsoft', 'copperplate-etching', 'folk-paper-cutout', 'retro-cga-4color',
  'retro-amiga-copper', 'neon-synth-grid', 'pastel-crayon-sketch', 'woodcut-grimoire', 'biolum-coral-reef',
  'cel-comic-noir', 'marble-neoclassical', 'steampunk-blueprint', 'ceramic-kintsugi', 'minimal-zen-sand',
  'cartographic-atlas', 'retro-c64-palette', 'retro-dos-vga', 'claymation-felt-stop', 'cyber-hologram-ui',
  'bauhaus-poster-bold', 'chinese-gongbi-silk', 'persian-miniature-gold', 'mayan-jade-carving', 'art-nouveau-mucha',
  'noir-charcoal-sketch', 'pop-art-screenprint', 'chalk-pastel-twilight', 'neon-arcade-carpet', 'greek-terracotta-vase',
  'nordic-runestone', 'isometric-paper-craft', 'biopunk-chitin-glow', 'pastel-risograph-zine', 'monochrome-manga-tone',
  'custom',
] as const;

export type ArtStyleId = (typeof ART_STYLE_IDS)[number];
export type ArtStyleExtId =
  | 'isometric-bauhaus' | 'vaporwave-mallsoft' | 'copperplate-etching' | 'folk-paper-cutout'
  | 'retro-cga-4color' | 'retro-amiga-copper' | 'neon-synth-grid' | 'pastel-crayon-sketch'
  | 'woodcut-grimoire' | 'biolum-coral-reef' | 'cel-comic-noir' | 'marble-neoclassical'
  | 'steampunk-blueprint' | 'ceramic-kintsugi' | 'minimal-zen-sand';
export type ArtStyleExt2Id =
  | 'cartographic-atlas' | 'retro-c64-palette' | 'retro-dos-vga' | 'claymation-felt-stop'
  | 'cyber-hologram-ui' | 'bauhaus-poster-bold' | 'chinese-gongbi-silk' | 'persian-miniature-gold'
  | 'mayan-jade-carving' | 'art-nouveau-mucha' | 'noir-charcoal-sketch' | 'pop-art-screenprint'
  | 'chalk-pastel-twilight' | 'neon-arcade-carpet' | 'greek-terracotta-vase' | 'nordic-runestone'
  | 'isometric-paper-craft' | 'biopunk-chitin-glow' | 'pastel-risograph-zine' | 'monochrome-manga-tone';
export type ArtStyleBaseId = Exclude<ArtStyleId, ArtStyleExtId | ArtStyleExt2Id>;
export type ArtTypographyKind = 'sans' | 'mono' | 'serif' | 'rounded' | 'display';
export type ArtSurfaceKind =
  | 'parchment' | 'wood' | 'stone' | 'linen' | 'water' | 'pixel-dither'
  | 'halftone' | 'blueprint' | 'chalk' | 'mosaic' | 'woven-felt'
  | 'concrete' | 'frosted-glass' | 'porcelain' | 'fresco' | 'circuit'
  | 'zen-sand' | 'marble' | 'copper' | 'jade' | 'terracotta-pottery' | 'runestone'
  | 'tatami' | 'lava-crust' | 'coral';
export type ArtTerrain2DKind =
  | 'meadow-grass' | 'cobblestone' | 'dark-metal-deck' | 'desert-sand' | 'deep-space-nebula'
  | 'wood-planks' | 'water-ripples' | 'snow-ice' | 'paper-grain'
  | 'halftone-paper' | 'blueprint-grid' | 'mosaic-tile' | 'woven-fabric' | 'brass-rivets' | 'dither-matrix'
  | 'voxel-grid' | 'concrete-slabs' | 'porcelain-tile' | 'fresco-plaster' | 'circuit-trace'
  | 'sand-zen-rake' | 'marble-vein' | 'copper-plate' | 'jade-carving' | 'greek-terracotta' | 'runestone-slate'
  | 'bamboo-tatami' | 'lava-basalt' | 'coral-reef' | 'stained-cathedral';
export type ArtPbrGroundKind =
  | 'panel-armor' | 'weathered-basalt' | 'verdant-terrain' | 'brushed-alloy' | 'energy-shield'
  | 'wood-planks' | 'stone-masonry' | 'snow-ice' | 'volcanic-rock'
  | 'terracotta-clay' | 'ceramic-mosaic' | 'riveted-brass' | 'woven-textile' | 'drafting-grid'
  | 'voxel-grid' | 'concrete-slabs' | 'porcelain-tile' | 'fresco-plaster' | 'circuit-trace'
  | 'sand-zen-rake' | 'marble-vein' | 'copper-plate' | 'jade-carving' | 'greek-terracotta' | 'runestone-slate'
  | 'bamboo-tatami' | 'lava-basalt' | 'coral-reef';
export type ArtBackdropPresetId =
  | 'twilight-sky' | 'deep-nebula' | 'parchment-map' | 'forest-canopy' | 'gothic-cathedral'
  | 'synthwave-horizon' | 'abyssal-ocean' | 'watercolor-meadow' | 'art-deco-sunburst'
  | 'sumi-ink-mountains' | 'blueprint-grid' | 'halftone-comic' | 'chalkboard-slate' | 'desert-mosaic'
  | 'vector-grid' | 'aurora-glass' | 'sunlit-ocean' | 'neon-rain-alley' | 'foggy-gaslamp' | 'crystalline-cavern'
  | 'zen-garden-mist' | 'neoclassical-sky' | 'submerged-sonar'
  | 'jade-temple-mist' | 'aegean-vase-sunset' | 'nordic-fjord-runes'
  | 'volcanic-caldera' | 'bamboo-mist-dojo' | 'coral-reef-sunbeams' | 'retro-arcade-carpet';
export type ArtOutlineStyle =
  | 'none' | 'ink' | 'chalk' | 'stitch' | 'grout' | 'gold' | 'drafting'
  | 'vinyl' | 'neon';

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

function defaultBackdropFor(d: CompactArtDef): ArtBackdropPresetId {
  if (d.terrain2dKind === 'deep-space-nebula') return 'deep-nebula';
  if (d.terrain2dKind === 'blueprint-grid' || d.terrain2dKind === 'concrete-slabs') return 'blueprint-grid';
  if (d.terrain2dKind === 'halftone-paper') return 'halftone-comic';
  if (d.terrain2dKind === 'water-ripples') return 'abyssal-ocean';
  if (d.terrain2dKind === 'paper-grain') return 'parchment-map';
  if (d.terrain2dKind === 'meadow-grass') return 'watercolor-meadow';
  if (d.terrain2dKind === 'voxel-grid') return 'forest-canopy';
  if (d.terrain2dKind === 'desert-sand' || d.terrain2dKind === 'mosaic-tile' || d.terrain2dKind === 'fresco-plaster') return 'desert-mosaic';
  if (d.terrain2dKind === 'porcelain-tile') return 'sunlit-ocean';
  if (d.terrain2dKind === 'circuit-trace') return 'vector-grid';
  if (d.terrain2dKind === 'sand-zen-rake') return 'zen-garden-mist';
  if (d.terrain2dKind === 'marble-vein') return 'neoclassical-sky';
  if (d.terrain2dKind === 'copper-plate') return 'parchment-map';
  if (d.terrain2dKind === 'jade-carving') return 'jade-temple-mist';
  if (d.terrain2dKind === 'greek-terracotta') return 'aegean-vase-sunset';
  if (d.terrain2dKind === 'runestone-slate') return 'nordic-fjord-runes';
  if (d.terrain2dKind === 'bamboo-tatami') return 'bamboo-mist-dojo';
  if (d.terrain2dKind === 'lava-basalt') return 'volcanic-caldera';
  if (d.terrain2dKind === 'coral-reef') return 'coral-reef-sunbeams';
  if (d.terrain2dKind === 'stained-cathedral') return 'gothic-cathedral';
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

const ALL_RAW_ART: Readonly<Record<ArtStyleId, CompactArtDef>> = /*#__PURE__*/ {
  ...RAW_ART,
  ...RAW_ART_EXT,
  ...RAW_ART_EXT2,
};

export const ART_STYLE_RECIPES: Readonly<Record<ArtStyleId, ArtStyleRecipe>> = /*#__PURE__*/ Object.fromEntries(
  ART_STYLE_IDS.map((id) => [id, buildRecipe(id, ALL_RAW_ART[id])]),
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
