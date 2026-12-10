import { defineGame, getAudioStyleRecipe } from '@engine';
import { renderBlankWorld, setupBlankRenderer } from './render/view.ts';
import { runBlankBot } from './sim/bot.ts';
import { createBlankWorld, inspectBlankWorld, stepBlankWorld } from './sim/world.ts';
import { mountBlankHud } from './ui/hud.ts';

export const cartridge = defineGame({
  meta: {
    id: '__SLUG__',
    title: '__TITLE__',
    genre: '__GENRE__',
    genreProfile: 'custom',
    description: 'Theme-neutral OpenGames browser game scaffold ready for any genre, renderer, or art direction.',
    mode: 'canvas2d',
    preset: 'custom',
    artStyle: 'custom',
    audioStyle: 'minimal-foley',
    musicMood: 'tactical-ambient',
    quality: 'polished',
    target: 'demo',
    touchLayout: 'tap-only',
    languages: ['en'],
    viewport: { width: 1280, height: 720, orientation: 'landscape' },
    howToPlay: [
      'Click, tap, or press Space to interact with the playfield.',
      'Replace src/sim/, src/render/, and src/ui/hud.ts with your custom game mechanics and art style.',
    ],
    controlsHint: [
      { action: 'Interact', keys: 'Click / Tap / Space' },
      { action: 'Move', keys: 'WASD / Arrows' },
      { action: 'Pause', keys: 'Escape / P' },
    ],
  },
  actions: {
    primary: { keys: ['Space', 'Enter'], mouseButtons: [0] },
    secondary: { keys: ['ShiftLeft', 'KeyE'], mouseButtons: [2] },
    left: { keys: ['ArrowLeft', 'KeyA'], moveAxis: 'left' },
    right: { keys: ['ArrowRight', 'KeyD'], moveAxis: 'right' },
    up: { keys: ['ArrowUp', 'KeyW'], moveAxis: 'up' },
    down: { keys: ['ArrowDown', 'KeyS'], moveAxis: 'down' },
  },
  gallery: [
    { id: 'focal', label: 'Primary Asset Showcase', category: 'prop', scene: 'gallery' },
  ],
  createWorld: createBlankWorld,
  stepWorld: stepBlankWorld,
  botInput: (world, out, ctx) => runBlankBot(world, out, ctx.tick),
  inspect: inspectBlankWorld,
  setupRenderer: setupBlankRenderer,
  render: renderBlankWorld,
  disposeRenderer: (r) => r.stage.dispose(),
  mountHud: mountBlankHud,
  visualMetrics: (_world, r) => r.stage.getVisualMetrics(),
  onAudio: (events, audio) => {
    const recipe = getAudioStyleRecipe(cartridge.meta.audioStyle);
    const primarySfx = recipe.sfxPalette[0] ?? 'chime';
    for (const ev of events) {
      if (ev.kind === 'act') audio.sfx(primarySfx);
    }
  },
});
