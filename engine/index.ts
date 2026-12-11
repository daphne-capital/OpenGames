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
  ACCESSIBILITY_PRESET_IDS,
  AI_BEHAVIOR_IDS,
  ANIMATION_STYLE_IDS,
  AUDIO_STYLE_IDS,
  CAMERA_JUICE_IDS,
  COLOR_PALETTE_MOOD_IDS,
  COMBAT_STYLE_IDS,
  CONTROL_SCHEME_IDS,
  ECONOMY_MODEL_IDS,
  FAIL_STATE_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  NARRATIVE_DELIVERY_IDS,
  PACING_IDS,
  PHYSICS_FEEL_IDS,
  PROCEDURAL_AUDIO_FOLEY_IDS,
  PROGRESSION_CURVE_IDS,
  SCORING_STRUCTURE_IDS,
  SESSION_LENGTH_IDS,
  SOUND_MIX_IDS,
  TONE_IDS,
  UI_DENSITY_IDS,
  VFX_DENSITY_IDS,
  WORLD_SCALE_IDS,
  getRuntimeAccessibilityPreset,
  getRuntimeAiBehavior,
  getRuntimeAnimationStyle,
  getRuntimeAudioStyle,
  getRuntimeCameraJuice,
  getRuntimeColorPaletteMood,
  getRuntimeCombatStyle,
  getRuntimeControlScheme,
  getRuntimeEconomyModel,
  getRuntimeFailStateStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimeNarrativeDelivery,
  getRuntimePacing,
  getRuntimePhysicsFeel,
  getRuntimeProceduralAudioFoley,
  getRuntimeProgressionCurve,
  getRuntimeScoringStructure,
  getRuntimeSessionLength,
  getRuntimeSoundMix,
  getRuntimeToneScale,
  getRuntimeUiDensity,
  getRuntimeVfxDensity,
  getRuntimeWorldScale,
  isAccessibilityPresetId,
  isAiBehaviorId,
  isAnimationStyleId,
  isAudioStyleId,
  isCameraJuiceId,
  isColorPaletteMoodId,
  isCombatStyleId,
  isControlSchemeId,
  isEconomyModelId,
  isFailStateStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isNarrativeDeliveryId,
  isPacingId,
  isPhysicsFeelId,
  isProceduralAudioFoleyId,
  isProgressionCurveId,
  isScoringStructureId,
  isSessionLengthId,
  isSoundMixId,
  isToneId,
  isUiDensityId,
  isVfxDensityId,
  isWorldScaleId,
  resolveTelegraphSec,
  type AccessibilityPresetId,
  type AiBehaviorId,
  type AnimationStyleId,
  type AudioStyleId,
  type CameraJuiceId,
  type ColorPaletteMoodId,
  type CombatStyleId,
  type ControlSchemeId,
  type EconomyModelId,
  type FailStateStyleId,
  type HudStyleId,
  type NarrativeDeliveryId,
  type PacingId,
  type PhysicsFeelId,
  type ProceduralAudioFoleyId,
  type ProgressionCurveId,
  type RuntimeAccessibilityPreset,
  type RuntimeAiBehavior,
  type RuntimeAnimationStyle,
  type RuntimeAudioStyle,
  type RuntimeCameraJuice,
  type RuntimeColorPaletteMood,
  type RuntimeCombatStyle,
  type RuntimeControlScheme,
  type RuntimeEconomyModel,
  type RuntimeFailStateStyle,
  type RuntimeLightingMood,
  type RuntimeMetaDefaults,
  type RuntimeNarrativeDelivery,
  type RuntimePacing,
  type RuntimePhysicsFeel,
  type RuntimeProceduralAudioFoley,
  type RuntimeProgressionCurve,
  type RuntimeScoringStructure,
  type RuntimeSessionLength,
  type RuntimeSoundMix,
  type RuntimeUiDensity,
  type RuntimeVfxDensity,
  type RuntimeWorldScale,
  type ScoringStructureId,
  type SessionLengthId,
  type SoundMixId,
  type ToneId,
  type UiDensityId,
  type VfxDensityId,
  type WorldScaleId,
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
export * from './core/steering.ts';
export * from './core/status-effects.ts';
export * from './core/worldgen.ts';
export * from './core/director.ts';
export * from './core/economy.ts';
export * from './core/quests.ts';
export * from './core/grid-algo.ts';
export * from './core/combo-score.ts';
export * from './core/noise-3d.ts';
export * from './core/timeline.ts';
export * from './core/behavior-tree.ts';
export * from './core/loot-table.ts';
export * from './core/spline.ts';
export * from './core/spatial-fog.ts';
export * from './core/combat-math.ts';
export * from './core/verlet2d.ts';
export * from './core/optics2d.ts';
export * from './core/blueprint-graph.ts';
export * from './core/card-synergy.ts';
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
  applyUiDensityTokens,
  type HudStyleCssTokens,
} from './ui/theme.ts';
