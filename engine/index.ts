/**
 * `@engine` — OpenGames Shared Core Runtime Barrel.
 * Safe to import in both pure Node (`tools/sim.mjs`, `node --test`) and browsers.
 * Keeps browser bundles lean by sourcing runtime lookups from `runtime-recipes.ts`
 * (never pulling in design-time `matrix-axes.ts` catalogs).
 */

import {
  getRuntimeAudioStyle,
  getRuntimeToneScale,
  isAudioStyleId,
  isHudStyleId,
  isToneId,
  type AudioStyleId,
  type HudStyleId,
  type RuntimeAudioStyle,
  type ToneId,
} from './core/runtime-recipes.ts';

export * from './core/types.ts';
export * from './core/art-recipes.ts';
export {
  AUDIO_STYLE_IDS,
  COLOR_PALETTE_MOOD_IDS,
  CONTROL_SCHEME_IDS,
  FAIL_STATE_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  PACING_IDS,
  TONE_IDS,
  getRuntimeAudioStyle,
  getRuntimeColorPaletteMood,
  getRuntimeControlScheme,
  getRuntimeFailStateStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimePacing,
  getRuntimeToneScale,
  isAudioStyleId,
  isColorPaletteMoodId,
  isControlSchemeId,
  isFailStateStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isPacingId,
  isToneId,
  resolveTelegraphSec,
  type AudioStyleId,
  type ColorPaletteMoodId,
  type ControlSchemeId,
  type FailStateStyleId,
  type HudStyleId,
  type PacingId,
  type RuntimeAudioStyle,
  type RuntimeColorPaletteMood,
  type RuntimeControlScheme,
  type RuntimeFailStateStyle,
  type RuntimeLightingMood,
  type RuntimeMetaDefaults,
  type RuntimePacing,
  type ToneId,
} from './core/runtime-recipes.ts';

/** Lean browser-safe alias backed by `runtime-recipes.ts`. */
export function getAudioStyleRecipe(
  audioStyle?: AudioStyleId | string | null,
): RuntimeAudioStyle & { readonly id: AudioStyleId } {
  const id: AudioStyleId = isAudioStyleId(audioStyle) ? audioStyle : 'custom';
  return { id, ...getRuntimeAudioStyle(id) };
}

/** Lean browser-safe alias backed by `runtime-recipes.ts`. */
export function getToneRecipe(
  tone?: ToneId | string | null,
): { readonly id: ToneId; readonly juiceScale: number } {
  const id: ToneId = isToneId(tone) ? tone : 'custom';
  return { id, juiceScale: getRuntimeToneScale(id) };
}

/** Lean browser-safe alias backed by `runtime-recipes.ts`. */
export function getHudStyleRecipe(
  hudStyle?: HudStyleId | string | null,
): { readonly id: HudStyleId } {
  const id: HudStyleId = isHudStyleId(hudStyle) ? hudStyle : 'custom';
  return { id };
}

export type {
  AudioStyleRecipe,
  DifficultyCurveId,
  HudStyleRecipe,
  LoopStyleId,
  PhysicsModelId,
  PlayerModeId,
  SettingId,
  ToneRecipe,
  WorldGenId,
} from './core/matrix-axes.ts';
export type {
  CameraStyleId,
  GenreId,
  PlayStyleId,
  TouchLayoutKind,
  ViewportOrientation,
} from './core/genre-catalog.ts';
export * from './core/define-game.ts';
export * from './core/diagnostics.ts';
export * from './core/rng.ts';
export * from './core/math.ts';
export * from './core/noise.ts';
export * from './core/pool.ts';
export * from './core/spatial-hash.ts';
export * from './core/registry.ts';
export * from './core/save.ts';
export * from './core/history.ts';
export * from './core/inventory.ts';
export * from './core/action-buffer.ts';
export * from './core/juice.ts';
export * from './core/pathfinding.ts';
export * from './core/deck.ts';
export * from './core/fsm.ts';
export * from './core/tween.ts';
export * from './core/dialogue.ts';
export * from './core/turn-queue.ts';
export * from './core/harness-bridge.ts';
export * from './assets/deferred-stream.ts';
export * from './assets/asset-loader.ts';
export * from './audio/sfx-presets.ts';
export * from './audio/audio-director.ts';
export * from './input/input-manager.ts';
export * from './ui/i18n.ts';
export * from './ui/shell.ts';
export {
  HUD_STYLE_CSS_TOKENS,
  applyColorPaletteMoodTokens,
  applyHudStyleTokens,
  type HudStyleCssTokens,
} from './ui/theme.ts';
