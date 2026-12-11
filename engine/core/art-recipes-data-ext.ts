/**
 * Extended Art Style Recipe Table (15 Phase-3 art directions, styles 66-80).
 * Split from `art-recipes-data.ts` so both data modules stay cleanly below 580 LOC.
 * Pure TypeScript data — zero runtime imports from `art-recipes.ts` or DOM/Three.js.
 */

import type { ArtStyleExtId } from './art-recipes.ts';
import type { CompactArtDef } from './art-recipes-data.ts';

export const RAW_ART_EXT: Readonly<Record<ArtStyleExtId, CompactArtDef>> = {
  'isometric-bauhaus': {
    label: 'Isometric Bauhaus', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'linen', terrain2dKind: 'blueprint-grid', pbrGroundKind: 'drafting-grid',
    backdropPreset: 'blueprint-grid', outlineHint: { widthPx: 1.8, style: 'drafting' }, grainAmount: 0.03, typography: 'sans',
    theme: { fg: '#16181d', muted: '#4f5561', accent: '#1e4fa8', accent2: '#d93829', accentInk: '#faf8f2', surface: 'rgba(248,244,235,0.95)', surfaceStrong: '#fbf8f0', btnBg: '#ebe4d5', border: '#16181d', glow: 'none', radius: '2px', radiusSm: '0px' },
    p2: [0xf4efe3, 0xe4dccb, 0x1e4fa8, 0xd93829, 0x16181d, 0xf2b705, 0xd8d0bf, 0x16181d, 0xd93829, '#16181d', '#4f5561', 0.06, 0.0],
    p3: { bgHex: 0xebe4d5, fogHex: 0xe6decb, fogDensity: 0.004, zenithHex: 0xdfd6c3, horizonHex: 0xf6f2e8, groundBaseHex: 0xd8d0bf, starCount: 0 },
  },
  'vaporwave-mallsoft': {
    label: 'Vaporwave Mallsoft', basePreset: 'neon-cyber', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.20, bloomThreshold: 0.90, surfaceKind: 'marble', terrain2dKind: 'marble-vein', pbrGroundKind: 'marble-vein',
    backdropPreset: 'aurora-glass', outlineHint: { widthPx: 1.0, style: 'neon' }, grainAmount: 0.06, typography: 'display',
    theme: { fg: '#fdf2ff', muted: '#c7b2dc', accent: '#ff77c8', accent2: '#5ce6e6', accentInk: '#1b0d2c', surface: 'rgba(34,20,56,0.84)', surfaceStrong: '#221438', btnBg: 'rgba(54,32,84,0.90)', border: 'rgba(92,230,230,0.52)', radius: '16px' },
    p2: [0x24143c, 0x4b2a6e, 0xff77c8, 0x5ce6e6, 0xff5ca8, 0xffe07d, 0x3b2659, 0x99f0f0, 0xff5c8a, '#fdf2ff', '#c7b2dc', 0.24, 0.06],
    p3: { bgHex: 0x2a1847, fogHex: 0x563278, zenithHex: 0x1d0f36, horizonHex: 0xff8ed4, rimHex: 0x5ce6e6, groundBaseHex: 0xd8c9e0, starCount: 160 },
  },
  'copperplate-etching': {
    label: 'Copperplate Etching', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'copper', terrain2dKind: 'copper-plate', pbrGroundKind: 'copper-plate',
    backdropPreset: 'parchment-map', outlineHint: { widthPx: 1.6, style: 'ink' }, grainAmount: 0.12, ditherSteps: 2, typography: 'serif',
    theme: { fg: '#231b15', muted: '#5c4b3f', accent: '#9e472a', accent2: '#2e6f68', accentInk: '#faf3e6', surface: 'rgba(243,234,218,0.95)', surfaceStrong: '#f6eedc', btnBg: '#e4d4b9', border: 'rgba(92,62,40,0.58)', glow: 'none', radius: '4px', radiusSm: '2px' },
    p2: [0xf1e7d5, 0xded0b6, 0x9e472a, 0x2e6f68, 0x7a261d, 0xc28435, 0xcab99d, 0x231b15, 0x8f2d1e, '#231b15', '#5c4b3f', 0.18, 0.0],
    p3: { bgHex: 0xe6d8be, fogHex: 0xdccbb0, keyHex: 0xfff5e2, groundBaseHex: 0xa6734e, starCount: 0 },
  },
  'folk-paper-cutout': {
    label: 'Folk Paper Cutout', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'wood-planks',
    backdropPreset: 'forest-canopy', outlineHint: { widthPx: 1.5, style: 'ink' }, grainAmount: 0.09, typography: 'serif',
    theme: { fg: '#1e2b27', muted: '#4e635c', accent: '#c93b2b', accent2: '#d99b26', accentInk: '#fdf7eb', surface: 'rgba(248,240,224,0.94)', surfaceStrong: '#faf3e4', btnBg: '#eadcc0', border: 'rgba(30,43,39,0.44)', glow: 'none', radius: '10px' },
    p2: [0x1c453e, 0x2b5e54, 0xd99b26, 0xf2e6cf, 0xc93b2b, 0xf2b738, 0x2d4a44, 0xf2e6cf, 0xc93b2b, '#fdf7eb', '#c8d6cf', 0.14, 0.0],
    p3: { bgHex: 0x28564d, fogHex: 0x35695e, keyHex: 0xfff3d9, groundBaseHex: 0x3f6e5c, starCount: 0 },
  },
  'retro-cga-4color': {
    label: 'Retro CGA 4-Color', basePreset: 'retro-crt', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'dither-matrix', pbrGroundKind: 'weathered-basalt',
    backdropPreset: 'vector-grid', outlineHint: { widthPx: 1, style: 'ink' }, grainAmount: 0.04, ditherSteps: 4, typography: 'mono',
    theme: { fg: '#ffffff', muted: '#55ffff', accent: '#ff55ff', accent2: '#55ffff', accentInk: '#000000', surface: 'rgba(0,0,0,0.96)', surfaceStrong: '#000000', btnBg: '#1a001a', border: '#55ffff', glow: 'none', radius: '0px', radiusSm: '0px' },
    p2: [0x000000, 0x000000, 0xff55ff, 0x55ffff, 0xff55ff, 0xffffff, 0x000000, 0x55ffff, 0xff55ff, '#ffffff', '#55ffff', 0.12, 0.12],
    p3: { bgHex: 0x000000, fogHex: 0x000000, keyHex: 0xffffff, rimHex: 0xff55ff, groundBaseHex: 0x55ffff, starCount: 120, exposure: 1.0 },
  },
  'retro-amiga-copper': {
    label: 'Retro Amiga Copper', basePreset: 'retro-crt', preferCanvas2d: true, pixelArt: true,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'pixel-dither', terrain2dKind: 'cobblestone', pbrGroundKind: 'panel-armor',
    backdropPreset: 'synthwave-horizon', outlineHint: { widthPx: 1, style: 'ink' }, grainAmount: 0.03, ditherSteps: 32, typography: 'mono',
    theme: { fg: '#f4f0ff', muted: '#9cb2e8', accent: '#ff8822', accent2: '#44ccff', accentInk: '#120c28', surface: 'rgba(18,22,58,0.94)', surfaceStrong: '#12163a', btnBg: '#222b6e', border: '#66aaff', glow: 'none', radius: '4px', radiusSm: '2px' },
    p2: [0x11153a, 0x3b2366, 0xff8822, 0x44ccff, 0xee3355, 0xffdd44, 0x26356b, 0x88bbff, 0xff5522, '#f4f0ff', '#9cb2e8', 0.18, 0.08],
    p3: { bgHex: 0x161b48, fogHex: 0x3b2468, zenithHex: 0x0d1030, horizonHex: 0xdd6644, groundBaseHex: 0x2b4a78, starCount: 180, exposure: 1.0 },
  },
  'neon-synth-grid': {
    label: 'Neon Synth Grid', basePreset: 'neon-cyber', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.24, bloomThreshold: 0.89, surfaceKind: 'circuit', terrain2dKind: 'circuit-trace', pbrGroundKind: 'circuit-trace',
    backdropPreset: 'vector-grid', outlineHint: { widthPx: 1.4, style: 'neon' }, grainAmount: 0.02, typography: 'mono',
    theme: { fg: '#e6fbff', muted: '#7ac7e0', accent: '#00d4ff', accent2: '#b8ff2c', accentInk: '#03121c', surface: 'rgba(4,12,26,0.88)', surfaceStrong: '#040c1a', btnBg: 'rgba(10,28,54,0.92)', border: 'rgba(0,212,255,0.62)', radius: '6px' },
    p2: [0x030816, 0x081936, 0x00d4ff, 0xb8ff2c, 0xff3864, 0xffe44d, 0x0b2245, 0x00d4ff, 0xff5722, '#e6fbff', '#7ac7e0', 0.34, 0.06],
    p3: { bgHex: 0x03091a, fogHex: 0x091d40, zenithHex: 0x020612, horizonHex: 0x0f3b6e, rimHex: 0xb8ff2c, groundBaseHex: 0x071a36, starCount: 360 },
  },
  'pastel-crayon-sketch': {
    label: 'Pastel Crayon Sketch', basePreset: 'sunny-stylized', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'chalk', terrain2dKind: 'paper-grain', pbrGroundKind: 'verdant-terrain',
    backdropPreset: 'watercolor-meadow', outlineHint: { widthPx: 2.0, style: 'chalk' }, grainAmount: 0.14, typography: 'rounded',
    theme: { fg: '#33292a', muted: '#6e5e60', accent: '#f26b5b', accent2: '#5c9ce6', accentInk: '#fffcf7', surface: 'rgba(255,250,240,0.94)', surfaceStrong: '#fffaf0', btnBg: '#f6ebd8', border: 'rgba(92,156,230,0.48)', glow: 'none', radius: '18px' },
    p2: [0xfff8ea, 0xf2ead9, 0xf26b5b, 0x4fb38a, 0xe85d75, 0xf6c445, 0xe8dec8, 0x6e5e60, 0xf26b5b, '#33292a', '#6e5e60', 0.08, 0.0],
    p3: { bgHex: 0xf7efe0, fogHex: 0xf3ead8, keyHex: 0xfffcf2, groundBaseHex: 0x8cc9a3, starCount: 0 },
  },
  'woodcut-grimoire': {
    label: 'Woodcut Grimoire', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'parchment', terrain2dKind: 'paper-grain', pbrGroundKind: 'wood-planks',
    backdropPreset: 'gothic-cathedral', outlineHint: { widthPx: 2.0, style: 'ink' }, grainAmount: 0.14, ditherSteps: 2, typography: 'serif',
    theme: { fg: '#f0e5cf', muted: '#a8967a', accent: '#c94332', accent2: '#4ea88a', accentInk: '#16110e', surface: 'rgba(22,17,14,0.94)', surfaceStrong: '#16110e', btnBg: '#29201a', border: 'rgba(240,229,207,0.52)', glow: 'none', radius: '4px', radiusSm: '2px' },
    p2: [0x14100d, 0x241c17, 0xc94332, 0x4ea88a, 0xc94332, 0xdca54a, 0x2e241d, 0xe3d4b8, 0xc94332, '#f0e5cf', '#a8967a', 0.36, 0.0],
    p3: { bgHex: 0x17120f, fogHex: 0x261d18, keyHex: 0xf5e8cf, rimHex: 0xc94332, groundBaseHex: 0x2d231c, starCount: 60 },
  },
  'biolum-coral-reef': {
    label: 'Bioluminescent Coral Reef', basePreset: 'orbital-hdr', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.22, bloomThreshold: 0.89, surfaceKind: 'water', terrain2dKind: 'water-ripples', pbrGroundKind: 'verdant-terrain',
    backdropPreset: 'submerged-sonar', outlineHint: { widthPx: 1.0, style: 'neon' }, grainAmount: 0.03, typography: 'rounded',
    theme: { fg: '#e8fffb', muted: '#8bd6cf', accent: '#ff7052', accent2: '#2ee6c5', accentInk: '#061c24', surface: 'rgba(7,32,46,0.86)', surfaceStrong: '#07202e', btnBg: 'rgba(13,52,71,0.92)', border: 'rgba(46,230,197,0.52)', radius: '18px' },
    p2: [0x062133, 0x0b3f54, 0xff7052, 0x2ee6c5, 0xf24b99, 0xffd166, 0x0e4d63, 0x52f2d8, 0xff6247, '#e8fffb', '#8bd6cf', 0.26, 0.0],
    p3: { bgHex: 0x07283d, fogHex: 0x0d4961, fogDensity: 0.008, zenithHex: 0x041a2b, horizonHex: 0x15708a, rimHex: 0xff7052, groundBaseHex: 0x14576b, starCount: 160 },
  },
  'cel-comic-noir': {
    label: 'Cel Comic Noir', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'halftone', terrain2dKind: 'halftone-paper', pbrGroundKind: 'concrete-slabs',
    backdropPreset: 'neon-rain-alley', outlineHint: { widthPx: 2.4, style: 'ink' }, grainAmount: 0.10, typography: 'display',
    theme: { fg: '#f4f0e8', muted: '#9c9890', accent: '#e02828', accent2: '#f5a623', accentInk: '#ffffff', surface: 'rgba(14,14,16,0.95)', surfaceStrong: '#0e0e10', btnBg: '#222226', border: '#f4f0e8', glow: 'none', radius: '2px', radiusSm: '0px' },
    p2: [0x0c0c0f, 0x1d1e24, 0xe02828, 0xf4f0e8, 0xe02828, 0xf5a623, 0x292a30, 0xf4f0e8, 0xe02828, '#f4f0e8', '#9c9890', 0.48, 0.0],
    p3: { bgHex: 0x111217, fogHex: 0x1e2028, keyHex: 0xf7f3eb, rimHex: 0xe02828, groundBaseHex: 0x25262c, starCount: 0 },
  },
  'marble-neoclassical': {
    label: 'Marble Neoclassical', basePreset: 'sunny-stylized', preferCanvas2d: false, pixelArt: false,
    bloomStrength: 0.10, bloomThreshold: 0.94, surfaceKind: 'marble', terrain2dKind: 'marble-vein', pbrGroundKind: 'marble-vein',
    backdropPreset: 'neoclassical-sky', outlineHint: { widthPx: 1.0, style: 'gold' }, grainAmount: 0.03, typography: 'serif',
    theme: { fg: '#1e2633', muted: '#5a6678', accent: '#b8862d', accent2: '#235789', accentInk: '#fbf9f4', surface: 'rgba(248,245,238,0.93)', surfaceStrong: '#faf8f2', btnBg: '#ebe4d6', border: 'rgba(184,134,45,0.52)', radius: '8px' },
    p2: [0xe8edf5, 0xf5f1e8, 0xb8862d, 0x235789, 0xa83232, 0xd4a23a, 0xdcd6c8, 0xb8862d, 0xa83232, '#1e2633', '#5a6678', 0.10, 0.0],
    p3: { bgHex: 0xc2daf2, fogHex: 0xe4ecf5, zenithHex: 0x6ea6dc, horizonHex: 0xf6f2e8, keyHex: 0xfff8e6, groundBaseHex: 0xe5dfd2, starCount: 0 },
  },
  'steampunk-blueprint': {
    label: 'Steampunk Copper Blueprint', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'copper', terrain2dKind: 'copper-plate', pbrGroundKind: 'copper-plate',
    backdropPreset: 'blueprint-grid', outlineHint: { widthPx: 1.5, style: 'drafting' }, grainAmount: 0.07, typography: 'mono',
    theme: { fg: '#f5e7cf', muted: '#a8b8c8', accent: '#d98441', accent2: '#5bc0be', accentInk: '#102030', surface: 'rgba(15,36,58,0.93)', surfaceStrong: '#0f243a', btnBg: '#193b5c', border: 'rgba(217,132,65,0.62)', glow: 'none', radius: '4px', radiusSm: '2px' },
    p2: [0x0e243b, 0x163859, 0xd98441, 0x5bc0be, 0xd9534f, 0xf0b85c, 0x1f486e, 0xd98441, 0xe05a3a, '#f5e7cf', '#a8b8c8', 0.22, 0.0],
    p3: { bgHex: 0x112942, fogHex: 0x18395c, keyHex: 0xffe4bc, rimHex: 0xd98441, groundBaseHex: 0x234c70, starCount: 0 },
  },
  'ceramic-kintsugi': {
    label: 'Ceramic Kintsugi', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0.10, bloomThreshold: 0.94, surfaceKind: 'porcelain', terrain2dKind: 'porcelain-tile', pbrGroundKind: 'porcelain-tile',
    backdropPreset: 'zen-garden-mist', outlineHint: { widthPx: 1.5, style: 'gold' }, grainAmount: 0.04, typography: 'serif',
    theme: { fg: '#252b29', muted: '#5c6964', accent: '#c9972e', accent2: '#467a6c', accentInk: '#fbf8f0', surface: 'rgba(242,240,232,0.94)', surfaceStrong: '#f5f3ec', btnBg: '#e2dfd3', border: 'rgba(201,151,46,0.62)', radius: '12px' },
    p2: [0xe6ebe6, 0xd5dcd4, 0xc9972e, 0x3b6e61, 0xb83b32, 0xe0b241, 0xc8d1c7, 0xc9972e, 0xb83b32, '#252b29', '#5c6964', 0.12, 0.0],
    p3: { bgHex: 0xdbe2db, fogHex: 0xe4e9e3, keyHex: 0xfff8e6, rimHex: 0xd9a838, groundBaseHex: 0xc8d1c7, starCount: 0 },
  },
  'minimal-zen-sand': {
    label: 'Minimal Zen Sand', basePreset: 'custom', preferCanvas2d: true, pixelArt: false,
    bloomStrength: 0, bloomThreshold: 1.0, surfaceKind: 'zen-sand', terrain2dKind: 'sand-zen-rake', pbrGroundKind: 'sand-zen-rake',
    backdropPreset: 'zen-garden-mist', outlineHint: { widthPx: 1.0, style: 'ink' }, grainAmount: 0.06, typography: 'serif',
    theme: { fg: '#272623', muted: '#69655c', accent: '#b83b2a', accent2: '#4e6b54', accentInk: '#faf7f0', surface: 'rgba(244,240,230,0.93)', surfaceStrong: '#f7f3ea', btnBg: '#e6dfd0', border: 'rgba(105,101,92,0.42)', glow: 'none', radius: '6px' },
    p2: [0xebe5d7, 0xdad2c0, 0xb83b2a, 0x4e6b54, 0x8f2d22, 0xc7923a, 0xcfc6b2, 0x5c574d, 0xb83b2a, '#272623', '#69655c', 0.10, 0.0],
    p3: { bgHex: 0xe5dfd1, fogHex: 0xebe6da, fogDensity: 0.007, zenithHex: 0xd8d5cb, horizonHex: 0xf4f0e6, keyHex: 0xfffaf0, groundBaseHex: 0xd9d0bc, starCount: 0 },
  },
};
