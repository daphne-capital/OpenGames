import { defineGame, getAudioStyleRecipe } from '@engine';
import { renderPointerBoard, setupPointerRenderer } from './render/view.ts';
import { runPointerBot } from './sim/bot.ts';
import { createPointerWorld, inspectPointerWorld, stepPointerWorld } from './sim/world.ts';
import { mountPointerHud } from './ui/hud.ts';

export const cartridge = defineGame({
  meta: {
    id: '__SLUG__',
    title: '__TITLE__',
    genre: '__GENRE__',
    genreProfile: 'pointer-puzzle',
    description: 'A tactile pointer-first board puzzle built on crisp bloom-free Canvas2D with custom parchment styling.',
    mode: 'canvas2d',
    preset: 'custom',
    artStyle: 'tabletop-wood',
    audioStyle: 'acoustic-tabletop',
    musicMood: 'cozy-chiptune',
    quality: 'polished',
    target: 'demo',
    touchLayout: 'tap-only',
    languages: ['en'],
    viewport: { width: 1280, height: 720, orientation: 'landscape' },
    howToPlay: [
      'Click, tap, or press Space on any matching tile cluster to harvest it from the board.',
      'Chain clusters of two or more matching tiles to build your score multiplier and clear the tray.',
    ],
    controlsHint: [
      { action: 'Select Tile', keys: 'Click / Tap / Space' },
      { action: 'Move Cursor', keys: 'Arrow Keys / WASD' },
      { action: 'Pause', keys: 'Escape / P' },
    ],
  },
  actions: {
    select: { keys: ['Space', 'Enter'], mouseButtons: [0] },
    undo: { keys: ['KeyZ'] },
    left: { keys: ['ArrowLeft', 'KeyA'], moveAxis: 'left' },
    right: { keys: ['ArrowRight', 'KeyD'], moveAxis: 'right' },
    up: { keys: ['ArrowUp', 'KeyW'], moveAxis: 'up' },
    down: { keys: ['ArrowDown', 'KeyS'], moveAxis: 'down' },
  },
  gallery: [
    { id: 'amber', label: 'Amber Seal Tile', category: 'prop', scene: 'gallery' },
    { id: 'sage', label: 'Botanical Leaf Tile', category: 'prop', scene: 'gallery' },
    { id: 'cobalt', label: 'Cobalt Crest Tile', category: 'prop', scene: 'gallery' },
  ],
  createWorld: createPointerWorld,
  stepWorld: stepPointerWorld,
  botInput: (world, out, ctx) => runPointerBot(world, out, ctx.tick),
  inspect: inspectPointerWorld,
  setupRenderer: setupPointerRenderer,
  render: renderPointerBoard,
  disposeRenderer: (r) => r.stage.dispose(),
  mountHud: mountPointerHud,
  visualMetrics: (_world, r) => r.stage.getVisualMetrics(),
  onAudio: (events, audio) => {
    const recipe = getAudioStyleRecipe(cartridge.meta.audioStyle);
    const primarySfx = recipe.sfxPalette[0] ?? 'woodTap';
    for (const ev of events) {
      if (ev.kind === 'pick') {
        audio.sfx(primarySfx, { pitch: 0.95 + (ev.points % 5) * 0.04 });
        const freq = recipe.scaleHz[ev.points % recipe.scaleHz.length];
        if (freq) audio.playTone?.(freq, { wave: 'triangle', duration: 0.14, volume: 0.14 });
      } else if (ev.kind === 'clear') {
        audio.sfx('chime');
        audio.playChord?.(recipe.scaleHz.slice(0, 3), { wave: 'triangle', duration: 0.32, volume: 0.16 });
      }
    }
  },
});
