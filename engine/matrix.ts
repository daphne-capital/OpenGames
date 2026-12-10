/**
 * `@engine/matrix` — Universal 16-Axis Composable Game Matrix Barrel.
 * Intended for CLI scaffolding (`tools/new-game.mjs`), design-time tools, and tests.
 * Separated from `@engine` so browser game bundles stay lean and skip prompt-NLP & catalog metadata.
 */

export * from './core/art-recipes.ts';
export * from './core/genre-catalog.ts';
export * from './core/matrix-axes.ts';
export * from './core/matrix-prompt.ts';
export * from './core/matrix.ts';
export {
  RUNTIME_AUDIO_STYLES,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_TONE_SCALES,
  getRuntimeAudioStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimeToneScale,
  type RuntimeAudioStyle,
  type RuntimeLightingMood,
  type RuntimeMetaDefaults,
} from './core/runtime-recipes.ts';
export type { LightingMoodId, MetaProgressionId } from './core/types.ts';
