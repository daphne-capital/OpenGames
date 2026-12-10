/**
 * Lean Browser-Runtime Matrix Lookup Tables (`runtime-recipes.ts`).
 * Contains ONLY minimal runtime data needed by browser game bundles (audio tuning, tone juice scale,
 * lighting mood deltas, meta progression defaults, Axes 17-20 runtime knobs, and type guards)
 * without importing heavy CLI catalogs (`matrix-axes*`, `genre-catalog`, `matrix`, `matrix-prompt`).
 */

import type {
  ActiveDevice,
  LightingMoodId,
  MetaProgressionId,
  MusicMoodId,
  MusicTimbreId,
  SfxPresetId,
} from './types.ts';

export const AUDIO_STYLE_IDS = [
  'arcade-synth', 'chiptune-8bit', 'synthwave-retro', 'lofi-cozy', 'acoustic-tabletop',
  'dark-ambient', 'orchestral-epic', 'industrial-percussive', 'minimal-foley', 'silent-tactile',
  'jazz-noir', 'baroque-harpsichord', 'folk-acoustic', 'eastern-pentatonic', 'tribal-percussive',
  'chiptune-16bit-fm', 'synthwave-arp', 'cathedral-organ', 'bossa-lounge', 'celtic-tavern',
  'ambient-space-drone', 'funk-groove-bass', 'custom',
] as const;
export type AudioStyleId = (typeof AUDIO_STYLE_IDS)[number];

export const HUD_STYLE_IDS = [
  'cockpit-mfd', 'parchment-ribbon', 'minimal-floating', 'arcade-marquee', 'tactical-bezel',
  'pixel-frame', 'storybook-banner', 'diegetic-world', 'typewriter-dossier', 'comic-speech',
  'rpg-spellbook', 'broadcast-scoreboard', 'crt-terminal', 'minimal-floating-pips',
  'art-deco-marquee', 'hand-drawn-sketch', 'glass-frosted-card', 'retro-lcd-bezel', 'custom',
] as const;
export type HudStyleId = (typeof HUD_STYLE_IDS)[number];

export const TONE_IDS = [
  'heroic-epic', 'cozy-wholesome', 'tense-suspense', 'whimsical-playful', 'gritty-tactical',
  'melancholic-poetic', 'arcade-kinetic', 'satirical-absurd', 'cerebral-clinical', 'campy-pulp',
  'bittersweet-nostalgic', 'mythic-solemn', 'mischievous-heist', 'surreal-dreamlike', 'custom',
] as const;
export type ToneId = (typeof TONE_IDS)[number];

export const LIGHTING_MOOD_IDS = [
  'golden-hour', 'noir-chiaroscuro', 'overcast-mist', 'neon-night', 'candlelit-warm', 'harsh-desert',
  'abyssal-biolum', 'moonlit-silver', 'storm-electric', 'dawn-pastel', 'studio-flat',
  'aurora-polar', 'volcanic-ember', 'underwater-caustics', 'eclipse-crimson', 'custom',
] as const satisfies readonly LightingMoodId[];

export const META_PROGRESSION_IDS = [
  'score-only', 'star-rating-mastery', 'meta-currency-shop', 'unlock-codex', 'skill-tree-rpg',
  'ability-gate-keys', 'branching-endings', 'prestige-reset', 'daily-streak-calendar',
  'town-hub-rebuild', 'deck-relic-collection', 'season-ladder-elo', 'custom',
] as const satisfies readonly MetaProgressionId[];

export const PACING_IDS = [
  'zen-meditative', 'contemplative-turn', 'steady-adventure', 'tactical-deliberate', 'brisk-arcade',
  'frantic-bullethell', 'micro-burst-5sec', 'slow-burn-tension', 'rhythm-locked', 'custom',
] as const;
export type PacingId = (typeof PACING_IDS)[number];

export const CONTROL_SCHEME_IDS = [
  'universal-hybrid', 'one-hand-tap', 'pointer-drag-drop', 'twin-stick-aim', 'keyboard-precision',
  'mouse-only-tactical', 'typing-keyboard', 'touch-gesture-swipe', 'gamepad-first',
  'accessibility-one-switch', 'custom',
] as const;
export type ControlSchemeId = (typeof CONTROL_SCHEME_IDS)[number];

export const COLOR_PALETTE_MOOD_IDS = [
  'style-native', 'high-contrast-accessible', 'colorblind-okabe-ito', 'warm-sunset-analogous',
  'cool-nordic-triad', 'acid-cyber-complementary', 'sepia-archival', 'pastel-macaron',
  'monochrome-accent', 'jewel-rich', 'earth-terracotta', 'custom',
] as const;
export type ColorPaletteMoodId = (typeof COLOR_PALETTE_MOOD_IDS)[number];

export const FAIL_STATE_STYLE_IDS = [
  'permadeath-run', 'checkpoint-retry', 'lives-arcade', 'hp-respawn-penalty', 'no-fail-cozy',
  'undo-turn-rewind', 'extraction-lose-loot', 'time-over-score', 'ironman-hardcore', 'custom',
] as const;
export type FailStateStyleId = (typeof FAIL_STATE_STYLE_IDS)[number];

const AUDIO_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(AUDIO_STYLE_IDS);
const HUD_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(HUD_STYLE_IDS);
const TONE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(TONE_IDS);
const LIGHTING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(LIGHTING_MOOD_IDS);
const META_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(META_PROGRESSION_IDS);
const PACING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PACING_IDS);
const CONTROL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(CONTROL_SCHEME_IDS);
const PALETTE_MOOD_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(COLOR_PALETTE_MOOD_IDS);
const FAIL_STATE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(FAIL_STATE_STYLE_IDS);

export function isAudioStyleId(v: string | undefined | null): v is AudioStyleId { return typeof v === 'string' && AUDIO_SET.has(v); }
export function isHudStyleId(v: string | undefined | null): v is HudStyleId { return typeof v === 'string' && HUD_SET.has(v); }
export function isToneId(v: string | undefined | null): v is ToneId { return typeof v === 'string' && TONE_SET.has(v); }
export function isLightingMoodId(v: string | undefined | null): v is LightingMoodId { return typeof v === 'string' && LIGHTING_SET.has(v); }
export function isMetaProgressionId(v: string | undefined | null): v is MetaProgressionId { return typeof v === 'string' && META_SET.has(v); }
export function isPacingId(v: string | undefined | null): v is PacingId { return typeof v === 'string' && PACING_SET.has(v); }
export function isControlSchemeId(v: string | undefined | null): v is ControlSchemeId { return typeof v === 'string' && CONTROL_SET.has(v); }
export function isColorPaletteMoodId(v: string | undefined | null): v is ColorPaletteMoodId { return typeof v === 'string' && PALETTE_MOOD_SET.has(v); }
export function isFailStateStyleId(v: string | undefined | null): v is FailStateStyleId { return typeof v === 'string' && FAIL_STATE_SET.has(v); }

export interface RuntimeAudioStyle {
  readonly musicMood: MusicMoodId;
  readonly bpm: number;
  readonly scaleHz: readonly number[];
  readonly timbre: MusicTimbreId;
  readonly sfxPalette: readonly SfxPresetId[];
}

export interface RuntimeLightingMood {
  readonly keyTintHex: number;
  readonly keyIntensityScale: number;
  readonly hemiTintHex: number;
  readonly hemiIntensityScale: number;
  readonly rimTintHex: number;
  readonly rimIntensityScale: number;
  readonly fogTintHex: number;
  readonly fogDensityScale: number;
  readonly vignetteDelta: number;
  readonly exposureDelta: number;
  readonly ambient2dHex: number;
  readonly ambient2dAlpha: number;
}

export interface RuntimeMetaDefaults {
  readonly persistKeys: readonly string[];
  readonly hudBadgeFormat: string;
  readonly usesSaveStore: boolean;
}

export interface RuntimePacing {
  readonly telegraphScale: number;
  readonly waveCadenceSec: number;
  readonly sessionMinTarget: number;
  readonly hitstopScale: number;
  readonly pauseFriendly: boolean;
}

export interface RuntimeControlScheme {
  readonly primaryDevices: readonly ActiveDevice[];
  readonly touchLayout: 'stick-buttons' | 'dual-stick' | 'tap-only' | 'none';
  readonly oneHanded: boolean;
  readonly requiresPointer: boolean;
  readonly requiresKeyboard: boolean;
}

export interface RuntimeColorPaletteMood {
  readonly passthrough: boolean;
  readonly highContrast: boolean;
  readonly colorblindSafe: boolean;
  readonly swatchesHex: readonly string[];
  readonly accentHex: string;
  readonly dangerHex: string;
  readonly safeHex: string;
}

export interface RuntimeFailStateStyle {
  readonly canGameOver: boolean;
  readonly allowRewind: boolean;
  readonly resetsRun: boolean;
  readonly defaultLives: number;
  readonly penaltyKind: 'none' | 'score' | 'loot' | 'checkpoint' | 'run-reset' | 'save-wipe';
}

export const RUNTIME_AUDIO_STYLES: Readonly<Record<AudioStyleId, RuntimeAudioStyle>> = {
  'arcade-synth': { musicMood: 'arcade-drive', bpm: 132, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], sfxPalette: ['shoot', 'hit', 'explosion', 'coin', 'powerup', 'dash', 'alarm'] },
  'chiptune-8bit': { musicMood: 'cozy-chiptune', bpm: 124, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], sfxPalette: ['jump', 'land', 'coin', 'powerup', 'hit', 'victory', 'gameover'] },
  'synthwave-retro': { musicMood: 'synthwave-pulse', bpm: 118, timbre: 'synth', scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0], sfxPalette: ['laser', 'dash', 'explosion', 'powerup', 'alarm', 'uiClick'] },
  'lofi-cozy': { musicMood: 'cozy-chiptune', bpm: 88, timbre: 'lofi-keys', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88], sfxPalette: ['woodTap', 'chime', 'pageTurn', 'coin', 'uiHover', 'uiClick'] },
  'acoustic-tabletop': { musicMood: 'tactical-ambient', bpm: 92, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 349.23, 440.0, 493.88, 587.33], sfxPalette: ['cardFlip', 'woodTap', 'diceRoll', 'pageTurn', 'chime', 'swordClash'] },
  'dark-ambient': { musicMood: 'tactical-ambient', bpm: 72, timbre: 'dark-drone', scaleHz: [146.83, 164.81, 174.61, 220.0, 233.08, 293.66], sfxPalette: ['footstep', 'swordClash', 'alarm', 'hit', 'chime', 'splash'] },
  'orchestral-epic': { musicMood: 'custom', bpm: 110, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], sfxPalette: ['swordClash', 'chime', 'footstep', 'powerup', 'victory', 'gameover'] },
  'industrial-percussive': { musicMood: 'arcade-drive', bpm: 126, timbre: 'industrial', scaleHz: [130.81, 155.56, 174.61, 196.0, 233.08, 261.63], sfxPalette: ['hit', 'explosion', 'shoot', 'alarm', 'dash', 'land'] },
  'minimal-foley': { musicMood: 'custom', bpm: 96, timbre: 'lofi-keys', scaleHz: [261.63, 329.63, 392.0, 493.88, 523.25], sfxPalette: ['woodTap', 'chime', 'splash', 'footstep', 'uiClick', 'uiHover'] },
  'silent-tactile': { musicMood: 'none', bpm: 0, timbre: 'lofi-keys', scaleHz: [261.63, 329.63, 392.0, 523.25], sfxPalette: ['woodTap', 'cardFlip', 'chime', 'pageTurn', 'uiClick'] },
  'jazz-noir': { musicMood: 'tactical-ambient', bpm: 86, timbre: 'jazz-brush', scaleHz: [220.0, 261.63, 293.66, 311.13, 329.63, 392.0], sfxPalette: ['footstep', 'pageTurn', 'woodTap', 'uiClick', 'chime', 'alarm'] },
  'baroque-harpsichord': { musicMood: 'custom', bpm: 108, timbre: 'harpsichord', scaleHz: [293.66, 329.63, 349.23, 392.0, 440.0, 554.37], sfxPalette: ['swordClash', 'chime', 'pageTurn', 'cardFlip', 'victory', 'gameover'] },
  'folk-acoustic': { musicMood: 'cozy-chiptune', bpm: 104, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], sfxPalette: ['woodTap', 'splash', 'coin', 'chime', 'footstep', 'pageTurn'] },
  'eastern-pentatonic': { musicMood: 'tactical-ambient', bpm: 90, timbre: 'acoustic-pluck', scaleHz: [261.63, 293.66, 349.23, 392.0, 466.16, 523.25], sfxPalette: ['swordClash', 'chime', 'woodTap', 'dash', 'footstep', 'splash'] },
  'tribal-percussive': { musicMood: 'arcade-drive', bpm: 122, timbre: 'tribal-drums', scaleHz: [164.81, 196.0, 220.0, 246.94, 293.66, 329.63], sfxPalette: ['hit', 'land', 'dash', 'explosion', 'alarm', 'powerup'] },
  'chiptune-16bit-fm': { musicMood: 'arcade-drive', bpm: 136, timbre: 'fm-16bit', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], sfxPalette: ['shoot', 'jump', 'coin', 'powerup', 'explosion', 'victory', 'gameover'] },
  'synthwave-arp': { musicMood: 'synthwave-pulse', bpm: 124, timbre: 'synth-arp', scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0], sfxPalette: ['laser', 'dash', 'powerup', 'coin', 'explosion', 'uiClick'] },
  'cathedral-organ': { musicMood: 'tactical-ambient', bpm: 78, timbre: 'cathedral-organ', scaleHz: [146.83, 164.81, 174.61, 220.0, 233.08, 277.18], sfxPalette: ['chime', 'swordClash', 'pageTurn', 'alarm', 'victory', 'gameover'] },
  'bossa-lounge': { musicMood: 'cozy-chiptune', bpm: 102, timbre: 'electric-piano', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88], sfxPalette: ['woodTap', 'chime', 'cardFlip', 'coin', 'uiHover', 'uiClick'] },
  'celtic-tavern': { musicMood: 'cozy-chiptune', bpm: 114, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], sfxPalette: ['woodTap', 'coin', 'chime', 'diceRoll', 'footstep', 'victory'] },
  'ambient-space-drone': { musicMood: 'tactical-ambient', bpm: 66, timbre: 'space-pad', scaleHz: [196.0, 220.0, 246.94, 293.66, 329.63, 392.0], sfxPalette: ['chime', 'laser', 'alarm', 'uiHover', 'uiClick', 'powerup'] },
  'funk-groove-bass': { musicMood: 'arcade-drive', bpm: 116, timbre: 'electric-piano', scaleHz: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0], sfxPalette: ['coin', 'dash', 'jump', 'hit', 'powerup', 'victory'] },
  custom: { musicMood: 'custom', bpm: 110, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0], sfxPalette: ['uiClick', 'chime', 'hit', 'victory', 'gameover'] },
};

export const RUNTIME_TONE_SCALES: Readonly<Record<ToneId, number>> = {
  'heroic-epic': 1.1, 'cozy-wholesome': 0.72, 'tense-suspense': 0.9, 'whimsical-playful': 1.05,
  'gritty-tactical': 0.95, 'melancholic-poetic': 0.65, 'arcade-kinetic': 1.2, 'satirical-absurd': 1.15,
  'cerebral-clinical': 0.7, 'campy-pulp': 1.18, 'bittersweet-nostalgic': 0.76, 'mythic-solemn': 0.85,
  'mischievous-heist': 1.08, 'surreal-dreamlike': 0.68, custom: 1.0,
};

export const RUNTIME_LIGHTING_MOODS: Readonly<Record<LightingMoodId, RuntimeLightingMood>> = {
  'golden-hour': { keyTintHex: 0xffc978, keyIntensityScale: 1.12, hemiTintHex: 0xffdfad, hemiIntensityScale: 0.95, rimTintHex: 0xff8c42, rimIntensityScale: 1.25, fogTintHex: 0xe6b98a, fogDensityScale: 1.05, vignetteDelta: 0.04, exposureDelta: 0.04, ambient2dHex: 0xffb347, ambient2dAlpha: 0.14 },
  'noir-chiaroscuro': { keyTintHex: 0xe2e8f0, keyIntensityScale: 1.2, hemiTintHex: 0x334155, hemiIntensityScale: 0.55, rimTintHex: 0xf8fafc, rimIntensityScale: 1.35, fogTintHex: 0x0f1218, fogDensityScale: 1.35, vignetteDelta: 0.18, exposureDelta: -0.08, ambient2dHex: 0x090b10, ambient2dAlpha: 0.24 },
  'overcast-mist': { keyTintHex: 0xdbe4ee, keyIntensityScale: 0.82, hemiTintHex: 0xcbd5e1, hemiIntensityScale: 1.15, rimTintHex: 0x94a3b8, rimIntensityScale: 0.75, fogTintHex: 0xb8c5d6, fogDensityScale: 1.5, vignetteDelta: -0.02, exposureDelta: -0.02, ambient2dHex: 0xb8c5d6, ambient2dAlpha: 0.16 },
  'neon-night': { keyTintHex: 0x7dd3fc, keyIntensityScale: 0.95, hemiTintHex: 0x312e81, hemiIntensityScale: 0.85, rimTintHex: 0xf43f5e, rimIntensityScale: 1.4, fogTintHex: 0x160a2e, fogDensityScale: 1.15, vignetteDelta: 0.08, exposureDelta: 0.02, ambient2dHex: 0x1a0b38, ambient2dAlpha: 0.18 },
  'candlelit-warm': { keyTintHex: 0xffb454, keyIntensityScale: 0.9, hemiTintHex: 0x6b3e26, hemiIntensityScale: 0.72, rimTintHex: 0xff914d, rimIntensityScale: 1.1, fogTintHex: 0x261710, fogDensityScale: 1.3, vignetteDelta: 0.14, exposureDelta: -0.04, ambient2dHex: 0xff9f43, ambient2dAlpha: 0.16 },
  'harsh-desert': { keyTintHex: 0xfff0c2, keyIntensityScale: 1.28, hemiTintHex: 0xe6be8a, hemiIntensityScale: 1.05, rimTintHex: 0xffd166, rimIntensityScale: 0.9, fogTintHex: 0xdfc296, fogDensityScale: 0.95, vignetteDelta: 0.02, exposureDelta: 0.08, ambient2dHex: 0xf4c97e, ambient2dAlpha: 0.12 },
  'abyssal-biolum': { keyTintHex: 0x38e8d6, keyIntensityScale: 0.88, hemiTintHex: 0x0a2e4d, hemiIntensityScale: 0.78, rimTintHex: 0x9b5de5, rimIntensityScale: 1.35, fogTintHex: 0x041a2e, fogDensityScale: 1.45, vignetteDelta: 0.12, exposureDelta: -0.03, ambient2dHex: 0x06394d, ambient2dAlpha: 0.22 },
  'moonlit-silver': { keyTintHex: 0xc7dcff, keyIntensityScale: 0.86, hemiTintHex: 0x334e73, hemiIntensityScale: 0.82, rimTintHex: 0x93c5fd, rimIntensityScale: 1.2, fogTintHex: 0x152238, fogDensityScale: 1.25, vignetteDelta: 0.1, exposureDelta: -0.05, ambient2dHex: 0x20385e, ambient2dAlpha: 0.18 },
  'storm-electric': { keyTintHex: 0x99d6ff, keyIntensityScale: 1.1, hemiTintHex: 0x2b3a4a, hemiIntensityScale: 0.78, rimTintHex: 0x60efff, rimIntensityScale: 1.45, fogTintHex: 0x18232e, fogDensityScale: 1.35, vignetteDelta: 0.12, exposureDelta: 0.0, ambient2dHex: 0x1c3144, ambient2dAlpha: 0.2 },
  'dawn-pastel': { keyTintHex: 0xffd6cc, keyIntensityScale: 1.04, hemiTintHex: 0xd8e8f8, hemiIntensityScale: 1.12, rimTintHex: 0xf9a8d4, rimIntensityScale: 1.0, fogTintHex: 0xf2dce4, fogDensityScale: 0.92, vignetteDelta: -0.04, exposureDelta: 0.04, ambient2dHex: 0xfad2e1, ambient2dAlpha: 0.12 },
  'studio-flat': { keyTintHex: 0xffffff, keyIntensityScale: 1.0, hemiTintHex: 0xf1f5f9, hemiIntensityScale: 1.2, rimTintHex: 0xe2e8f0, rimIntensityScale: 0.65, fogTintHex: 0xe2e8f0, fogDensityScale: 0.5, vignetteDelta: -0.06, exposureDelta: 0.0, ambient2dHex: 0xffffff, ambient2dAlpha: 0.0 },
  'aurora-polar': { keyTintHex: 0x8ef9e6, keyIntensityScale: 0.92, hemiTintHex: 0x2d4a77, hemiIntensityScale: 0.88, rimTintHex: 0xb47cff, rimIntensityScale: 1.4, fogTintHex: 0x10233d, fogDensityScale: 1.2, vignetteDelta: 0.08, exposureDelta: -0.02, ambient2dHex: 0x38e8b8, ambient2dAlpha: 0.18 },
  'volcanic-ember': { keyTintHex: 0xff7b3d, keyIntensityScale: 1.18, hemiTintHex: 0x4a1d18, hemiIntensityScale: 0.7, rimTintHex: 0xffc145, rimIntensityScale: 1.45, fogTintHex: 0x2b120e, fogDensityScale: 1.4, vignetteDelta: 0.14, exposureDelta: 0.02, ambient2dHex: 0xff5a1f, ambient2dAlpha: 0.2 },
  'underwater-caustics': { keyTintHex: 0x7ef2ff, keyIntensityScale: 1.05, hemiTintHex: 0x155e75, hemiIntensityScale: 1.0, rimTintHex: 0x38bdf8, rimIntensityScale: 1.3, fogTintHex: 0x0c4a6e, fogDensityScale: 1.35, vignetteDelta: 0.06, exposureDelta: 0.0, ambient2dHex: 0x22d3ee, ambient2dAlpha: 0.18 },
  'eclipse-crimson': { keyTintHex: 0xff4d6d, keyIntensityScale: 0.88, hemiTintHex: 0x2a0f1c, hemiIntensityScale: 0.62, rimTintHex: 0xff9e7d, rimIntensityScale: 1.5, fogTintHex: 0x1a0810, fogDensityScale: 1.38, vignetteDelta: 0.18, exposureDelta: -0.06, ambient2dHex: 0xc9184a, ambient2dAlpha: 0.22 },
  custom: { keyTintHex: 0xffffff, keyIntensityScale: 1.0, hemiTintHex: 0xffffff, hemiIntensityScale: 1.0, rimTintHex: 0xffffff, rimIntensityScale: 1.0, fogTintHex: 0xffffff, fogDensityScale: 1.0, vignetteDelta: 0.0, exposureDelta: 0.0, ambient2dHex: 0xffffff, ambient2dAlpha: 0.0 },
};

export const RUNTIME_META_DEFAULTS: Readonly<Record<MetaProgressionId, RuntimeMetaDefaults>> = {
  'score-only': { persistKeys: ['bestScore'], hudBadgeFormat: 'BEST {score}', usesSaveStore: true },
  'star-rating-mastery': { persistKeys: ['stageStars', 'bestTimes'], hudBadgeFormat: '{stars}/{maxStars} ★', usesSaveStore: true },
  'meta-currency-shop': { persistKeys: ['metaCurrency', 'upgrades'], hudBadgeFormat: '{currency} SHARDS', usesSaveStore: true },
  'unlock-codex': { persistKeys: ['discoveredIds', 'codexPct'], hudBadgeFormat: 'CODEX {count}/{total}', usesSaveStore: true },
  'skill-tree-rpg': { persistKeys: ['xp', 'level', 'unlockedNodes'], hudBadgeFormat: 'LV {level} · {sp} SP', usesSaveStore: true },
  'ability-gate-keys': { persistKeys: ['abilities', 'visitedRooms'], hudBadgeFormat: 'RELICS {count}/{total}', usesSaveStore: true },
  'branching-endings': { persistKeys: ['endingsSeen', 'storyFlags'], hudBadgeFormat: 'ENDINGS {count}/{total}', usesSaveStore: true },
  'prestige-reset': { persistKeys: ['prestigeRank', 'permMultiplier'], hudBadgeFormat: 'PRESTIGE ×{mult}', usesSaveStore: true },
  'daily-streak-calendar': { persistKeys: ['dailyStreak', 'completedDates', 'bestDailyScore'], hudBadgeFormat: 'STREAK {days}d', usesSaveStore: true },
  'town-hub-rebuild': { persistKeys: ['hubBuildings', 'townTier', 'resources'], hudBadgeFormat: 'TOWN LV {tier}', usesSaveStore: true },
  'deck-relic-collection': { persistKeys: ['unlockedCards', 'unlockedRelics', 'bestAscension'], hudBadgeFormat: 'DECK {cards}/{total}', usesSaveStore: true },
  'season-ladder-elo': { persistKeys: ['eloRating', 'division', 'winStreak'], hudBadgeFormat: '{division} · {elo} ELO', usesSaveStore: true },
  custom: { persistKeys: ['progress'], hudBadgeFormat: 'RANK {rank}', usesSaveStore: false },
};

export const RUNTIME_PACING: Readonly<Record<PacingId, RuntimePacing>> = {
  'zen-meditative': { telegraphScale: 1.4, waveCadenceSec: 45, sessionMinTarget: 10, hitstopScale: 0.4, pauseFriendly: true },
  'contemplative-turn': { telegraphScale: 1.35, waveCadenceSec: 0, sessionMinTarget: 12, hitstopScale: 0.5, pauseFriendly: true },
  'steady-adventure': { telegraphScale: 1.0, waveCadenceSec: 30, sessionMinTarget: 8, hitstopScale: 1.0, pauseFriendly: true },
  'tactical-deliberate': { telegraphScale: 1.15, waveCadenceSec: 35, sessionMinTarget: 10, hitstopScale: 0.85, pauseFriendly: true },
  'brisk-arcade': { telegraphScale: 0.9, waveCadenceSec: 22, sessionMinTarget: 5, hitstopScale: 1.15, pauseFriendly: false },
  'frantic-bullethell': { telegraphScale: 0.85, waveCadenceSec: 18, sessionMinTarget: 4, hitstopScale: 1.2, pauseFriendly: false },
  'micro-burst-5sec': { telegraphScale: 0.85, waveCadenceSec: 5, sessionMinTarget: 3, hitstopScale: 1.25, pauseFriendly: false },
  'slow-burn-tension': { telegraphScale: 1.2, waveCadenceSec: 40, sessionMinTarget: 9, hitstopScale: 0.8, pauseFriendly: true },
  'rhythm-locked': { telegraphScale: 0.95, waveCadenceSec: 16, sessionMinTarget: 4, hitstopScale: 1.1, pauseFriendly: false },
  custom: { telegraphScale: 1.0, waveCadenceSec: 25, sessionMinTarget: 6, hitstopScale: 1.0, pauseFriendly: true },
};

export const RUNTIME_CONTROL_SCHEMES: Readonly<Record<ControlSchemeId, RuntimeControlScheme>> = {
  'universal-hybrid': { primaryDevices: ['keyboard', 'mouse', 'gamepad', 'touch'], touchLayout: 'stick-buttons', oneHanded: false, requiresPointer: false, requiresKeyboard: false },
  'one-hand-tap': { primaryDevices: ['touch', 'mouse', 'keyboard'], touchLayout: 'tap-only', oneHanded: true, requiresPointer: false, requiresKeyboard: false },
  'pointer-drag-drop': { primaryDevices: ['mouse', 'touch', 'keyboard'], touchLayout: 'tap-only', oneHanded: true, requiresPointer: true, requiresKeyboard: false },
  'twin-stick-aim': { primaryDevices: ['keyboard', 'mouse', 'gamepad', 'touch'], touchLayout: 'dual-stick', oneHanded: false, requiresPointer: false, requiresKeyboard: false },
  'keyboard-precision': { primaryDevices: ['keyboard', 'gamepad', 'touch'], touchLayout: 'stick-buttons', oneHanded: false, requiresPointer: false, requiresKeyboard: true },
  'mouse-only-tactical': { primaryDevices: ['mouse', 'touch', 'keyboard'], touchLayout: 'tap-only', oneHanded: true, requiresPointer: true, requiresKeyboard: false },
  'typing-keyboard': { primaryDevices: ['keyboard'], touchLayout: 'none', oneHanded: false, requiresPointer: false, requiresKeyboard: true },
  'touch-gesture-swipe': { primaryDevices: ['touch', 'mouse', 'keyboard'], touchLayout: 'tap-only', oneHanded: true, requiresPointer: true, requiresKeyboard: false },
  'gamepad-first': { primaryDevices: ['gamepad', 'keyboard', 'touch'], touchLayout: 'stick-buttons', oneHanded: false, requiresPointer: false, requiresKeyboard: false },
  'accessibility-one-switch': { primaryDevices: ['keyboard', 'mouse', 'touch', 'gamepad'], touchLayout: 'tap-only', oneHanded: true, requiresPointer: false, requiresKeyboard: false },
  custom: { primaryDevices: ['keyboard', 'mouse', 'gamepad', 'touch'], touchLayout: 'stick-buttons', oneHanded: false, requiresPointer: false, requiresKeyboard: false },
};

export const RUNTIME_COLOR_PALETTE_MOODS: Readonly<Record<ColorPaletteMoodId, RuntimeColorPaletteMood>> = {
  'style-native': { passthrough: true, highContrast: false, colorblindSafe: false, swatchesHex: [], accentHex: '', dangerHex: '', safeHex: '' },
  'high-contrast-accessible': { passthrough: false, highContrast: true, colorblindSafe: true, swatchesHex: ['#FFFFFF', '#000000', '#FFD600', '#00E5FF', '#FF3B30', '#00E676'], accentHex: '#FFD600', dangerHex: '#FF3B30', safeHex: '#00E676' },
  'colorblind-okabe-ito': { passthrough: false, highContrast: true, colorblindSafe: true, swatchesHex: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7'], accentHex: '#56B4E9', dangerHex: '#D55E00', safeHex: '#009E73' },
  'warm-sunset-analogous': { passthrough: false, highContrast: false, colorblindSafe: false, swatchesHex: ['#FF6B35', '#F7931E', '#FFD166', '#D64550', '#5E2B41'], accentHex: '#FF6B35', dangerHex: '#D64550', safeHex: '#FFD166' },
  'cool-nordic-triad': { passthrough: false, highContrast: false, colorblindSafe: true, swatchesHex: ['#2E3440', '#5E81AC', '#88C0D0', '#EBCB8B', '#BF616A'], accentHex: '#88C0D0', dangerHex: '#BF616A', safeHex: '#A3BE8C' },
  'acid-cyber-complementary': { passthrough: false, highContrast: true, colorblindSafe: false, swatchesHex: ['#0B0718', '#00F5D4', '#FF007F', '#D9FF00', '#7B2CBF'], accentHex: '#00F5D4', dangerHex: '#FF007F', safeHex: '#D9FF00' },
  'sepia-archival': { passthrough: false, highContrast: false, colorblindSafe: true, swatchesHex: ['#F3E8D2', '#C9B18A', '#7A5C3E', '#3B2A1A', '#9E3B2E'], accentHex: '#7A5C3E', dangerHex: '#9E3B2E', safeHex: '#4E6B48' },
  'pastel-macaron': { passthrough: false, highContrast: false, colorblindSafe: false, swatchesHex: ['#FFF5F7', '#FFB5C2', '#A8E6CF', '#FFD3B6', '#C7CEEA'], accentHex: '#FF8FA3', dangerHex: '#E06C75', safeHex: '#6CC4A1' },
  'monochrome-accent': { passthrough: false, highContrast: true, colorblindSafe: true, swatchesHex: ['#111317', '#2B303A', '#94A3B8', '#F8FAFC', '#EF4444'], accentHex: '#EF4444', dangerHex: '#EF4444', safeHex: '#F8FAFC' },
  'jewel-rich': { passthrough: false, highContrast: false, colorblindSafe: false, swatchesHex: ['#141124', '#1E40AF', '#047857', '#B91C1C', '#D97706'], accentHex: '#D97706', dangerHex: '#B91C1C', safeHex: '#047857' },
  'earth-terracotta': { passthrough: false, highContrast: false, colorblindSafe: true, swatchesHex: ['#F4EDE1', '#C86D4A', '#8C4A32', '#5C6E4E', '#3A2E28'], accentHex: '#C86D4A', dangerHex: '#A63A2B', safeHex: '#5C6E4E' },
  custom: { passthrough: true, highContrast: false, colorblindSafe: false, swatchesHex: [], accentHex: '', dangerHex: '', safeHex: '' },
};

export const RUNTIME_FAIL_STATE_STYLES: Readonly<Record<FailStateStyleId, RuntimeFailStateStyle>> = {
  'permadeath-run': { canGameOver: true, allowRewind: false, resetsRun: true, defaultLives: 1, penaltyKind: 'run-reset' },
  'checkpoint-retry': { canGameOver: true, allowRewind: false, resetsRun: false, defaultLives: 0, penaltyKind: 'checkpoint' },
  'lives-arcade': { canGameOver: true, allowRewind: false, resetsRun: true, defaultLives: 3, penaltyKind: 'run-reset' },
  'hp-respawn-penalty': { canGameOver: true, allowRewind: false, resetsRun: false, defaultLives: 0, penaltyKind: 'score' },
  'no-fail-cozy': { canGameOver: false, allowRewind: true, resetsRun: false, defaultLives: 0, penaltyKind: 'none' },
  'undo-turn-rewind': { canGameOver: false, allowRewind: true, resetsRun: false, defaultLives: 0, penaltyKind: 'none' },
  'extraction-lose-loot': { canGameOver: true, allowRewind: false, resetsRun: true, defaultLives: 1, penaltyKind: 'loot' },
  'time-over-score': { canGameOver: true, allowRewind: false, resetsRun: true, defaultLives: 1, penaltyKind: 'score' },
  'ironman-hardcore': { canGameOver: true, allowRewind: false, resetsRun: true, defaultLives: 1, penaltyKind: 'save-wipe' },
  custom: { canGameOver: true, allowRewind: false, resetsRun: false, defaultLives: 3, penaltyKind: 'checkpoint' },
};

export function getRuntimeAudioStyle(id?: AudioStyleId | string | null): RuntimeAudioStyle {
  return isAudioStyleId(id) ? RUNTIME_AUDIO_STYLES[id] : RUNTIME_AUDIO_STYLES.custom;
}
export function getRuntimeToneScale(id?: ToneId | string | null): number {
  return isToneId(id) ? RUNTIME_TONE_SCALES[id] : RUNTIME_TONE_SCALES.custom;
}
export function getRuntimeLightingMood(id?: LightingMoodId | string | null): RuntimeLightingMood {
  return isLightingMoodId(id) ? RUNTIME_LIGHTING_MOODS[id] : RUNTIME_LIGHTING_MOODS.custom;
}
export function getRuntimeMetaDefaults(id?: MetaProgressionId | string | null): RuntimeMetaDefaults {
  return isMetaProgressionId(id) ? RUNTIME_META_DEFAULTS[id] : RUNTIME_META_DEFAULTS.custom;
}
export function getRuntimePacing(id?: PacingId | string | null): RuntimePacing {
  return isPacingId(id) ? RUNTIME_PACING[id] : RUNTIME_PACING.custom;
}
export function resolveTelegraphSec(baseSec: number, pacing?: PacingId | string | null): number {
  const scaled = baseSec * getRuntimePacing(pacing).telegraphScale;
  return Math.max(0.5, Math.round(scaled * 1000) / 1000);
}
export function getRuntimeControlScheme(id?: ControlSchemeId | string | null): RuntimeControlScheme {
  return isControlSchemeId(id) ? RUNTIME_CONTROL_SCHEMES[id] : RUNTIME_CONTROL_SCHEMES.custom;
}
export function getRuntimeColorPaletteMood(id?: ColorPaletteMoodId | string | null): RuntimeColorPaletteMood {
  return isColorPaletteMoodId(id) ? RUNTIME_COLOR_PALETTE_MOODS[id] : RUNTIME_COLOR_PALETTE_MOODS['style-native'];
}
export function getRuntimeFailStateStyle(id?: FailStateStyleId | string | null): RuntimeFailStateStyle {
  return isFailStateStyleId(id) ? RUNTIME_FAIL_STATE_STYLES[id] : RUNTIME_FAIL_STATE_STYLES.custom;
}
