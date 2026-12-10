/**
 * Lean Browser-Runtime Matrix Lookup Tables (`runtime-recipes.ts`).
 * Contains ONLY minimal runtime data needed by browser game bundles (audio tuning, tone juice scale,
 * lighting mood deltas, meta progression defaults, and type guards) without importing heavy CLI catalogs.
 */

import type { LightingMoodId, MetaProgressionId, MusicMoodId, MusicTimbreId } from './types.ts';

export const AUDIO_STYLE_IDS = [
  'arcade-synth', 'chiptune-8bit', 'synthwave-retro', 'lofi-cozy', 'acoustic-tabletop',
  'dark-ambient', 'orchestral-epic', 'industrial-percussive', 'minimal-foley', 'silent-tactile',
  'jazz-noir', 'baroque-harpsichord', 'folk-acoustic', 'eastern-pentatonic', 'tribal-percussive',
  'chiptune-16bit-fm', 'custom',
] as const;
export type AudioStyleId = (typeof AUDIO_STYLE_IDS)[number];

export const HUD_STYLE_IDS = [
  'cockpit-mfd', 'parchment-ribbon', 'minimal-floating', 'arcade-marquee', 'tactical-bezel',
  'pixel-frame', 'storybook-banner', 'diegetic-world', 'typewriter-dossier', 'comic-speech',
  'rpg-spellbook', 'broadcast-scoreboard', 'crt-terminal', 'custom',
] as const;
export type HudStyleId = (typeof HUD_STYLE_IDS)[number];

export const TONE_IDS = [
  'heroic-epic', 'cozy-wholesome', 'tense-suspense', 'whimsical-playful', 'gritty-tactical',
  'melancholic-poetic', 'arcade-kinetic', 'satirical-absurd', 'cerebral-clinical', 'campy-pulp', 'custom',
] as const;
export type ToneId = (typeof TONE_IDS)[number];

export const LIGHTING_MOOD_IDS = [
  'golden-hour', 'noir-chiaroscuro', 'overcast-mist', 'neon-night', 'candlelit-warm', 'harsh-desert',
  'abyssal-biolum', 'moonlit-silver', 'storm-electric', 'dawn-pastel', 'studio-flat', 'custom',
] as const satisfies readonly LightingMoodId[];

export const META_PROGRESSION_IDS = [
  'score-only', 'star-rating-mastery', 'meta-currency-shop', 'unlock-codex', 'skill-tree-rpg',
  'ability-gate-keys', 'branching-endings', 'prestige-reset', 'custom',
] as const satisfies readonly MetaProgressionId[];

const AUDIO_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(AUDIO_STYLE_IDS);
const HUD_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(HUD_STYLE_IDS);
const TONE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(TONE_IDS);
const LIGHTING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(LIGHTING_MOOD_IDS);
const META_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(META_PROGRESSION_IDS);

export function isAudioStyleId(v: string | undefined | null): v is AudioStyleId { return typeof v === 'string' && AUDIO_SET.has(v); }
export function isHudStyleId(v: string | undefined | null): v is HudStyleId { return typeof v === 'string' && HUD_SET.has(v); }
export function isToneId(v: string | undefined | null): v is ToneId { return typeof v === 'string' && TONE_SET.has(v); }
export function isLightingMoodId(v: string | undefined | null): v is LightingMoodId { return typeof v === 'string' && LIGHTING_SET.has(v); }
export function isMetaProgressionId(v: string | undefined | null): v is MetaProgressionId { return typeof v === 'string' && META_SET.has(v); }

export interface RuntimeAudioStyle {
  readonly musicMood: MusicMoodId;
  readonly bpm: number;
  readonly scaleHz: readonly number[];
  readonly timbre: MusicTimbreId;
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

export const RUNTIME_AUDIO_STYLES: Readonly<Record<AudioStyleId, RuntimeAudioStyle>> = {
  'arcade-synth': { musicMood: 'arcade-drive', bpm: 132, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
  'chiptune-8bit': { musicMood: 'cozy-chiptune', bpm: 124, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
  'synthwave-retro': { musicMood: 'synthwave-pulse', bpm: 118, timbre: 'synth', scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0] },
  'lofi-cozy': { musicMood: 'cozy-chiptune', bpm: 88, timbre: 'lofi-keys', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88] },
  'acoustic-tabletop': { musicMood: 'tactical-ambient', bpm: 92, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 349.23, 440.0, 493.88, 587.33] },
  'dark-ambient': { musicMood: 'tactical-ambient', bpm: 72, timbre: 'dark-drone', scaleHz: [146.83, 164.81, 174.61, 220.0, 233.08, 293.66] },
  'orchestral-epic': { musicMood: 'custom', bpm: 110, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33] },
  'industrial-percussive': { musicMood: 'arcade-drive', bpm: 126, timbre: 'industrial', scaleHz: [130.81, 155.56, 174.61, 196.0, 233.08, 261.63] },
  'minimal-foley': { musicMood: 'custom', bpm: 96, timbre: 'lofi-keys', scaleHz: [261.63, 329.63, 392.0, 493.88, 523.25] },
  'silent-tactile': { musicMood: 'none', bpm: 0, timbre: 'lofi-keys', scaleHz: [261.63, 329.63, 392.0, 523.25] },
  'jazz-noir': { musicMood: 'tactical-ambient', bpm: 86, timbre: 'jazz-brush', scaleHz: [220.0, 261.63, 293.66, 311.13, 329.63, 392.0] },
  'baroque-harpsichord': { musicMood: 'custom', bpm: 108, timbre: 'harpsichord', scaleHz: [293.66, 329.63, 349.23, 392.0, 440.0, 554.37] },
  'folk-acoustic': { musicMood: 'cozy-chiptune', bpm: 104, timbre: 'acoustic-pluck', scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33] },
  'eastern-pentatonic': { musicMood: 'tactical-ambient', bpm: 90, timbre: 'acoustic-pluck', scaleHz: [261.63, 293.66, 349.23, 392.0, 466.16, 523.25] },
  'tribal-percussive': { musicMood: 'arcade-drive', bpm: 122, timbre: 'tribal-drums', scaleHz: [164.81, 196.0, 220.0, 246.94, 293.66, 329.63] },
  'chiptune-16bit-fm': { musicMood: 'arcade-drive', bpm: 136, timbre: 'fm-16bit', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
  custom: { musicMood: 'custom', bpm: 110, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0] },
};

export const RUNTIME_TONE_SCALES: Readonly<Record<ToneId, number>> = {
  'heroic-epic': 1.1, 'cozy-wholesome': 0.72, 'tense-suspense': 0.9, 'whimsical-playful': 1.05,
  'gritty-tactical': 0.95, 'melancholic-poetic': 0.65, 'arcade-kinetic': 1.2, 'satirical-absurd': 1.15,
  'cerebral-clinical': 0.7, 'campy-pulp': 1.18, custom: 1.0,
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
  custom: { persistKeys: ['progress'], hudBadgeFormat: 'RANK {rank}', usesSaveStore: false },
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
