import { defineGame } from '@engine';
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
    themeOverrides: {
      accent: '#f59e0b',
      accent2: '#34d399',
      accentInk: '#1c140c',
      fg: '#fffbeb',
      muted: '#fde68a',
      surface: 'rgba(38, 28, 19, 0.88)',
      surfaceStrong: 'rgba(30, 22, 15, 0.95)',
      btnBg: 'rgba(58, 43, 29, 0.95)',
      border: 'rgba(251, 191, 36, 0.38)',
      backdrop: 'rgba(18, 13, 8, 0.68)',
      glow: 'rgba(245, 158, 11, 0.28)',
      radius: '14px',
      radiusSm: '8px',
    },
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
    for (const ev of events) {
      if (ev.kind === 'pick') audio.sfx('coin', { pitch: 0.95 + (ev.points % 5) * 0.04 });
      else if (ev.kind === 'clear') audio.sfx('powerup');
    }
  },
});
