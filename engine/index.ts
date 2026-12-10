/**
 * `@engine` — OpenGames Shared Core Runtime Barrel.
 * Safe to import in both pure Node (`tools/sim.mjs`, `node --test`) and browsers.
 */

export * from './core/types.ts';
export * from './core/art-recipes.ts';
export * from './core/genre-catalog.ts';
export * from './core/matrix-axes.ts';
export * from './core/matrix-prompt.ts';
export * from './core/matrix.ts';
export * from './core/define-game.ts';
export * from './core/diagnostics.ts';
export * from './core/rng.ts';
export * from './core/math.ts';
export * from './core/pool.ts';
export * from './core/spatial-hash.ts';
export * from './core/registry.ts';
export * from './core/save.ts';
export * from './core/juice.ts';
export * from './core/pathfinding.ts';
export * from './core/deck.ts';
export * from './core/fsm.ts';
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
