import { defineGame, getAudioStyleRecipe } from '@engine';
import { renderStarter2D, setupStarterRenderer2D } from './render/view.ts';
import { runStarterBot2D } from './sim/bot.ts';
import { createStarterWorld2D, inspectStarterWorld2D, stepStarterWorld2D } from './sim/world.ts';
import { mountStarterHud2D } from './ui/hud.ts';

export const cartridge = defineGame({
  meta: {
    id: '__SLUG__',
    title: '__TITLE__',
    genre: '__GENRE__',
    genreProfile: 'avatar-action',
    description: 'Dash across an armored cyber-deck, gather prismatic energy cores, and evade patrol hunter drones.',
    mode: '2d',
    preset: 'neon-cyber',
    musicMood: 'synthwave-pulse',
    quality: 'polished',
    target: 'demo',
    languages: ['en'],
    viewport: { width: 1280, height: 720, orientation: 'landscape' },
    howToPlay: [
      'Press Space, Enter, or click Play to deploy onto the armored deck.',
      'Move with WASD, Arrow keys, Gamepad stick, or Touch thumbstick.',
      'Trigger your jump-jet dash (Space / Shift) to snatch prismatic cores and slip past hunter drones.',
    ],
    controlsHint: [
      { action: 'Move', keys: 'WASD / Arrows / Left Stick' },
      { action: 'Dash', keys: 'Space / Shift / Gamepad A' },
      { action: 'Pause', keys: 'Escape / P' },
    ],
  },
  actions: {
    left: { keys: ['ArrowLeft', 'KeyA'], moveAxis: 'left' },
    right: { keys: ['ArrowRight', 'KeyD'], moveAxis: 'right' },
    up: { keys: ['ArrowUp', 'KeyW'], moveAxis: 'up' },
    down: { keys: ['ArrowDown', 'KeyS'], moveAxis: 'down' },
    dash: { keys: ['Space', 'ShiftLeft'], gamepadButtons: [0], touchButton: { label: 'DASH', slot: 0 } },
  },
  gallery: [
    { id: 'hero', label: 'Exo-Runner Hero', category: 'hero', scene: 'gallery:hero' },
    { id: 'enemy', label: 'Patrol Hunter Drone', category: 'enemy', scene: 'gallery:enemy' },
    { id: 'pickup', label: 'Prismatic Energy Core', category: 'prop', scene: 'gallery:pickup' },
  ],
  createWorld: createStarterWorld2D,
  stepWorld: stepStarterWorld2D,
  botInput: (world, out, ctx) => runStarterBot2D(world, out, ctx.skill),
  inspect: inspectStarterWorld2D,
  setupRenderer: setupStarterRenderer2D,
  render: renderStarter2D,
  disposeRenderer: (renderer) => renderer.stage.dispose(),
  mountHud: mountStarterHud2D,
  visualMetrics: (_world, renderer) => renderer.stage.getVisualMetrics(),
  onAudio: (events, audio) => {
    const sfx = getAudioStyleRecipe(cartridge.meta.audioStyle).sfxPalette;
    for (const ev of events) {
      if (ev.kind === 'pickup') audio.sfx(sfx[0] ?? 'coin');
      else if (ev.kind === 'hit') audio.sfx('hit');
      else if (ev.kind === 'dash') audio.sfx(sfx[1] ?? 'dash');
    }
  },
});
