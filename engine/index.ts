/**
 * `@engine` — OpenGames Shared Core Runtime Barrel.
 * Safe to import in both pure Node (`tools/sim.mjs`, `node --test`) and browsers.
 * Keeps browser bundles lean by sourcing runtime lookups from `runtime-recipes.ts`
 * (never pulling in design-time `matrix-axes.ts` catalogs).
 */

import type { SfxPresetId } from './core/types.ts';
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
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  TONE_IDS,
  getRuntimeAudioStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimeToneScale,
  isAudioStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isToneId,
  type AudioStyleId,
  type HudStyleId,
  type RuntimeAudioStyle,
  type RuntimeLightingMood,
  type RuntimeMetaDefaults,
  type ToneId,
} from './core/runtime-recipes.ts';

const RUNTIME_SFX_PALETTES: Readonly<Record<AudioStyleId, readonly SfxPresetId[]>> = {
  'arcade-synth': ['shoot', 'hit', 'explosion', 'coin', 'powerup', 'dash', 'alarm'],
  'chiptune-8bit': ['jump', 'land', 'coin', 'powerup', 'hit', 'victory', 'gameover'],
  'synthwave-retro': ['laser', 'dash', 'explosion', 'powerup', 'alarm', 'uiClick'],
  'lofi-cozy': ['woodTap', 'chime', 'pageTurn', 'coin', 'uiHover', 'uiClick'],
  'acoustic-tabletop': ['cardFlip', 'woodTap', 'diceRoll', 'pageTurn', 'chime', 'swordClash'],
  'dark-ambient': ['footstep', 'swordClash', 'alarm', 'hit', 'chime', 'splash'],
  'orchestral-epic': ['swordClash', 'chime', 'footstep', 'powerup', 'victory', 'gameover'],
  'industrial-percussive': ['hit', 'explosion', 'shoot', 'alarm', 'dash', 'land'],
  'minimal-foley': ['woodTap', 'chime', 'splash', 'footstep', 'uiClick', 'uiHover'],
  'silent-tactile': ['woodTap', 'cardFlip', 'chime', 'pageTurn', 'uiClick'],
  'jazz-noir': ['footstep', 'pageTurn', 'woodTap', 'uiClick', 'chime', 'alarm'],
  'baroque-harpsichord': ['swordClash', 'chime', 'pageTurn', 'cardFlip', 'victory', 'gameover'],
  'folk-acoustic': ['woodTap', 'splash', 'coin', 'chime', 'footstep', 'pageTurn'],
  'eastern-pentatonic': ['swordClash', 'chime', 'woodTap', 'dash', 'footstep', 'splash'],
  'tribal-percussive': ['hit', 'land', 'dash', 'explosion', 'alarm', 'powerup'],
  'chiptune-16bit-fm': ['shoot', 'jump', 'coin', 'powerup', 'explosion', 'victory', 'gameover'],
  custom: ['uiClick', 'chime', 'hit', 'victory', 'gameover'],
};

/** Lean browser-safe alias backed by `runtime-recipes.ts`. */
export function getAudioStyleRecipe(
  audioStyle?: AudioStyleId | string | null,
): RuntimeAudioStyle & { readonly id: AudioStyleId; readonly sfxPalette: readonly SfxPresetId[] } {
  const id: AudioStyleId = isAudioStyleId(audioStyle) ? audioStyle : 'custom';
  return { id, ...getRuntimeAudioStyle(id), sfxPalette: RUNTIME_SFX_PALETTES[id] };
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
export { HUD_STYLE_CSS_TOKENS, applyHudStyleTokens, type HudStyleCssTokens } from './ui/theme.ts';
