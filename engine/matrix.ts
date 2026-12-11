/**
 * `@engine/matrix` — Universal 28-Axis Composable Game Matrix Barrel.
 * Intended for CLI scaffolding (`tools/new-game.mjs`), design-time tools, and tests.
 * Separated from `@engine` so browser game bundles stay lean and skip prompt-NLP & catalog metadata.
 */

export * from './core/art-recipes.ts';
export * from './core/genre-catalog.ts';
export * from './core/matrix-axes.ts';
export * from './core/matrix-axes-ext.ts';
export * from './core/matrix-axes-adv.ts';
export * from './core/matrix-prompt.ts';
export * from './core/matrix.ts';
export {
  RUNTIME_AI_BEHAVIORS,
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
  RUNTIME_SESSION_LENGTHS,
  RUNTIME_TONE_SCALES,
  RUNTIME_VFX_DENSITIES,
  getRuntimeAiBehavior,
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
  getRuntimeSessionLength,
  getRuntimeToneScale,
  getRuntimeVfxDensity,
  resolveTelegraphSec,
  type RuntimeAiBehavior,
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
  type RuntimeSessionLength,
  type RuntimeVfxDensity,
} from './core/runtime-recipes.ts';
export type { LightingMoodId, MetaProgressionId } from './core/types.ts';
