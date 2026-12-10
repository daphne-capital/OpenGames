/**
 * `@engine/matrix` — Universal 20-Axis Composable Game Matrix Barrel.
 * Intended for CLI scaffolding (`tools/new-game.mjs`), design-time tools, and tests.
 * Separated from `@engine` so browser game bundles stay lean and skip prompt-NLP & catalog metadata.
 */

export * from './core/art-recipes.ts';
export * from './core/genre-catalog.ts';
export * from './core/matrix-axes.ts';
export * from './core/matrix-axes-ext.ts';
export * from './core/matrix-prompt.ts';
export * from './core/matrix.ts';
export {
  RUNTIME_AUDIO_STYLES,
  RUNTIME_COLOR_PALETTE_MOODS,
  RUNTIME_CONTROL_SCHEMES,
  RUNTIME_FAIL_STATE_STYLES,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_PACING,
  RUNTIME_TONE_SCALES,
  getRuntimeAudioStyle,
  getRuntimeColorPaletteMood,
  getRuntimeControlScheme,
  getRuntimeFailStateStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimePacing,
  getRuntimeToneScale,
  resolveTelegraphSec,
  type RuntimeAudioStyle,
  type RuntimeColorPaletteMood,
  type RuntimeControlScheme,
  type RuntimeFailStateStyle,
  type RuntimeLightingMood,
  type RuntimeMetaDefaults,
  type RuntimePacing,
} from './core/runtime-recipes.ts';
export type { LightingMoodId, MetaProgressionId } from './core/types.ts';
