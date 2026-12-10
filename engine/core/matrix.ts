/**
 * Universal Composable Game Matrix (`Genre × ArtStyle × PlayStyle × Camera × RenderMode × Viewport`).
 * Deterministic blueprint composer shared by `@engine`, `tools/new-game.mjs`, and game cartridges.
 * Pure TypeScript — zero DOM, Canvas, or Three.js dependencies.
 */

import {
  ART_STYLE_IDS,
  ART_STYLE_RECIPES,
  isArtStyleId,
  type ArtStyleId,
  type ArtStyleRecipe,
} from './art-recipes.ts';
import {
  CAMERA_STYLE_IDS,
  CAMERA_STYLE_RECIPES,
  GENRE_IDS,
  GENRE_RECIPES,
  PLAY_STYLE_IDS,
  PLAY_STYLE_RECIPES,
  VIEWPORT_ORIENTATIONS,
  isCameraStyleId,
  isGenreId,
  isPlayStyleId,
  isViewportOrientation,
  type CameraStyleId,
  type CameraStyleRecipe,
  type GenreId,
  type GenreRecipe,
  type PlayStyleId,
  type PlayStyleRecipe,
  type TouchLayoutKind,
  type ViewportOrientation,
} from './genre-catalog.ts';
import type {
  ActiveDevice,
  GameRenderMode,
  GenreProfile,
  MusicMoodId,
  ShellThemeOverrides,
  VisualPresetId,
} from './types.ts';

export type ScaffoldArchetype = 'action' | 'pointer' | 'blank';
export type StarterTemplateName = 'starter-2d' | 'starter-3d' | 'starter-canvas2d' | 'starter-blank';

export interface GameMatrixInput {
  readonly genre?: GenreId;
  readonly art?: ArtStyleId;
  readonly play?: PlayStyleId;
  readonly camera?: CameraStyleId;
  readonly mode?: GameRenderMode;
  readonly archetype?: ScaffoldArchetype;
  readonly profile?: GenreProfile;
  readonly preset?: VisualPresetId;
  readonly music?: MusicMoodId;
  readonly orientation?: ViewportOrientation;
  readonly genreLabel?: string;
  readonly themeOverrides?: ShellThemeOverrides;
}

export interface BlueprintViewport {
  readonly width: number;
  readonly height: number;
  readonly orientation: ViewportOrientation;
}

export interface BlueprintCraftTargets {
  readonly minFocalPx: 36 | 48 | 64;
  readonly minDepthLayers: 3 | 5;
  readonly bloomStrength: number;
  readonly bloomThreshold: number;
  readonly pixelArt: boolean;
}

export interface ComposedGameBlueprint {
  readonly genre: GenreId;
  readonly genreLabel: string;
  readonly genreProfile: GenreProfile;
  readonly art: ArtStyleId;
  readonly play: PlayStyleId;
  readonly camera: CameraStyleId;
  readonly mode: GameRenderMode;
  readonly preset: VisualPresetId;
  readonly musicMood: MusicMoodId;
  readonly orientation: ViewportOrientation;
  readonly viewport: BlueprintViewport;
  readonly archetype: ScaffoldArchetype;
  readonly templateName: StarterTemplateName;
  readonly themeOverrides: ShellThemeOverrides;
  readonly inputs: readonly ActiveDevice[];
  readonly touchLayout: TouchLayoutKind;
  readonly pointerLock: boolean;
  readonly trackPlayerStuck: boolean;
  readonly tickRate: 60 | 120;
  readonly craftTargets: BlueprintCraftTargets;
  readonly enginePrimitives: readonly string[];
  readonly playbook: string;
  readonly recipes: {
    readonly genre: GenreRecipe;
    readonly art: ArtStyleRecipe;
    readonly play: PlayStyleRecipe;
    readonly camera: CameraStyleRecipe;
  };
}

export interface MatrixAxesSummary {
  readonly genres: readonly GenreId[];
  readonly artStyles: readonly ArtStyleId[];
  readonly playStyles: readonly PlayStyleId[];
  readonly cameraStyles: readonly CameraStyleId[];
  readonly orientations: readonly ViewportOrientation[];
  readonly renderModes: readonly GameRenderMode[];
}

const MODE_PRIMITIVES: Readonly<Record<GameRenderMode, readonly string[]>> = {
  '2d': ['createStage2D', 'getPalette2DForArtStyle', 'bakeTerrain'],
  '3d': ['createStage3D', 'applyArtStyle3D', 'bakeProceduralPbrMaterial'],
  canvas2d: ['createStageCanvas2D', 'bakeProceduralSurface'],
  custom: ['defineGame'],
};

const RENDER_MODES: readonly GameRenderMode[] = ['2d', '3d', 'canvas2d', 'custom'];

function resolveGenreId(input: GameMatrixInput): GenreId {
  if (input.genre && isGenreId(input.genre)) return input.genre;
  if (input.archetype === 'pointer' || input.profile === 'pointer-puzzle') return 'puzzle-match-logic';
  if (input.archetype === 'blank' || input.profile === 'custom') return 'custom';
  if (input.profile === 'platformer') return 'platformer-metroidvania';
  if (input.profile === 'tactical-strategy') return 'tower-defense';
  if (input.profile === 'physics-builder') return 'physics-contraption';
  if (input.profile === 'narrative-rpg') return 'topdown-rpg-roguelike';
  return 'action-survivor';
}

function resolveArchetypeAndTemplate(
  explicitArchetype: ScaffoldArchetype | undefined,
  mode: GameRenderMode,
  genreId: GenreId,
  pointerFirst: boolean,
): { readonly archetype: ScaffoldArchetype; readonly templateName: StarterTemplateName } {
  if (explicitArchetype === 'blank') {
    return { archetype: 'blank', templateName: 'starter-blank' };
  }
  if (explicitArchetype === 'pointer') {
    return { archetype: 'pointer', templateName: 'starter-canvas2d' };
  }
  if (explicitArchetype === 'action') {
    const templateName: StarterTemplateName =
      mode === '3d' ? 'starter-3d' : mode === 'canvas2d' ? 'starter-canvas2d' : 'starter-2d';
    return { archetype: 'action', templateName };
  }
  if (mode === 'custom' && genreId === 'custom') {
    return { archetype: 'blank', templateName: 'starter-blank' };
  }
  if (mode === '3d') {
    return { archetype: 'action', templateName: 'starter-3d' };
  }
  if (mode === 'canvas2d') {
    return { archetype: pointerFirst ? 'pointer' : 'action', templateName: 'starter-canvas2d' };
  }
  return { archetype: pointerFirst ? 'pointer' : 'action', templateName: 'starter-2d' };
}

export function composeGameBlueprint(input: GameMatrixInput = {}): ComposedGameBlueprint {
  const genreId = resolveGenreId(input);
  const g = GENRE_RECIPES[genreId];

  const artId: ArtStyleId =
    input.art && isArtStyleId(input.art)
      ? input.art
      : input.preset && isArtStyleId(input.preset)
        ? input.preset
        : input.archetype === 'pointer' || input.archetype === 'blank'
          ? 'custom'
          : g.defaultArtStyle;
  const a = ART_STYLE_RECIPES[artId];

  const playId: PlayStyleId =
    input.play && isPlayStyleId(input.play) ? input.play : g.defaultPlayStyle;
  const p = PLAY_STYLE_RECIPES[playId];

  const cameraId: CameraStyleId =
    input.camera && isCameraStyleId(input.camera)
      ? input.camera
      : playId === 'first-person-look'
        ? 'first-person'
        : g.defaultCamera;
  const c = CAMERA_STYLE_RECIPES[cameraId];

  const mode: GameRenderMode =
    input.mode
      ? input.mode
      : input.archetype === 'pointer' || input.archetype === 'blank'
        ? 'canvas2d'
        : c.requires3D
          ? '3d'
          : a.preferCanvas2d && g.defaultMode !== '3d'
            ? 'canvas2d'
            : g.defaultMode;

  const orientation: ViewportOrientation =
    input.orientation && isViewportOrientation(input.orientation)
      ? input.orientation
      : c.preferPortrait
        ? 'portrait'
        : g.defaultOrientation;

  const viewport: BlueprintViewport =
    orientation === 'portrait'
      ? { width: 720, height: 1280, orientation }
      : { width: 1280, height: 720, orientation };

  const genreProfile: GenreProfile = input.profile ?? g.genreProfile;
  const preset: VisualPresetId = input.preset ?? a.basePreset;
  const themeOverrides: ShellThemeOverrides = {
    ...a.themeOverrides,
    ...(input.themeOverrides ?? {}),
  };
  const musicMood: MusicMoodId =
    input.music ?? (input.archetype === 'blank' ? 'none' : g.defaultMusicMood);
  const genreLabel = input.genreLabel?.trim() || g.label;

  const { archetype, templateName } = resolveArchetypeAndTemplate(
    input.archetype,
    mode,
    genreId,
    p.pointerFirst,
  );

  const pointerLock = p.pointerLock && mode === '3d';
  const trackPlayerStuck =
    g.trackPlayerStuck &&
    !p.pointerFirst &&
    playId !== 'turn-based' &&
    playId !== 'idle-incremental' &&
    playId !== 'narrative-choice';

  const craftTargets: BlueprintCraftTargets = {
    minFocalPx: g.minFocalPx,
    minDepthLayers: g.minDepthLayers,
    bloomStrength: a.bloomStrength,
    bloomThreshold: a.bloomThreshold,
    pixelArt: a.pixelArt,
  };

  const enginePrimitives = Array.from(
    new Set<string>([
      ...MODE_PRIMITIVES[mode],
      ...g.enginePrimitives,
      ...p.extraPrimitives,
    ]),
  );

  return {
    genre: genreId,
    genreLabel,
    genreProfile,
    art: artId,
    play: playId,
    camera: cameraId,
    mode,
    preset,
    musicMood,
    orientation,
    viewport,
    archetype,
    templateName,
    themeOverrides,
    inputs: p.inputs,
    touchLayout: p.touchLayout,
    pointerLock,
    trackPlayerStuck,
    tickRate: p.defaultTickRate,
    craftTargets,
    enginePrimitives,
    playbook: g.playbook,
    recipes: {
      genre: g,
      art: a,
      play: p,
      camera: c,
    },
  };
}

export function listMatrixAxes(): MatrixAxesSummary {
  return {
    genres: GENRE_IDS,
    artStyles: ART_STYLE_IDS,
    playStyles: PLAY_STYLE_IDS,
    cameraStyles: CAMERA_STYLE_IDS,
    orientations: VIEWPORT_ORIENTATIONS,
    renderModes: RENDER_MODES,
  };
}
