import type { ArtTerrain2DKind } from '../core/art-recipes.ts';
import { bakeProceduralAtlas2D, type Texture2DHandle } from './sprites2d.ts';
import { NATURAL_TERRAIN_PAINTERS_2D, paintDeepSpaceNebula } from './terrain2d-natural.ts';
import { STYLIZED_TERRAIN_PAINTERS_2D } from './terrain2d-stylized.ts';
import type { TerrainPainter2D } from './terrain2d-utils.ts';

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
  'voxel-grid',
  'concrete-slabs',
  'porcelain-tile',
  'fresco-plaster',
  'circuit-trace',
  'sand-zen-rake',
  'marble-vein',
  'copper-plate',
  'jade-carving',
  'greek-terracotta',
  'runestone-slate',
  'bamboo-tatami',
  'lava-basalt',
  'coral-reef',
  'stained-cathedral',
] as const;

export const TERRAIN_PAINTERS: Readonly<Record<TerrainKind2D, TerrainPainter2D>> = {
  ...NATURAL_TERRAIN_PAINTERS_2D,
  ...STYLIZED_TERRAIN_PAINTERS_2D,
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
