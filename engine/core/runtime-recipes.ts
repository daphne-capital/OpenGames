/**
 * Lean Browser-Runtime Matrix Lookup Tables (`runtime-recipes.ts`).
 * Contains ONLY minimal runtime data needed by browser game bundles (audio tuning, tone juice scale,
 * lighting mood deltas, meta progression defaults, Axes 17-28 runtime knobs, and type guards)
 * without importing heavy CLI catalogs (`matrix-axes*`, `genre-catalog`, `matrix`, `matrix-prompt*`).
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
  'ambient-space-drone', 'funk-groove-bass',
  'chamber-strings', 'desert-oud-percussion', 'surf-rock-twang', 'glitch-idm-breaks',
  'vaporwave-slowed', 'sonar-submerged-ping',
  'zen-koto-chimes', 'colosseum-brass-drums', 'tropical-steel-pan', 'dub-bass-echo',
  'mallsoft-muzak', 'clockwork-music-box', 'custom',
] as const;
export type AudioStyleId = (typeof AUDIO_STYLE_IDS)[number];

export const HUD_STYLE_IDS = [
  'cockpit-mfd', 'parchment-ribbon', 'minimal-floating', 'arcade-marquee', 'tactical-bezel',
  'pixel-frame', 'storybook-banner', 'diegetic-world', 'typewriter-dossier', 'comic-speech',
  'rpg-spellbook', 'broadcast-scoreboard', 'crt-terminal', 'minimal-floating-pips',
  'art-deco-marquee', 'hand-drawn-sketch', 'glass-frosted-card', 'retro-lcd-bezel',
  'sonar-scope-dial', 'courtroom-evidence-bar', 'potion-shelf-ribbon', 'railroad-timetable',
  'brutalist-monolith-bar', 'camera-viewfinder-hud', 'atc-radar-strip', 'zen-calligraphy-bar',
  'gladiator-banner-crest', 'custom',
] as const;
export type HudStyleId = (typeof HUD_STYLE_IDS)[number];

export const TONE_IDS = [
  'heroic-epic', 'cozy-wholesome', 'tense-suspense', 'whimsical-playful', 'gritty-tactical',
  'melancholic-poetic', 'arcade-kinetic', 'satirical-absurd', 'cerebral-clinical', 'campy-pulp',
  'bittersweet-nostalgic', 'mythic-solemn', 'mischievous-heist', 'surreal-dreamlike',
  'hardboiled-cynical', 'cozy-pastoral-warm', 'frantic-slapstick', 'occult-esoteric',
  'hopeful-solarpunk', 'serene-contemplative', 'triumphant-sporting', 'eccentric-whimsy',
  'investigative-cerebral', 'custom',
] as const;
export type ToneId = (typeof TONE_IDS)[number];

export const LIGHTING_MOOD_IDS = [
  'golden-hour', 'noir-chiaroscuro', 'overcast-mist', 'neon-night', 'candlelit-warm', 'harsh-desert',
  'abyssal-biolum', 'moonlit-silver', 'storm-electric', 'dawn-pastel', 'studio-flat',
  'aurora-polar', 'volcanic-ember', 'underwater-caustics', 'eclipse-crimson',
  'foggy-gaslamp', 'neon-rain-wet', 'sunlit-dust-motes', 'biolum-cavern-indigo',
  'zen-morning-mist', 'fluorescent-mall-haze', 'torchlit-colosseum', 'savanna-golden-dust', 'custom',
] as const satisfies readonly LightingMoodId[];

export const META_PROGRESSION_IDS = [
  'score-only', 'star-rating-mastery', 'meta-currency-shop', 'unlock-codex', 'skill-tree-rpg',
  'ability-gate-keys', 'branching-endings', 'prestige-reset', 'daily-streak-calendar',
  'town-hub-rebuild', 'deck-relic-collection', 'season-ladder-elo',
  'museum-artifact-gallery', 'recipe-grimoire-book', 'fleet-garage-hangar',
  'photo-field-journal', 'knowledge-clue-board', 'gladiator-hall-of-fame', 'blueprint-tech-tree',
  'custom',
] as const satisfies readonly MetaProgressionId[];

export const PACING_IDS = [
  'zen-meditative', 'contemplative-turn', 'steady-adventure', 'tactical-deliberate', 'brisk-arcade',
  'frantic-bullethell', 'micro-burst-5sec', 'slow-burn-tension', 'rhythm-locked',
  'escalating-crescendo', 'turn-timed-blitz', 'custom',
] as const;
export type PacingId = (typeof PACING_IDS)[number];

export const CONTROL_SCHEME_IDS = [
  'universal-hybrid', 'one-hand-tap', 'pointer-drag-drop', 'twin-stick-aim', 'keyboard-precision',
  'mouse-only-tactical', 'typing-keyboard', 'touch-gesture-swipe', 'gamepad-first',
  'accessibility-one-switch', 'radial-wheel-menu', 'voice-or-macro-hotkeys', 'custom',
] as const;
export type ControlSchemeId = (typeof CONTROL_SCHEME_IDS)[number];

export const COLOR_PALETTE_MOOD_IDS = [
  'style-native', 'high-contrast-accessible', 'colorblind-okabe-ito', 'warm-sunset-analogous',
  'cool-nordic-triad', 'acid-cyber-complementary', 'sepia-archival', 'pastel-macaron',
  'monochrome-accent', 'jewel-rich', 'earth-terracotta',
  'colorblind-deuteranopia-safe', 'cyber-amber-terminal', 'botanical-sage-cream', 'custom',
] as const;
export type ColorPaletteMoodId = (typeof COLOR_PALETTE_MOOD_IDS)[number];

export const FAIL_STATE_STYLE_IDS = [
  'permadeath-run', 'checkpoint-retry', 'lives-arcade', 'hp-respawn-penalty', 'no-fail-cozy',
  'undo-turn-rewind', 'extraction-lose-loot', 'time-over-score', 'ironman-hardcore',
  'bankruptcy-debt-bailout', 'narrative-branch-consequence', 'custom',
] as const;
export type FailStateStyleId = (typeof FAIL_STATE_STYLE_IDS)[number];

export const COMBAT_STYLE_IDS = [
  'non-violent-puzzle', 'melee-combo-parry', 'projectile-ranged', 'turn-tactical-grid',
  'card-synergy-combo', 'stealth-takedown', 'physics-collision-knockback', 'tower-automated',
  'economy-trade-outbid', 'dodge-graze-survival', 'custom',
] as const;
export type CombatStyleId = (typeof COMBAT_STYLE_IDS)[number];

export const AI_BEHAVIOR_IDS = [
  'pattern-choreographed', 'swarm-flocking', 'tactical-flanking', 'stealth-patrol-alert',
  'adaptive-director', 'utility-colony-needs', 'card-heuristic-bot', 'racing-spline-rival',
  'boss-phase-scripted', 'passive-ambient-wildlife', 'custom',
] as const;
export type AiBehaviorId = (typeof AI_BEHAVIOR_IDS)[number];

export const VFX_DENSITY_IDS = [
  'minimal-clean', 'crisp-tactile', 'juicy-arcade', 'cinematic-atmospheric',
  'retro-pixel-burst', 'ink-calligraphic', 'reduced-accessibility', 'custom',
] as const;
export type VfxDensityId = (typeof VFX_DENSITY_IDS)[number];

export const SESSION_LENGTH_IDS = [
  'micro-2min', 'coffee-break-5min', 'arcade-10min', 'roguelike-25min',
  'campaign-episodic', 'endless-chill', 'daily-one-shot', 'custom',
] as const;
export type SessionLengthId = (typeof SESSION_LENGTH_IDS)[number];

export const ECONOMY_MODEL_IDS = [
  'none-pure-skill', 'score-multiplier-chain', 'single-gold-shop', 'multi-resource-gather',
  'energy-action-points', 'ammo-scarcity-survival', 'deck-mana-curve', 'market-supply-demand',
  'gacha-loot-drops', 'custom',
] as const;
export type EconomyModelId = (typeof ECONOMY_MODEL_IDS)[number];

export const NARRATIVE_DELIVERY_IDS = [
  'none-pure-arcade', 'environmental-props', 'bark-floating-bubbles', 'visual-novel-portraits',
  'codex-lore-entries', 'radio-codec-comms', 'branching-choice-tree', 'procedural-chronicle-log',
  'custom',
] as const;
export type NarrativeDeliveryId = (typeof NARRATIVE_DELIVERY_IDS)[number];

export const PHYSICS_FEEL_IDS = [
  'snappy-instant', 'weighty-momentum', 'floaty-low-gravity', 'drifty-ice-arc',
  'tank-heavy-turn', 'elastic-bouncy', 'grid-step-crisp', 'tactile-board-snap',
  'custom',
] as const;
export type PhysicsFeelId = (typeof PHYSICS_FEEL_IDS)[number];

export const CAMERA_JUICE_IDS = [
  'locked-static', 'gentle-follow', 'dynamic-lookahead', 'cinematic-dolly-zoom',
  'punched-impact-shake', 'tactical-pan-zoom', 'motion-safe-reduced', 'custom',
] as const;
export type CameraJuiceId = (typeof CAMERA_JUICE_IDS)[number];

const AUDIO_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(AUDIO_STYLE_IDS);
const HUD_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(HUD_STYLE_IDS);
const TONE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(TONE_IDS);
const LIGHTING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(LIGHTING_MOOD_IDS);
const META_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(META_PROGRESSION_IDS);
const PACING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PACING_IDS);
const CONTROL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(CONTROL_SCHEME_IDS);
const PALETTE_MOOD_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(COLOR_PALETTE_MOOD_IDS);
const FAIL_STATE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(FAIL_STATE_STYLE_IDS);
const COMBAT_STYLE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(COMBAT_STYLE_IDS);
const AI_BEHAVIOR_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(AI_BEHAVIOR_IDS);
const VFX_DENSITY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(VFX_DENSITY_IDS);
const SESSION_LENGTH_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(SESSION_LENGTH_IDS);
const ECONOMY_MODEL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(ECONOMY_MODEL_IDS);
const NARRATIVE_DELIVERY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(NARRATIVE_DELIVERY_IDS);
const PHYSICS_FEEL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PHYSICS_FEEL_IDS);
const CAMERA_JUICE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(CAMERA_JUICE_IDS);

export function isAudioStyleId(v: string | undefined | null): v is AudioStyleId { return typeof v === 'string' && AUDIO_SET.has(v); }
export function isHudStyleId(v: string | undefined | null): v is HudStyleId { return typeof v === 'string' && HUD_SET.has(v); }
export function isToneId(v: string | undefined | null): v is ToneId { return typeof v === 'string' && TONE_SET.has(v); }
export function isLightingMoodId(v: string | undefined | null): v is LightingMoodId { return typeof v === 'string' && LIGHTING_SET.has(v); }
export function isMetaProgressionId(v: string | undefined | null): v is MetaProgressionId { return typeof v === 'string' && META_SET.has(v); }
export function isPacingId(v: string | undefined | null): v is PacingId { return typeof v === 'string' && PACING_SET.has(v); }
export function isControlSchemeId(v: string | undefined | null): v is ControlSchemeId { return typeof v === 'string' && CONTROL_SET.has(v); }
export function isColorPaletteMoodId(v: string | undefined | null): v is ColorPaletteMoodId { return typeof v === 'string' && PALETTE_MOOD_SET.has(v); }
export function isFailStateStyleId(v: string | undefined | null): v is FailStateStyleId { return typeof v === 'string' && FAIL_STATE_SET.has(v); }
export function isCombatStyleId(v: string | undefined | null): v is CombatStyleId { return typeof v === 'string' && COMBAT_STYLE_SET.has(v); }
export function isAiBehaviorId(v: string | undefined | null): v is AiBehaviorId { return typeof v === 'string' && AI_BEHAVIOR_SET.has(v); }
export function isVfxDensityId(v: string | undefined | null): v is VfxDensityId { return typeof v === 'string' && VFX_DENSITY_SET.has(v); }
export function isSessionLengthId(v: string | undefined | null): v is SessionLengthId { return typeof v === 'string' && SESSION_LENGTH_SET.has(v); }
export function isEconomyModelId(v: string | undefined | null): v is EconomyModelId { return typeof v === 'string' && ECONOMY_MODEL_SET.has(v); }
export function isNarrativeDeliveryId(v: string | undefined | null): v is NarrativeDeliveryId { return typeof v === 'string' && NARRATIVE_DELIVERY_SET.has(v); }
export function isPhysicsFeelId(v: string | undefined | null): v is PhysicsFeelId { return typeof v === 'string' && PHYSICS_FEEL_SET.has(v); }
export function isCameraJuiceId(v: string | undefined | null): v is CameraJuiceId { return typeof v === 'string' && CAMERA_JUICE_SET.has(v); }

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

export interface RuntimeCombatStyle {
  readonly telegraphFloorSec: number;
  readonly hitstopMs: number;
  readonly usesProjectiles: boolean;
  readonly usesMeleeArc: boolean;
  readonly nonViolent: boolean;
}

export interface RuntimeAiBehavior {
  readonly usesSteering: boolean;
  readonly usesPathfinding: boolean;
  readonly usesVisionCone: boolean;
  readonly usesDirector: boolean;
  readonly reactionCadenceSec: number;
}

export interface RuntimeVfxDensity {
  readonly particleScale: number;
  readonly flashScale: number;
  readonly trailScale: number;
  readonly maxParticlesHint: number;
}

export interface RuntimeSessionLength {
  readonly targetDurationSec: number;
  readonly escalationMultiplier: number;
  readonly checkpointCadenceSec: number;
  readonly sessionSummary: string;
}

export interface RuntimeEconomyModel {
  readonly usesCurrency: boolean;
  readonly usesInventory: boolean;
  readonly usesMarket: boolean;
  readonly currencyLabel: string;
  readonly economyNote: string;
}

export interface RuntimeNarrativeDelivery {
  readonly usesDialogue: boolean;
  readonly usesSpeechBubbles: boolean;
  readonly usesCodex: boolean;
  readonly usesBranching: boolean;
  readonly deliveryNote: string;
}

export interface RuntimePhysicsFeel {
  readonly accelScale: number;
  readonly frictionScale: number;
  readonly gravityScale: number;
  readonly turnRateScale: number;
  readonly coyoteBonusSec: number;
}

export interface RuntimeCameraJuice {
  readonly shakeScale: number;
  readonly zoomPunchScale: number;
  readonly lookaheadScale: number;
  readonly reducedMotionDefault: boolean;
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
  'chamber-strings': { musicMood: 'tactical-ambient', bpm: 94, timbre: 'bowed-strings', scaleHz: [220.0, 246.94, 261.63, 293.66, 329.63, 392.0], sfxPalette: ['pageTurn', 'chime', 'woodTap', 'footstep', 'victory', 'gameover'] },
  'desert-oud-percussion': { musicMood: 'arcade-drive', bpm: 112, timbre: 'muted-twang', scaleHz: [220.0, 233.08, 277.18, 293.66, 329.63, 349.23], sfxPalette: ['swordClash', 'hit', 'dash', 'coin', 'chime', 'footstep'] },
  'surf-rock-twang': { musicMood: 'arcade-drive', bpm: 142, timbre: 'muted-twang', scaleHz: [164.81, 196.0, 220.0, 246.94, 293.66, 329.63], sfxPalette: ['dash', 'jump', 'coin', 'hit', 'splash', 'victory'] },
  'glitch-idm-breaks': { musicMood: 'synthwave-pulse', bpm: 138, timbre: 'glitch-bitcrush', scaleHz: [220.0, 246.94, 261.63, 311.13, 329.63, 440.0], sfxPalette: ['laser', 'shoot', 'alarm', 'dash', 'uiClick', 'explosion'] },
  'vaporwave-slowed': { musicMood: 'synthwave-pulse', bpm: 78, timbre: 'space-pad', scaleHz: [196.0, 220.0, 246.94, 293.66, 329.63, 392.0], sfxPalette: ['chime', 'uiHover', 'uiClick', 'coin', 'powerup', 'splash'] },
  'sonar-submerged-ping': { musicMood: 'tactical-ambient', bpm: 68, timbre: 'sonar-pulse', scaleHz: [146.83, 174.61, 220.0, 261.63, 293.66, 349.23], sfxPalette: ['chime', 'alarm', 'splash', 'hit', 'explosion', 'uiClick'] },
  'zen-koto-chimes': { musicMood: 'tactical-ambient', bpm: 76, timbre: 'koto-shamisen', scaleHz: [261.63, 277.18, 349.23, 392.0, 415.3, 523.25], sfxPalette: ['chime', 'woodTap', 'splash', 'pageTurn', 'uiHover', 'uiClick'] },
  'colosseum-brass-drums': { musicMood: 'arcade-drive', bpm: 120, timbre: 'brass-fanfare', scaleHz: [146.83, 164.81, 174.61, 220.0, 246.94, 293.66], sfxPalette: ['swordClash', 'hit', 'land', 'victory', 'alarm', 'powerup'] },
  'tropical-steel-pan': { musicMood: 'cozy-chiptune', bpm: 112, timbre: 'steel-drum', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], sfxPalette: ['splash', 'coin', 'chime', 'jump', 'woodTap', 'victory'] },
  'dub-bass-echo': { musicMood: 'synthwave-pulse', bpm: 84, timbre: 'sub-bass-dub', scaleHz: [130.81, 155.56, 174.61, 196.0, 233.08, 261.63], sfxPalette: ['dash', 'hit', 'splash', 'chime', 'alarm', 'explosion'] },
  'mallsoft-muzak': { musicMood: 'cozy-chiptune', bpm: 90, timbre: 'electric-piano', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88], sfxPalette: ['chime', 'coin', 'uiClick', 'uiHover', 'pageTurn', 'cardFlip'] },
  'clockwork-music-box': { musicMood: 'tactical-ambient', bpm: 98, timbre: 'harpsichord', scaleHz: [293.66, 329.63, 349.23, 440.0, 466.16, 587.33], sfxPalette: ['chime', 'woodTap', 'uiClick', 'pageTurn', 'powerup', 'victory'] },
  custom: { musicMood: 'custom', bpm: 110, timbre: 'synth', scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0], sfxPalette: ['uiClick', 'chime', 'hit', 'victory', 'gameover'] },
};

export const RUNTIME_TONE_SCALES: Readonly<Record<ToneId, number>> = {
  'heroic-epic': 1.1, 'cozy-wholesome': 0.72, 'tense-suspense': 0.9, 'whimsical-playful': 1.05,
  'gritty-tactical': 0.95, 'melancholic-poetic': 0.65, 'arcade-kinetic': 1.2, 'satirical-absurd': 1.15,
  'cerebral-clinical': 0.7, 'campy-pulp': 1.18, 'bittersweet-nostalgic': 0.76, 'mythic-solemn': 0.85,
  'mischievous-heist': 1.08, 'surreal-dreamlike': 0.68,
  'hardboiled-cynical': 0.86, 'cozy-pastoral-warm': 0.74, 'frantic-slapstick': 1.22,
  'occult-esoteric': 0.82, 'hopeful-solarpunk': 0.94,
  'serene-contemplative': 0.62, 'triumphant-sporting': 1.16, 'eccentric-whimsy': 1.1,
  'investigative-cerebral': 0.78, custom: 1.0,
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
  'foggy-gaslamp': { keyTintHex: 0xffcf77, keyIntensityScale: 0.84, hemiTintHex: 0x3b484f, hemiIntensityScale: 0.72, rimTintHex: 0xffa94d, rimIntensityScale: 1.18, fogTintHex: 0x2a3336, fogDensityScale: 1.65, vignetteDelta: 0.16, exposureDelta: -0.06, ambient2dHex: 0x3a423e, ambient2dAlpha: 0.24 },
  'neon-rain-wet': { keyTintHex: 0x38e8ff, keyIntensityScale: 1.02, hemiTintHex: 0x1e1b4b, hemiIntensityScale: 0.76, rimTintHex: 0xff2a85, rimIntensityScale: 1.48, fogTintHex: 0x0d1126, fogDensityScale: 1.32, vignetteDelta: 0.12, exposureDelta: 0.0, ambient2dHex: 0x0f1936, ambient2dAlpha: 0.22 },
  'sunlit-dust-motes': { keyTintHex: 0xffe4a8, keyIntensityScale: 1.1, hemiTintHex: 0xd9c29c, hemiIntensityScale: 1.04, rimTintHex: 0xffd27d, rimIntensityScale: 1.12, fogTintHex: 0xd8c39e, fogDensityScale: 1.12, vignetteDelta: 0.02, exposureDelta: 0.05, ambient2dHex: 0xf7d89c, ambient2dAlpha: 0.14 },
  'biolum-cavern-indigo': { keyTintHex: 0x64f4d8, keyIntensityScale: 0.9, hemiTintHex: 0x1a1446, hemiIntensityScale: 0.74, rimTintHex: 0xa855f7, rimIntensityScale: 1.42, fogTintHex: 0x0e0a29, fogDensityScale: 1.5, vignetteDelta: 0.15, exposureDelta: -0.04, ambient2dHex: 0x1b1448, ambient2dAlpha: 0.24 },
  'zen-morning-mist': { keyTintHex: 0xfff2dc, keyIntensityScale: 0.94, hemiTintHex: 0xdce8e6, hemiIntensityScale: 1.12, rimTintHex: 0xcbe4dc, rimIntensityScale: 0.88, fogTintHex: 0xdae4e0, fogDensityScale: 1.38, vignetteDelta: -0.02, exposureDelta: 0.02, ambient2dHex: 0xdbe8e2, ambient2dAlpha: 0.14 },
  'fluorescent-mall-haze': { keyTintHex: 0xe6f8ff, keyIntensityScale: 1.04, hemiTintHex: 0xf4c2e8, hemiIntensityScale: 1.06, rimTintHex: 0x6ef0ff, rimIntensityScale: 1.22, fogTintHex: 0xd8c6e8, fogDensityScale: 1.14, vignetteDelta: 0.04, exposureDelta: 0.03, ambient2dHex: 0xebc8f0, ambient2dAlpha: 0.16 },
  'torchlit-colosseum': { keyTintHex: 0xffb35c, keyIntensityScale: 1.16, hemiTintHex: 0x703b22, hemiIntensityScale: 0.74, rimTintHex: 0xff7b39, rimIntensityScale: 1.38, fogTintHex: 0x3b2016, fogDensityScale: 1.26, vignetteDelta: 0.14, exposureDelta: -0.02, ambient2dHex: 0xff9238, ambient2dAlpha: 0.18 },
  'savanna-golden-dust': { keyTintHex: 0xffd584, keyIntensityScale: 1.22, hemiTintHex: 0xe8c48d, hemiIntensityScale: 1.02, rimTintHex: 0xffa647, rimIntensityScale: 1.18, fogTintHex: 0xdcb880, fogDensityScale: 1.18, vignetteDelta: 0.03, exposureDelta: 0.06, ambient2dHex: 0xf0be70, ambient2dAlpha: 0.15 },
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
  'museum-artifact-gallery': { persistKeys: ['exhibitedArtifacts', 'wingCompleteness', 'donorTier'], hudBadgeFormat: 'EXHIBITS {count}/{total}', usesSaveStore: true },
  'recipe-grimoire-book': { persistKeys: ['knownRecipes', 'brewMastery', 'reagentNotes'], hudBadgeFormat: 'GRIMOIRE {count}/{total}', usesSaveStore: true },
  'fleet-garage-hangar': { persistKeys: ['unlockedVehicles', 'chassisUpgrades', 'activeLoadout'], hudBadgeFormat: 'HANGAR {count}/{total}', usesSaveStore: true },
  'photo-field-journal': { persistKeys: ['capturedSpecies', 'albumRatings', 'lensUnlocks'], hudBadgeFormat: 'ALBUM {count}/{total}', usesSaveStore: true },
  'knowledge-clue-board': { persistKeys: ['knownFacts', 'loopCount', 'deductions'], hudBadgeFormat: 'CLUES {count}/{total}', usesSaveStore: true },
  'gladiator-hall-of-fame': { persistKeys: ['champions', 'seasonTrophies', 'arenaRenown'], hudBadgeFormat: 'RENOWN {renown} · {trophies}🏆', usesSaveStore: true },
  'blueprint-tech-tree': { persistKeys: ['unlockedBlueprints', 'researchPoints', 'chassisParts'], hudBadgeFormat: 'TECH {count}/{total}', usesSaveStore: true },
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
  'escalating-crescendo': { telegraphScale: 0.95, waveCadenceSec: 20, sessionMinTarget: 7, hitstopScale: 1.05, pauseFriendly: false },
  'turn-timed-blitz': { telegraphScale: 0.92, waveCadenceSec: 15, sessionMinTarget: 6, hitstopScale: 0.9, pauseFriendly: true },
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
  'radial-wheel-menu': { primaryDevices: ['gamepad', 'mouse', 'keyboard', 'touch'], touchLayout: 'stick-buttons', oneHanded: false, requiresPointer: false, requiresKeyboard: false },
  'voice-or-macro-hotkeys': { primaryDevices: ['keyboard', 'mouse'], touchLayout: 'none', oneHanded: false, requiresPointer: false, requiresKeyboard: true },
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
  'colorblind-deuteranopia-safe': { passthrough: false, highContrast: true, colorblindSafe: true, swatchesHex: ['#0F172A', '#2563EB', '#F59E0B', '#38BDF8', '#F8FAFC', '#C026D3'], accentHex: '#2563EB', dangerHex: '#F59E0B', safeHex: '#38BDF8' },
  'cyber-amber-terminal': { passthrough: false, highContrast: true, colorblindSafe: true, swatchesHex: ['#0C0904', '#241808', '#B4690E', '#FFB000', '#FFE082'], accentHex: '#FFB000', dangerHex: '#FF5722', safeHex: '#FFE082' },
  'botanical-sage-cream': { passthrough: false, highContrast: false, colorblindSafe: true, swatchesHex: ['#F6F3EA', '#D8DEC8', '#6B8F71', '#3E5C48', '#B86B4B'], accentHex: '#6B8F71', dangerHex: '#B86B4B', safeHex: '#3E5C48' },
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
  'bankruptcy-debt-bailout': { canGameOver: true, allowRewind: false, resetsRun: false, defaultLives: 0, penaltyKind: 'score' },
  'narrative-branch-consequence': { canGameOver: false, allowRewind: false, resetsRun: false, defaultLives: 0, penaltyKind: 'checkpoint' },
  custom: { canGameOver: true, allowRewind: false, resetsRun: false, defaultLives: 3, penaltyKind: 'checkpoint' },
};

export const RUNTIME_COMBAT_STYLES: Readonly<Record<CombatStyleId, RuntimeCombatStyle>> = {
  'non-violent-puzzle': { telegraphFloorSec: 0.75, hitstopMs: 0, usesProjectiles: false, usesMeleeArc: false, nonViolent: true },
  'melee-combo-parry': { telegraphFloorSec: 0.55, hitstopMs: 55, usesProjectiles: false, usesMeleeArc: true, nonViolent: false },
  'projectile-ranged': { telegraphFloorSec: 0.55, hitstopMs: 28, usesProjectiles: true, usesMeleeArc: false, nonViolent: false },
  'turn-tactical-grid': { telegraphFloorSec: 0.7, hitstopMs: 36, usesProjectiles: true, usesMeleeArc: true, nonViolent: false },
  'card-synergy-combo': { telegraphFloorSec: 0.7, hitstopMs: 32, usesProjectiles: false, usesMeleeArc: false, nonViolent: false },
  'stealth-takedown': { telegraphFloorSec: 0.65, hitstopMs: 42, usesProjectiles: false, usesMeleeArc: true, nonViolent: false },
  'physics-collision-knockback': { telegraphFloorSec: 0.58, hitstopMs: 48, usesProjectiles: false, usesMeleeArc: false, nonViolent: false },
  'tower-automated': { telegraphFloorSec: 0.6, hitstopMs: 16, usesProjectiles: true, usesMeleeArc: false, nonViolent: false },
  'economy-trade-outbid': { telegraphFloorSec: 0.75, hitstopMs: 0, usesProjectiles: false, usesMeleeArc: false, nonViolent: true },
  'dodge-graze-survival': { telegraphFloorSec: 0.5, hitstopMs: 24, usesProjectiles: true, usesMeleeArc: false, nonViolent: false },
  custom: { telegraphFloorSec: 0.55, hitstopMs: 30, usesProjectiles: false, usesMeleeArc: false, nonViolent: false },
};

export const RUNTIME_AI_BEHAVIORS: Readonly<Record<AiBehaviorId, RuntimeAiBehavior>> = {
  'pattern-choreographed': { usesSteering: false, usesPathfinding: false, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 0.5 },
  'swarm-flocking': { usesSteering: true, usesPathfinding: false, usesVisionCone: false, usesDirector: true, reactionCadenceSec: 0.25 },
  'tactical-flanking': { usesSteering: true, usesPathfinding: true, usesVisionCone: true, usesDirector: false, reactionCadenceSec: 0.45 },
  'stealth-patrol-alert': { usesSteering: false, usesPathfinding: true, usesVisionCone: true, usesDirector: false, reactionCadenceSec: 0.35 },
  'adaptive-director': { usesSteering: true, usesPathfinding: false, usesVisionCone: false, usesDirector: true, reactionCadenceSec: 0.6 },
  'utility-colony-needs': { usesSteering: false, usesPathfinding: true, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 0.8 },
  'card-heuristic-bot': { usesSteering: false, usesPathfinding: false, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 0.75 },
  'racing-spline-rival': { usesSteering: true, usesPathfinding: false, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 0.2 },
  'boss-phase-scripted': { usesSteering: false, usesPathfinding: false, usesVisionCone: false, usesDirector: true, reactionCadenceSec: 0.55 },
  'passive-ambient-wildlife': { usesSteering: true, usesPathfinding: false, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 1.0 },
  custom: { usesSteering: false, usesPathfinding: false, usesVisionCone: false, usesDirector: false, reactionCadenceSec: 0.5 },
};

export const RUNTIME_VFX_DENSITIES: Readonly<Record<VfxDensityId, RuntimeVfxDensity>> = {
  'minimal-clean': { particleScale: 0.45, flashScale: 0.35, trailScale: 0.4, maxParticlesHint: 80 },
  'crisp-tactile': { particleScale: 0.85, flashScale: 0.7, trailScale: 0.8, maxParticlesHint: 180 },
  'juicy-arcade': { particleScale: 1.35, flashScale: 1.15, trailScale: 1.3, maxParticlesHint: 360 },
  'cinematic-atmospheric': { particleScale: 1.15, flashScale: 0.85, trailScale: 1.1, maxParticlesHint: 280 },
  'retro-pixel-burst': { particleScale: 0.9, flashScale: 0.95, trailScale: 0.75, maxParticlesHint: 160 },
  'ink-calligraphic': { particleScale: 0.8, flashScale: 0.6, trailScale: 1.2, maxParticlesHint: 180 },
  'reduced-accessibility': { particleScale: 0.25, flashScale: 0.15, trailScale: 0.2, maxParticlesHint: 40 },
  custom: { particleScale: 1.0, flashScale: 1.0, trailScale: 1.0, maxParticlesHint: 220 },
};

export const RUNTIME_SESSION_LENGTHS: Readonly<Record<SessionLengthId, RuntimeSessionLength>> = {
  'micro-2min': { targetDurationSec: 120, escalationMultiplier: 1.35, checkpointCadenceSec: 30, sessionSummary: 'Rapid 2-minute burst with immediate score payoff' },
  'coffee-break-5min': { targetDurationSec: 300, escalationMultiplier: 1.15, checkpointCadenceSec: 60, sessionSummary: 'Crisp 5-minute complete arc with clear climax and replay hook' },
  'arcade-10min': { targetDurationSec: 600, escalationMultiplier: 1.05, checkpointCadenceSec: 90, sessionSummary: 'Classic 10-minute escalating arcade gauntlet with mid-run boss' },
  'roguelike-25min': { targetDurationSec: 1500, escalationMultiplier: 0.92, checkpointCadenceSec: 180, sessionSummary: 'Multi-act 25-minute buildcrafting run across escalating biomes' },
  'campaign-episodic': { targetDurationSec: 1800, escalationMultiplier: 0.85, checkpointCadenceSec: 240, sessionSummary: 'Episodic chapter progression with persistent save checkpoints' },
  'endless-chill': { targetDurationSec: 900, escalationMultiplier: 0.7, checkpointCadenceSec: 300, sessionSummary: 'Open-ended relaxed session paced by player curiosity and goals' },
  'daily-one-shot': { targetDurationSec: 420, escalationMultiplier: 1.1, checkpointCadenceSec: 90, sessionSummary: 'Single seeded daily attempt ranked cleanly on deterministic parity' },
  custom: { targetDurationSec: 360, escalationMultiplier: 1.0, checkpointCadenceSec: 90, sessionSummary: 'Custom session cadence documented in DESIGN.md' },
};

export const RUNTIME_ECONOMY_MODELS: Readonly<Record<EconomyModelId, RuntimeEconomyModel>> = {
  'none-pure-skill': { usesCurrency: false, usesInventory: false, usesMarket: false, currencyLabel: '', economyNote: 'Pure skill progression with zero currency or shop friction' },
  'score-multiplier-chain': { usesCurrency: false, usesInventory: false, usesMarket: false, currencyLabel: 'PTS', economyNote: 'Combo chains, streak multipliers, and medal rank thresholds' },
  'single-gold-shop': { usesCurrency: true, usesInventory: true, usesMarket: false, currencyLabel: 'GOLD', economyNote: 'Single primary currency spent at clear between-wave upgrade shops' },
  'multi-resource-gather': { usesCurrency: true, usesInventory: true, usesMarket: false, currencyLabel: 'MATS', economyNote: 'Harvest multiple raw materials and refine them into upgrades or structures' },
  'energy-action-points': { usesCurrency: true, usesInventory: false, usesMarket: false, currencyLabel: 'AP', economyNote: 'Per-turn or regenerating energy/AP budget governing tactical actions' },
  'ammo-scarcity-survival': { usesCurrency: false, usesInventory: true, usesMarket: false, currencyLabel: 'AMMO', economyNote: 'Tight finite ammo, fuel, or ration budget rewarding conservation' },
  'deck-mana-curve': { usesCurrency: true, usesInventory: true, usesMarket: false, currencyLabel: 'MANA', economyNote: 'Hand-cycle mana curve and relic synergies driving combo turns' },
  'market-supply-demand': { usesCurrency: true, usesInventory: true, usesMarket: true, currencyLabel: 'CREDITS', economyNote: 'Dynamic commodity prices shifting with supply, demand, and trade routes' },
  'gacha-loot-drops': { usesCurrency: true, usesInventory: true, usesMarket: false, currencyLabel: 'SHARDS', economyNote: 'Seeded rarity loot tables, relic rolls, and collection pity timers' },
  custom: { usesCurrency: false, usesInventory: false, usesMarket: false, currencyLabel: 'RES', economyNote: 'Custom economy rules defined in DESIGN.md' },
};

export const RUNTIME_NARRATIVE_DELIVERIES: Readonly<Record<NarrativeDeliveryId, RuntimeNarrativeDelivery>> = {
  'none-pure-arcade': { usesDialogue: false, usesSpeechBubbles: false, usesCodex: false, usesBranching: false, deliveryNote: 'Zero narrative text interrupts; pure immediate arcade flow' },
  'environmental-props': { usesDialogue: false, usesSpeechBubbles: false, usesCodex: false, usesBranching: false, deliveryNote: 'Wordless storytelling through architecture, landmarks, and set-piece props' },
  'bark-floating-bubbles': { usesDialogue: false, usesSpeechBubbles: true, usesCodex: false, usesBranching: false, deliveryNote: 'Punchy diegetic one-liner barks and speech bubbles over active actors' },
  'visual-novel-portraits': { usesDialogue: true, usesSpeechBubbles: false, usesCodex: false, usesBranching: true, deliveryNote: 'Expressive character portraits, dialogue box scenes, and emotional beats' },
  'codex-lore-entries': { usesDialogue: false, usesSpeechBubbles: false, usesCodex: true, usesBranching: false, deliveryNote: 'Discoverable field notes, artifacts, and encyclopedia lore unlocks' },
  'radio-codec-comms': { usesDialogue: true, usesSpeechBubbles: true, usesCodex: false, usesBranching: false, deliveryNote: 'Non-blocking cockpit radio briefings and tactical callout transmissions' },
  'branching-choice-tree': { usesDialogue: true, usesSpeechBubbles: false, usesCodex: true, usesBranching: true, deliveryNote: 'Consequential dialogue trees tracking flags, alliances, and endings' },
  'procedural-chronicle-log': { usesDialogue: false, usesSpeechBubbles: false, usesCodex: true, usesBranching: false, deliveryNote: 'Emergent event chronicle logging hero deeds, lineages, and world history' },
  custom: { usesDialogue: false, usesSpeechBubbles: false, usesCodex: false, usesBranching: false, deliveryNote: 'Custom narrative framing defined in DESIGN.md' },
};

export const RUNTIME_PHYSICS_FEELS: Readonly<Record<PhysicsFeelId, RuntimePhysicsFeel>> = {
  'snappy-instant': { accelScale: 1.5, frictionScale: 1.45, gravityScale: 1.05, turnRateScale: 1.5, coyoteBonusSec: 0.08 },
  'weighty-momentum': { accelScale: 0.78, frictionScale: 0.82, gravityScale: 1.15, turnRateScale: 0.85, coyoteBonusSec: 0.1 },
  'floaty-low-gravity': { accelScale: 0.82, frictionScale: 0.7, gravityScale: 0.58, turnRateScale: 0.9, coyoteBonusSec: 0.14 },
  'drifty-ice-arc': { accelScale: 0.72, frictionScale: 0.28, gravityScale: 1.0, turnRateScale: 0.75, coyoteBonusSec: 0.08 },
  'tank-heavy-turn': { accelScale: 0.65, frictionScale: 1.2, gravityScale: 1.2, turnRateScale: 0.55, coyoteBonusSec: 0.0 },
  'elastic-bouncy': { accelScale: 1.15, frictionScale: 0.55, gravityScale: 0.95, turnRateScale: 1.2, coyoteBonusSec: 0.1 },
  'grid-step-crisp': { accelScale: 2.0, frictionScale: 2.0, gravityScale: 0.0, turnRateScale: 2.0, coyoteBonusSec: 0.0 },
  'tactile-board-snap': { accelScale: 1.8, frictionScale: 1.8, gravityScale: 0.0, turnRateScale: 1.8, coyoteBonusSec: 0.0 },
  custom: { accelScale: 1.0, frictionScale: 1.0, gravityScale: 1.0, turnRateScale: 1.0, coyoteBonusSec: 0.08 },
};

export const RUNTIME_CAMERA_JUICES: Readonly<Record<CameraJuiceId, RuntimeCameraJuice>> = {
  'locked-static': { shakeScale: 0.0, zoomPunchScale: 0.0, lookaheadScale: 0.0, reducedMotionDefault: false },
  'gentle-follow': { shakeScale: 0.45, zoomPunchScale: 0.35, lookaheadScale: 0.4, reducedMotionDefault: false },
  'dynamic-lookahead': { shakeScale: 0.85, zoomPunchScale: 0.75, lookaheadScale: 1.15, reducedMotionDefault: false },
  'cinematic-dolly-zoom': { shakeScale: 0.7, zoomPunchScale: 1.15, lookaheadScale: 0.85, reducedMotionDefault: false },
  'punched-impact-shake': { shakeScale: 1.35, zoomPunchScale: 1.2, lookaheadScale: 0.9, reducedMotionDefault: false },
  'tactical-pan-zoom': { shakeScale: 0.3, zoomPunchScale: 0.4, lookaheadScale: 0.25, reducedMotionDefault: false },
  'motion-safe-reduced': { shakeScale: 0.0, zoomPunchScale: 0.0, lookaheadScale: 0.15, reducedMotionDefault: true },
  custom: { shakeScale: 1.0, zoomPunchScale: 1.0, lookaheadScale: 1.0, reducedMotionDefault: false },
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
export function getRuntimeCombatStyle(id?: CombatStyleId | string | null): RuntimeCombatStyle {
  return isCombatStyleId(id) ? RUNTIME_COMBAT_STYLES[id] : RUNTIME_COMBAT_STYLES.custom;
}
export function getRuntimeAiBehavior(id?: AiBehaviorId | string | null): RuntimeAiBehavior {
  return isAiBehaviorId(id) ? RUNTIME_AI_BEHAVIORS[id] : RUNTIME_AI_BEHAVIORS.custom;
}
export function getRuntimeVfxDensity(id?: VfxDensityId | string | null): RuntimeVfxDensity {
  return isVfxDensityId(id) ? RUNTIME_VFX_DENSITIES[id] : RUNTIME_VFX_DENSITIES.custom;
}
export function getRuntimeSessionLength(id?: SessionLengthId | string | null): RuntimeSessionLength {
  return isSessionLengthId(id) ? RUNTIME_SESSION_LENGTHS[id] : RUNTIME_SESSION_LENGTHS.custom;
}
export function getRuntimeEconomyModel(id?: EconomyModelId | string | null): RuntimeEconomyModel {
  return isEconomyModelId(id) ? RUNTIME_ECONOMY_MODELS[id] : RUNTIME_ECONOMY_MODELS.custom;
}
export function getRuntimeNarrativeDelivery(id?: NarrativeDeliveryId | string | null): RuntimeNarrativeDelivery {
  return isNarrativeDeliveryId(id) ? RUNTIME_NARRATIVE_DELIVERIES[id] : RUNTIME_NARRATIVE_DELIVERIES.custom;
}
export function getRuntimePhysicsFeel(id?: PhysicsFeelId | string | null): RuntimePhysicsFeel {
  return isPhysicsFeelId(id) ? RUNTIME_PHYSICS_FEELS[id] : RUNTIME_PHYSICS_FEELS.custom;
}
export function getRuntimeCameraJuice(id?: CameraJuiceId | string | null): RuntimeCameraJuice {
  return isCameraJuiceId(id) ? RUNTIME_CAMERA_JUICES[id] : RUNTIME_CAMERA_JUICES.custom;
}
