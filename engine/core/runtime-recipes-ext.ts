/**
 * Lean Browser-Runtime Matrix Lookup Tables — Extended Axes 21-36 (`runtime-recipes-ext.ts`).
 * Re-exported from `runtime-recipes.ts` so both files stay strictly < 520 LOC with ZERO
 * value imports from heavy CLI catalogs (`matrix-axes*`, `genre-catalog`, `matrix`, `matrix-prompt*`).
 */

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

export const PROGRESSION_CURVE_IDS = [
  'flat-skill-pure', 'linear-steady', 'exponential-power-fantasy', 'horizontal-sidegrades',
  'rock-paper-scissors-counter', 'diminishing-mastery', 'risk-curse-tradeoff',
  'seasonal-prestige-reset', 'custom',
] as const;
export type ProgressionCurveId = (typeof PROGRESSION_CURVE_IDS)[number];

export const WORLD_SCALE_IDS = [
  'single-screen-board', 'compact-arena', 'multi-room-dungeon', 'scrolling-corridor',
  'open-zone-region', 'planetary-archipelago', 'cosmic-star-sector', 'custom',
] as const;
export type WorldScaleId = (typeof WORLD_SCALE_IDS)[number];

export const SOUND_MIX_IDS = [
  'balanced-studio', 'punchy-sfx-forward', 'music-driven-groove', 'atmospheric-reverb-bed',
  'asmr-tactile-quiet', 'retro-mono-crunch', 'streamer-safe-no-music', 'custom',
] as const;
export type SoundMixId = (typeof SOUND_MIX_IDS)[number];

export const UI_DENSITY_IDS = [
  'zero-chrome-diegetic', 'minimal-corner-chips', 'balanced-arcade-bar', 'tactical-multi-panel',
  'spreadsheet-strategy-rich', 'mobile-thumb-large', 'accessibility-large-text', 'custom',
] as const;
export type UiDensityId = (typeof UI_DENSITY_IDS)[number];

export const ACCESSIBILITY_PRESET_IDS = [
  'standard', 'reduced-motion-safe', 'colorblind-assisted', 'high-visibility-large', 'one-hand-assist',
  'slow-mo-assist', 'audio-captions-visual', 'zero-flashing-photosensitive', 'custom',
] as const;
export type AccessibilityPresetId = (typeof ACCESSIBILITY_PRESET_IDS)[number];

export const PROCEDURAL_AUDIO_FOLEY_IDS = [
  'arcade-crisp', 'wood-paper-tabletop', 'metallic-industrial', 'organic-nature-water',
  'retro-bitcrushed', 'orchestral-resonant', 'sci-fi-laser-synth', 'custom',
] as const;
export type ProceduralAudioFoleyId = (typeof PROCEDURAL_AUDIO_FOLEY_IDS)[number];

export const ANIMATION_STYLE_IDS = [
  'smooth-60fps', 'snappy-2frame-pixel', 'stepped-stopmotion-12fps', 'squash-stretch-cartoon',
  'procedural-ik-spring', 'card-flip-slide-tween', 'physics-ragdoll-pendulum', 'minimal-fade-cut', 'custom',
] as const;
export type AnimationStyleId = (typeof ANIMATION_STYLE_IDS)[number];

export const SCORING_STRUCTURE_IDS = [
  'raw-points-highscore', 'par-stars-3tier', 'speedrun-timer-medal', 'survival-time-waves',
  'completion-percentage', 'story-endings-collected', 'elo-rank-ladder', 'cozy-unscored-sandbox', 'custom',
] as const;
export type ScoringStructureId = (typeof SCORING_STRUCTURE_IDS)[number];

const COMBAT_STYLE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(COMBAT_STYLE_IDS);
const AI_BEHAVIOR_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(AI_BEHAVIOR_IDS);
const VFX_DENSITY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(VFX_DENSITY_IDS);
const SESSION_LENGTH_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(SESSION_LENGTH_IDS);
const ECONOMY_MODEL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(ECONOMY_MODEL_IDS);
const NARRATIVE_DELIVERY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(NARRATIVE_DELIVERY_IDS);
const PHYSICS_FEEL_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PHYSICS_FEEL_IDS);
const CAMERA_JUICE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(CAMERA_JUICE_IDS);
const PROGRESSION_CURVE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PROGRESSION_CURVE_IDS);
const WORLD_SCALE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(WORLD_SCALE_IDS);
const SOUND_MIX_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(SOUND_MIX_IDS);
const UI_DENSITY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(UI_DENSITY_IDS);
const ACCESSIBILITY_PRESET_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(ACCESSIBILITY_PRESET_IDS);
const PROCEDURAL_AUDIO_FOLEY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PROCEDURAL_AUDIO_FOLEY_IDS);
const ANIMATION_STYLE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(ANIMATION_STYLE_IDS);
const SCORING_STRUCTURE_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(SCORING_STRUCTURE_IDS);

export function isCombatStyleId(v: string | undefined | null): v is CombatStyleId { return typeof v === 'string' && COMBAT_STYLE_SET.has(v); }
export function isAiBehaviorId(v: string | undefined | null): v is AiBehaviorId { return typeof v === 'string' && AI_BEHAVIOR_SET.has(v); }
export function isVfxDensityId(v: string | undefined | null): v is VfxDensityId { return typeof v === 'string' && VFX_DENSITY_SET.has(v); }
export function isSessionLengthId(v: string | undefined | null): v is SessionLengthId { return typeof v === 'string' && SESSION_LENGTH_SET.has(v); }
export function isEconomyModelId(v: string | undefined | null): v is EconomyModelId { return typeof v === 'string' && ECONOMY_MODEL_SET.has(v); }
export function isNarrativeDeliveryId(v: string | undefined | null): v is NarrativeDeliveryId { return typeof v === 'string' && NARRATIVE_DELIVERY_SET.has(v); }
export function isPhysicsFeelId(v: string | undefined | null): v is PhysicsFeelId { return typeof v === 'string' && PHYSICS_FEEL_SET.has(v); }
export function isCameraJuiceId(v: string | undefined | null): v is CameraJuiceId { return typeof v === 'string' && CAMERA_JUICE_SET.has(v); }
export function isProgressionCurveId(v: string | undefined | null): v is ProgressionCurveId { return typeof v === 'string' && PROGRESSION_CURVE_SET.has(v); }
export function isWorldScaleId(v: string | undefined | null): v is WorldScaleId { return typeof v === 'string' && WORLD_SCALE_SET.has(v); }
export function isSoundMixId(v: string | undefined | null): v is SoundMixId { return typeof v === 'string' && SOUND_MIX_SET.has(v); }
export function isUiDensityId(v: string | undefined | null): v is UiDensityId { return typeof v === 'string' && UI_DENSITY_SET.has(v); }
export function isAccessibilityPresetId(v: string | undefined | null): v is AccessibilityPresetId { return typeof v === 'string' && ACCESSIBILITY_PRESET_SET.has(v); }
export function isProceduralAudioFoleyId(v: string | undefined | null): v is ProceduralAudioFoleyId { return typeof v === 'string' && PROCEDURAL_AUDIO_FOLEY_SET.has(v); }
export function isAnimationStyleId(v: string | undefined | null): v is AnimationStyleId { return typeof v === 'string' && ANIMATION_STYLE_SET.has(v); }
export function isScoringStructureId(v: string | undefined | null): v is ScoringStructureId { return typeof v === 'string' && SCORING_STRUCTURE_SET.has(v); }

export interface RuntimeCombatStyle {
  readonly telegraphFloorSec: number; readonly hitstopMs: number;
  readonly usesProjectiles: boolean; readonly usesMeleeArc: boolean; readonly nonViolent: boolean;
}
export interface RuntimeAiBehavior {
  readonly usesSteering: boolean; readonly usesPathfinding: boolean;
  readonly usesVisionCone: boolean; readonly usesDirector: boolean; readonly reactionCadenceSec: number;
}
export interface RuntimeVfxDensity {
  readonly particleScale: number; readonly flashScale: number; readonly trailScale: number; readonly maxParticlesHint: number;
}
export interface RuntimeSessionLength {
  readonly targetDurationSec: number; readonly escalationMultiplier: number;
  readonly checkpointCadenceSec: number; readonly sessionSummary: string;
}
export interface RuntimeEconomyModel {
  readonly usesCurrency: boolean; readonly usesInventory: boolean; readonly usesMarket: boolean;
  readonly currencyLabel: string; readonly economyNote: string;
}
export interface RuntimeNarrativeDelivery {
  readonly usesDialogue: boolean; readonly usesSpeechBubbles: boolean;
  readonly usesCodex: boolean; readonly usesBranching: boolean; readonly deliveryNote: string;
}
export interface RuntimePhysicsFeel {
  readonly accelScale: number; readonly frictionScale: number; readonly gravityScale: number;
  readonly turnRateScale: number; readonly coyoteBonusSec: number;
}
export interface RuntimeCameraJuice {
  readonly shakeScale: number; readonly zoomPunchScale: number;
  readonly lookaheadScale: number; readonly reducedMotionDefault: boolean;
}
export interface RuntimeProgressionCurve {
  readonly powerScalePerWave: number; readonly allowsPowerSpike: boolean;
  readonly usesSidegrades: boolean; readonly usesRiskCurse: boolean; readonly curveNote: string;
}
export interface RuntimeWorldScale {
  readonly viewportScreensSpan: number; readonly usesCameraPan: boolean;
  readonly usesMinimap: boolean; readonly usesStreamingChunks: boolean; readonly scaleNote: string;
}
export interface RuntimeSoundMix {
  readonly sfxVolume: number; readonly musicVolume: number; readonly musicEnabled: boolean; readonly mixNote: string;
}
export interface RuntimeUiDensity {
  readonly hudScale: number; readonly fontScale: number;
  readonly minTouchPx: number; readonly compactBadges: boolean; readonly densityNote: string;
}
export interface RuntimeAccessibilityPreset {
  readonly reducedMotion: boolean; readonly zeroFlashing: boolean; readonly simSpeedScale: number;
  readonly visualCaptions: boolean; readonly preferLargeUi: boolean; readonly preferColorblindPalette: boolean;
  readonly a11yNote: string;
}
export interface RuntimeProceduralAudioFoley {
  readonly pitchScale: number; readonly lowpassHz: number; readonly gainScale: number; readonly foleyNote: string;
}
export interface RuntimeAnimationStyle {
  readonly stepQuantizeFps: number; readonly squashScale: number; readonly tweenSpeedScale: number;
  readonly usesPhysicsSwing: boolean; readonly animNote: string;
}
export interface RuntimeScoringStructure {
  readonly showsNumericScore: boolean; readonly showsParStars: boolean; readonly showsMedalGrade: boolean;
  readonly tracksTime: boolean; readonly unscoredCozy: boolean; readonly scoringNote: string;
}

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

export const RUNTIME_PROGRESSION_CURVES: Readonly<Record<ProgressionCurveId, RuntimeProgressionCurve>> = {
  'flat-skill-pure': { powerScalePerWave: 1.0, allowsPowerSpike: false, usesSidegrades: false, usesRiskCurse: false, curveNote: 'Zero stat inflation; mastery rests purely on player skill' },
  'linear-steady': { powerScalePerWave: 1.12, allowsPowerSpike: false, usesSidegrades: false, usesRiskCurse: false, curveNote: 'Predictable additive growth tracking wave escalation cleanly' },
  'exponential-power-fantasy': { powerScalePerWave: 1.32, allowsPowerSpike: true, usesSidegrades: false, usesRiskCurse: false, curveNote: 'Multiplicative synergies fueling snowballing power-fantasy spikes' },
  'horizontal-sidegrades': { powerScalePerWave: 1.04, allowsPowerSpike: false, usesSidegrades: true, usesRiskCurse: false, curveNote: 'New tools expand tactical breadth rather than inflating raw stats' },
  'rock-paper-scissors-counter': { powerScalePerWave: 1.08, allowsPowerSpike: true, usesSidegrades: true, usesRiskCurse: false, curveNote: 'Matchup counters and elemental triangles trump raw stat totals' },
  'diminishing-mastery': { powerScalePerWave: 1.06, allowsPowerSpike: false, usesSidegrades: true, usesRiskCurse: false, curveNote: 'Early upgrades land fast while late mastery rewards tight execution' },
  'risk-curse-tradeoff': { powerScalePerWave: 1.24, allowsPowerSpike: true, usesSidegrades: false, usesRiskCurse: true, curveNote: 'Major power boons always pair with explicit curse or glass-cannon costs' },
  'seasonal-prestige-reset': { powerScalePerWave: 1.28, allowsPowerSpike: true, usesSidegrades: false, usesRiskCurse: false, curveNote: 'Periodic prestige resets convert run milestones into permanent multipliers' },
  custom: { powerScalePerWave: 1.1, allowsPowerSpike: false, usesSidegrades: false, usesRiskCurse: false, curveNote: 'Custom progression curve defined in DESIGN.md' },
};

export const RUNTIME_WORLD_SCALES: Readonly<Record<WorldScaleId, RuntimeWorldScale>> = {
  'single-screen-board': { viewportScreensSpan: 1, usesCameraPan: false, usesMinimap: false, usesStreamingChunks: false, scaleNote: 'Entire playfield fits cleanly inside one fixed viewport frame' },
  'compact-arena': { viewportScreensSpan: 1.5, usesCameraPan: true, usesMinimap: false, usesStreamingChunks: false, scaleNote: 'Tight enclosed battleground with slight camera breathing room' },
  'multi-room-dungeon': { viewportScreensSpan: 6, usesCameraPan: true, usesMinimap: true, usesStreamingChunks: false, scaleNote: 'Connected chambers and corridors mapped via room minimap' },
  'scrolling-corridor': { viewportScreensSpan: 8, usesCameraPan: true, usesMinimap: false, usesStreamingChunks: true, scaleNote: 'Directed linear runway, highway, or side-scrolling gauntlet' },
  'open-zone-region': { viewportScreensSpan: 12, usesCameraPan: true, usesMinimap: true, usesStreamingChunks: true, scaleNote: 'Explorable regional map with distinct landmarks and biomes' },
  'planetary-archipelago': { viewportScreensSpan: 20, usesCameraPan: true, usesMinimap: true, usesStreamingChunks: true, scaleNote: 'Island chain, harbor network, or continental overworld routes' },
  'cosmic-star-sector': { viewportScreensSpan: 32, usesCameraPan: true, usesMinimap: true, usesStreamingChunks: true, scaleNote: 'Star-lane sector network spanning orbital stations and nebulae' },
  custom: { viewportScreensSpan: 2, usesCameraPan: true, usesMinimap: false, usesStreamingChunks: false, scaleNote: 'Custom world scale defined in DESIGN.md' },
};

export const RUNTIME_SOUND_MIXES: Readonly<Record<SoundMixId, RuntimeSoundMix>> = {
  'balanced-studio': { sfxVolume: 0.9, musicVolume: 0.72, musicEnabled: true, mixNote: 'Studio reference balance keeping SFX crisp over warm musical bed' },
  'punchy-sfx-forward': { sfxVolume: 1.0, musicVolume: 0.5, musicEnabled: true, mixNote: 'Impact SFX and telegraphs lead clearly with ducked music backing' },
  'music-driven-groove': { sfxVolume: 0.78, musicVolume: 0.94, musicEnabled: true, mixNote: 'Foreground musical pulse and beat cues driving rhythm play' },
  'atmospheric-reverb-bed': { sfxVolume: 0.74, musicVolume: 0.68, musicEnabled: true, mixNote: 'Spacious ambient soundbed with restrained distant foley cues' },
  'asmr-tactile-quiet': { sfxVolume: 0.68, musicVolume: 0.34, musicEnabled: true, mixNote: 'Soft close-mic tactile clicks, wood taps, and hushed calm backing' },
  'retro-mono-crunch': { sfxVolume: 0.95, musicVolume: 0.82, musicEnabled: true, mixNote: 'Centered punchy arcade cabinet balance with crisp chip presence' },
  'streamer-safe-no-music': { sfxVolume: 0.92, musicVolume: 0.0, musicEnabled: false, mixNote: 'Music bus muted by default for DMCA-free streams and podcast play' },
  custom: { sfxVolume: 0.85, musicVolume: 0.7, musicEnabled: true, mixNote: 'Custom mix ratios tuned per cartridge' },
};

export const RUNTIME_UI_DENSITIES: Readonly<Record<UiDensityId, RuntimeUiDensity>> = {
  'zero-chrome-diegetic': { hudScale: 0.82, fontScale: 0.92, minTouchPx: 44, compactBadges: true, densityNote: 'Near-zero screen chrome; meters live diegetically inside the world' },
  'minimal-corner-chips': { hudScale: 0.92, fontScale: 0.96, minTouchPx: 44, compactBadges: true, densityNote: 'Lightweight corner stat pills preserving maximum open playfield' },
  'balanced-arcade-bar': { hudScale: 1.0, fontScale: 1.0, minTouchPx: 46, compactBadges: false, densityNote: 'Clear top score/status strip with balanced readability and breathing room' },
  'tactical-multi-panel': { hudScale: 1.02, fontScale: 0.98, minTouchPx: 44, compactBadges: false, densityNote: 'Structured resource rail, command bar, and unit inspector panels' },
  'spreadsheet-strategy-rich': { hudScale: 0.96, fontScale: 0.94, minTouchPx: 42, compactBadges: false, densityNote: 'Information-dense tables, charts, and sortable management rosters' },
  'mobile-thumb-large': { hudScale: 1.18, fontScale: 1.14, minTouchPx: 56, compactBadges: false, densityNote: 'Oversized thumb-safe hit targets and bold high-legibility counters' },
  'accessibility-large-text': { hudScale: 1.24, fontScale: 1.28, minTouchPx: 56, compactBadges: false, densityNote: 'WCAG large typography, generous padding, and unmistakable contrast labels' },
  custom: { hudScale: 1.0, fontScale: 1.0, minTouchPx: 44, compactBadges: false, densityNote: 'Custom HUD density configured in src/ui/hud.ts' },
};

export const RUNTIME_ACCESSIBILITY_PRESETS: Readonly<Record<AccessibilityPresetId, RuntimeAccessibilityPreset>> = {
  standard: { reducedMotion: false, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Standard accessibility defaults with full runtime settings menu' },
  'reduced-motion-safe': { reducedMotion: true, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Disables camera shake, parallax sway, and rapid zoom punches' },
  'colorblind-assisted': { reducedMotion: false, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: true, a11yNote: 'Enforces colorblind-safe Okabe-Ito hues plus redundant shape/icon cues' },
  'high-visibility-large': { reducedMotion: false, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: true, preferColorblindPalette: true, a11yNote: 'Oversized HUD typography, bold outlines, and high-contrast legibility' },
  'one-hand-assist': { reducedMotion: false, zeroFlashing: false, simSpeedScale: 0.92, visualCaptions: false, preferLargeUi: true, preferColorblindPalette: false, a11yNote: 'Single-hand controls with generous input buffers and auto-aim assist' },
  'slow-mo-assist': { reducedMotion: false, zeroFlashing: false, simSpeedScale: 0.75, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Deterministic 0.75x simulation speed assist for comfortable reaction windows' },
  'audio-captions-visual': { reducedMotion: false, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: true, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Visual SFX captions, directional threat indicators, and beat cue rings' },
  'zero-flashing-photosensitive': { reducedMotion: true, zeroFlashing: true, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Hard zero screen-flash clamp and calm smooth transitions for photosensitivity' },
  custom: { reducedMotion: false, zeroFlashing: false, simSpeedScale: 1.0, visualCaptions: false, preferLargeUi: false, preferColorblindPalette: false, a11yNote: 'Custom accessibility profile documented in DESIGN.md' },
};

export const RUNTIME_PROCEDURAL_AUDIO_FOLEYS: Readonly<Record<ProceduralAudioFoleyId, RuntimeProceduralAudioFoley>> = {
  'arcade-crisp': { pitchScale: 1.08, lowpassHz: 9200, gainScale: 1.0, foleyNote: 'Bright crisp arcade bleeps, snappy hit transients, and clean chime tails' },
  'wood-paper-tabletop': { pitchScale: 0.92, lowpassHz: 3200, gainScale: 0.88, foleyNote: 'Warm wooden clicks, card snaps, paper rustles, and soft board knocks' },
  'metallic-industrial': { pitchScale: 0.86, lowpassHz: 6400, gainScale: 1.06, foleyNote: 'Heavy anvil clanks, pneumatic hisses, gear ratchets, and steel impacts' },
  'organic-nature-water': { pitchScale: 0.96, lowpassHz: 2800, gainScale: 0.86, foleyNote: 'Gentle water ripples, leaf brushes, bamboo knocks, and natural wind gusts' },
  'retro-bitcrushed': { pitchScale: 1.12, lowpassHz: 4800, gainScale: 1.02, foleyNote: 'Stepped 8-bit/16-bit square noise bursts and classic chip crunch' },
  'orchestral-resonant': { pitchScale: 0.95, lowpassHz: 5600, gainScale: 0.94, foleyNote: 'Resonant timpani thuds, brass swells, and warm concert-hall chimes' },
  'sci-fi-laser-synth': { pitchScale: 1.15, lowpassHz: 11000, gainScale: 1.0, foleyNote: 'Sleek plasma zaps, resonant FM sweeps, shield hums, and telemetry pings' },
  custom: { pitchScale: 1.0, lowpassHz: 7200, gainScale: 1.0, foleyNote: 'Custom procedural foley tuning defined per cartridge' },
};

export const RUNTIME_ANIMATION_STYLES: Readonly<Record<AnimationStyleId, RuntimeAnimationStyle>> = {
  'smooth-60fps': { stepQuantizeFps: 0, squashScale: 1.0, tweenSpeedScale: 1.0, usesPhysicsSwing: false, animNote: 'Fluid 60 FPS continuous interpolation and smooth skeletal motion' },
  'snappy-2frame-pixel': { stepQuantizeFps: 15, squashScale: 0.85, tweenSpeedScale: 1.2, usesPhysicsSwing: false, animNote: 'Crisp 2-frame arcade pixel snaps with instant attack-pose impact' },
  'stepped-stopmotion-12fps': { stepQuantizeFps: 12, squashScale: 0.9, tweenSpeedScale: 0.92, usesPhysicsSwing: false, animNote: 'Tactile claymation/paper 12 FPS stepped frame quantization' },
  'squash-stretch-cartoon': { stepQuantizeFps: 0, squashScale: 1.45, tweenSpeedScale: 1.15, usesPhysicsSwing: false, animNote: 'Exaggerated cartoon squash-and-stretch anticipation and follow-through' },
  'procedural-ik-spring': { stepQuantizeFps: 0, squashScale: 1.1, tweenSpeedScale: 1.05, usesPhysicsSwing: true, animNote: 'Spring-damped procedural limbs, capes, and secondary IK follow-through' },
  'card-flip-slide-tween': { stepQuantizeFps: 0, squashScale: 0.7, tweenSpeedScale: 1.25, usesPhysicsSwing: false, animNote: 'Crisp tabletop card-flip, tile-slide, and magnetic snap ease-out tweens' },
  'physics-ragdoll-pendulum': { stepQuantizeFps: 0, squashScale: 1.0, tweenSpeedScale: 0.95, usesPhysicsSwing: true, animNote: 'Verlet pendulum, chain sway, and dynamic physical impulse reactions' },
  'minimal-fade-cut': { stepQuantizeFps: 0, squashScale: 0.4, tweenSpeedScale: 0.85, usesPhysicsSwing: false, animNote: 'Restrained cross-fades and crisp cuts prioritizing calm clarity' },
  custom: { stepQuantizeFps: 0, squashScale: 1.0, tweenSpeedScale: 1.0, usesPhysicsSwing: false, animNote: 'Custom animation choreography defined in renderer' },
};

export const RUNTIME_SCORING_STRUCTURES: Readonly<Record<ScoringStructureId, RuntimeScoringStructure>> = {
  'raw-points-highscore': { showsNumericScore: true, showsParStars: false, showsMedalGrade: false, tracksTime: false, unscoredCozy: false, scoringNote: 'Classic numeric arcade score and multiplier leaderboard chase' },
  'par-stars-3tier': { showsNumericScore: false, showsParStars: true, showsMedalGrade: false, tracksTime: false, unscoredCozy: false, scoringNote: '1-to-3 star stage ratings based on par moves, accuracy, or efficiency' },
  'speedrun-timer-medal': { showsNumericScore: false, showsParStars: false, showsMedalGrade: true, tracksTime: true, unscoredCozy: false, scoringNote: 'Split timer with bronze/silver/gold/platinum speedrun medal grades' },
  'survival-time-waves': { showsNumericScore: true, showsParStars: false, showsMedalGrade: false, tracksTime: true, unscoredCozy: false, scoringNote: 'Escalating wave count and survival duration paired with kill/combo tally' },
  'completion-percentage': { showsNumericScore: false, showsParStars: false, showsMedalGrade: true, tracksTime: false, unscoredCozy: false, scoringNote: 'Map discovery, collectible registry, and 100% completion percentage' },
  'story-endings-collected': { showsNumericScore: false, showsParStars: false, showsMedalGrade: false, tracksTime: false, unscoredCozy: false, scoringNote: 'Tracked endings, character routes, and solved narrative milestones' },
  'elo-rank-ladder': { showsNumericScore: true, showsParStars: false, showsMedalGrade: true, tracksTime: false, unscoredCozy: false, scoringNote: 'Competitive match rating, division rank badges, and win streaks' },
  'cozy-unscored-sandbox': { showsNumericScore: false, showsParStars: false, showsMedalGrade: false, tracksTime: false, unscoredCozy: true, scoringNote: 'Stress-free unscored sandbox rewarding creative discovery and calm flow' },
  custom: { showsNumericScore: true, showsParStars: false, showsMedalGrade: false, tracksTime: false, unscoredCozy: false, scoringNote: 'Custom scoring structure documented in DESIGN.md' },
};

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
export function getRuntimeProgressionCurve(id?: ProgressionCurveId | string | null): RuntimeProgressionCurve {
  return isProgressionCurveId(id) ? RUNTIME_PROGRESSION_CURVES[id] : RUNTIME_PROGRESSION_CURVES.custom;
}
export function getRuntimeWorldScale(id?: WorldScaleId | string | null): RuntimeWorldScale {
  return isWorldScaleId(id) ? RUNTIME_WORLD_SCALES[id] : RUNTIME_WORLD_SCALES.custom;
}
export function getRuntimeSoundMix(id?: SoundMixId | string | null): RuntimeSoundMix {
  return isSoundMixId(id) ? RUNTIME_SOUND_MIXES[id] : RUNTIME_SOUND_MIXES.custom;
}
export function getRuntimeUiDensity(id?: UiDensityId | string | null): RuntimeUiDensity {
  return isUiDensityId(id) ? RUNTIME_UI_DENSITIES[id] : RUNTIME_UI_DENSITIES.custom;
}
export function getRuntimeAccessibilityPreset(id?: AccessibilityPresetId | string | null): RuntimeAccessibilityPreset {
  return isAccessibilityPresetId(id) ? RUNTIME_ACCESSIBILITY_PRESETS[id] : RUNTIME_ACCESSIBILITY_PRESETS.standard;
}
export function getRuntimeProceduralAudioFoley(id?: ProceduralAudioFoleyId | string | null): RuntimeProceduralAudioFoley {
  return isProceduralAudioFoleyId(id) ? RUNTIME_PROCEDURAL_AUDIO_FOLEYS[id] : RUNTIME_PROCEDURAL_AUDIO_FOLEYS.custom;
}
export function getRuntimeAnimationStyle(id?: AnimationStyleId | string | null): RuntimeAnimationStyle {
  return isAnimationStyleId(id) ? RUNTIME_ANIMATION_STYLES[id] : RUNTIME_ANIMATION_STYLES.custom;
}
export function getRuntimeScoringStructure(id?: ScoringStructureId | string | null): RuntimeScoringStructure {
  return isScoringStructureId(id) ? RUNTIME_SCORING_STRUCTURES[id] : RUNTIME_SCORING_STRUCTURES.custom;
}
