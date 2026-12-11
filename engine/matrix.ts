/**
 * `@engine/matrix` — Universal 36-Axis Composable Game Matrix Barrel.
 * Intended for CLI scaffolding (`tools/new-game.mjs`), design-time tools, and tests.
 * Separated from `@engine` so browser game bundles stay lean and skip prompt-NLP & catalog metadata.
 */

export * from './core/art-recipes.ts';
export * from './core/genre-catalog.ts';
export * from './core/matrix-axes.ts';
export * from './core/matrix-axes-ext.ts';
export * from './core/matrix-axes-adv.ts';
export * from './core/matrix-axes-ops.ts';
export * from './core/matrix-prompt.ts';
export * from './core/matrix-auto.ts';
export * from './core/matrix.ts';
export {
  RUNTIME_ACCESSIBILITY_PRESETS,
  RUNTIME_AI_BEHAVIORS,
  RUNTIME_ANIMATION_STYLES,
  RUNTIME_AUDIO_STYLES,
  RUNTIME_CAMERA_JUICES,
  RUNTIME_COLOR_PALETTE_MOODS,
  RUNTIME_COMBAT_STYLES,
  RUNTIME_CONTROL_SCHEMES,
  RUNTIME_ECONOMY_MODELS,
  RUNTIME_FAIL_STATE_STYLES,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_NARRATIVE_DELIVERIES,
  RUNTIME_PACING,
  RUNTIME_PHYSICS_FEELS,
  RUNTIME_PROCEDURAL_AUDIO_FOLEYS,
  RUNTIME_PROGRESSION_CURVES,
  RUNTIME_SCORING_STRUCTURES,
  RUNTIME_SESSION_LENGTHS,
  RUNTIME_SOUND_MIXES,
  RUNTIME_TONE_SCALES,
  RUNTIME_UI_DENSITIES,
  RUNTIME_VFX_DENSITIES,
  RUNTIME_WORLD_SCALES,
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
  resolveTelegraphSec,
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
} from './core/runtime-recipes.ts';
export type { LightingMoodId, MetaProgressionId } from './core/types.ts';
