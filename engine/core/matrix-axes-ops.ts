/**
 * Operational & Systems Orthogonal Game Matrix Axes (Axes 25-36):
 * - Axis 25: Economy & Resource Model (`ECONOMY_MODEL_IDS`, 10 models)
 * - Axis 26: Narrative & Dialogue Delivery (`NARRATIVE_DELIVERY_IDS`, 9 deliveries)
 * - Axis 27: Physics Movement & Control Feel (`PHYSICS_FEEL_IDS`, 9 feels)
 * - Axis 28: Camera Juice & Motion Framing (`CAMERA_JUICE_IDS`, 8 profiles)
 * - Axis 29: Progression & Power Curve (`PROGRESSION_CURVE_IDS`, 9 curves)
 * - Axis 30: World Scale & Spatial Scope (`WORLD_SCALE_IDS`, 8 scales)
 * - Axis 31: Sound Mix & Bus Balance (`SOUND_MIX_IDS`, 8 mixes)
 * - Axis 32: UI Density & Chrome Scale (`UI_DENSITY_IDS`, 8 densities)
 * - Axis 33: Accessibility Preset (`ACCESSIBILITY_PRESET_IDS`, 9 presets)
 * - Axis 34: Procedural Audio Foley (`PROCEDURAL_AUDIO_FOLEY_IDS`, 8 profiles)
 * - Axis 35: Animation & Motion Style (`ANIMATION_STYLE_IDS`, 9 styles)
 * - Axis 36: Scoring & Victory Structure (`SCORING_STRUCTURE_IDS`, 9 structures)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { CameraStyleId, GenreId, PlayStyleId, ViewportOrientation } from './genre-catalog.ts';
import type { AudioStyleId, LoopStyleId, PhysicsModelId, WorldGenId } from './matrix-axes.ts';
import {
  ACCESSIBILITY_PRESET_IDS, ANIMATION_STYLE_IDS, CAMERA_JUICE_IDS, ECONOMY_MODEL_IDS,
  NARRATIVE_DELIVERY_IDS, PHYSICS_FEEL_IDS, PROCEDURAL_AUDIO_FOLEY_IDS, PROGRESSION_CURVE_IDS,
  RUNTIME_ACCESSIBILITY_PRESETS, RUNTIME_ANIMATION_STYLES, RUNTIME_CAMERA_JUICES, RUNTIME_ECONOMY_MODELS,
  RUNTIME_NARRATIVE_DELIVERIES, RUNTIME_PHYSICS_FEELS, RUNTIME_PROCEDURAL_AUDIO_FOLEYS,
  RUNTIME_PROGRESSION_CURVES, RUNTIME_SCORING_STRUCTURES, RUNTIME_SOUND_MIXES,
  RUNTIME_UI_DENSITIES, RUNTIME_WORLD_SCALES, SCORING_STRUCTURE_IDS,
  SOUND_MIX_IDS, UI_DENSITY_IDS, WORLD_SCALE_IDS,
  isAccessibilityPresetId, isAnimationStyleId, isCameraJuiceId, isEconomyModelId,
  isNarrativeDeliveryId, isPhysicsFeelId, isProceduralAudioFoleyId, isProgressionCurveId,
  isScoringStructureId, isSoundMixId, isUiDensityId, isWorldScaleId,
  type AccessibilityPresetId, type AnimationStyleId, type CameraJuiceId, type ColorPaletteMoodId,
  type ControlSchemeId, type EconomyModelId, type FailStateStyleId, type HudStyleId,
  type NarrativeDeliveryId, type PacingId, type PhysicsFeelId, type ProceduralAudioFoleyId,
  type ProgressionCurveId, type RuntimeAccessibilityPreset, type RuntimeAnimationStyle,
  type RuntimeCameraJuice, type RuntimeEconomyModel, type RuntimeNarrativeDelivery,
  type RuntimePhysicsFeel, type RuntimeProceduralAudioFoley, type RuntimeProgressionCurve,
  type RuntimeScoringStructure, type RuntimeSoundMix, type RuntimeUiDensity, type RuntimeWorldScale,
  type ScoringStructureId, type SoundMixId, type ToneId, type UiDensityId,
  type VfxDensityId, type WorldScaleId,
} from './runtime-recipes.ts';

export {
  ACCESSIBILITY_PRESET_IDS, ANIMATION_STYLE_IDS, CAMERA_JUICE_IDS, ECONOMY_MODEL_IDS,
  NARRATIVE_DELIVERY_IDS, PHYSICS_FEEL_IDS, PROCEDURAL_AUDIO_FOLEY_IDS, PROGRESSION_CURVE_IDS,
  SCORING_STRUCTURE_IDS, SOUND_MIX_IDS, UI_DENSITY_IDS, WORLD_SCALE_IDS,
  isAccessibilityPresetId, isAnimationStyleId, isCameraJuiceId, isEconomyModelId,
  isNarrativeDeliveryId, isPhysicsFeelId, isProceduralAudioFoleyId, isProgressionCurveId,
  isScoringStructureId, isSoundMixId, isUiDensityId, isWorldScaleId,
  type AccessibilityPresetId, type AnimationStyleId, type CameraJuiceId, type EconomyModelId,
  type NarrativeDeliveryId, type PhysicsFeelId, type ProceduralAudioFoleyId, type ProgressionCurveId,
  type ScoringStructureId, type SoundMixId, type UiDensityId, type WorldScaleId,
};

export interface EconomyModelRecipe extends RuntimeEconomyModel { readonly id: EconomyModelId; readonly label: string; }
export interface NarrativeDeliveryRecipe extends RuntimeNarrativeDelivery { readonly id: NarrativeDeliveryId; readonly label: string; }
export interface PhysicsFeelRecipe extends RuntimePhysicsFeel { readonly id: PhysicsFeelId; readonly label: string; readonly feelNote: string; }
export interface CameraJuiceRecipe extends RuntimeCameraJuice { readonly id: CameraJuiceId; readonly label: string; readonly framingNote: string; }
export interface ProgressionCurveRecipe extends RuntimeProgressionCurve { readonly id: ProgressionCurveId; readonly label: string; }
export interface WorldScaleRecipe extends RuntimeWorldScale { readonly id: WorldScaleId; readonly label: string; }
export interface SoundMixRecipe extends RuntimeSoundMix { readonly id: SoundMixId; readonly label: string; }
export interface UiDensityRecipe extends RuntimeUiDensity { readonly id: UiDensityId; readonly label: string; }
export interface AccessibilityPresetRecipe extends RuntimeAccessibilityPreset { readonly id: AccessibilityPresetId; readonly label: string; }
export interface ProceduralAudioFoleyRecipe extends RuntimeProceduralAudioFoley { readonly id: ProceduralAudioFoleyId; readonly label: string; }
export interface AnimationStyleRecipe extends RuntimeAnimationStyle { readonly id: AnimationStyleId; readonly label: string; }
export interface ScoringStructureRecipe extends RuntimeScoringStructure { readonly id: ScoringStructureId; readonly label: string; }

const makeEconomy = (id: EconomyModelId, label: string): EconomyModelRecipe => ({ id, label, ...RUNTIME_ECONOMY_MODELS[id] });
export const ECONOMY_MODEL_RECIPES: Readonly<Record<EconomyModelId, EconomyModelRecipe>> = {
  'none-pure-skill': makeEconomy('none-pure-skill', 'Pure Skill (No Economy)'),
  'score-multiplier-chain': makeEconomy('score-multiplier-chain', 'Score & Multiplier Chain'),
  'single-gold-shop': makeEconomy('single-gold-shop', 'Single Gold Upgrade Shop'),
  'multi-resource-gather': makeEconomy('multi-resource-gather', 'Multi-Resource Gather & Craft'),
  'energy-action-points': makeEconomy('energy-action-points', 'Energy & Action Points'),
  'ammo-scarcity-survival': makeEconomy('ammo-scarcity-survival', 'Ammo & Supply Scarcity'),
  'deck-mana-curve': makeEconomy('deck-mana-curve', 'Deck Mana Curve'),
  'market-supply-demand': makeEconomy('market-supply-demand', 'Dynamic Supply-Demand Market'),
  'gacha-loot-drops': makeEconomy('gacha-loot-drops', 'Rarity Loot & Relic Drops'),
  custom: makeEconomy('custom', 'Custom Economy Model'),
};

const makeNarrative = (id: NarrativeDeliveryId, label: string): NarrativeDeliveryRecipe => ({ id, label, ...RUNTIME_NARRATIVE_DELIVERIES[id] });
export const NARRATIVE_DELIVERY_RECIPES: Readonly<Record<NarrativeDeliveryId, NarrativeDeliveryRecipe>> = {
  'none-pure-arcade': makeNarrative('none-pure-arcade', 'Pure Arcade (No Narrative)'),
  'environmental-props': makeNarrative('environmental-props', 'Environmental Storytelling'),
  'bark-floating-bubbles': makeNarrative('bark-floating-bubbles', 'Floating Barks & Speech Bubbles'),
  'visual-novel-portraits': makeNarrative('visual-novel-portraits', 'Visual Novel Portraits'),
  'codex-lore-entries': makeNarrative('codex-lore-entries', 'Discoverable Codex & Lore'),
  'radio-codec-comms': makeNarrative('radio-codec-comms', 'Radio & Cockpit Codec Comms'),
  'branching-choice-tree': makeNarrative('branching-choice-tree', 'Branching Choice Tree'),
  'procedural-chronicle-log': makeNarrative('procedural-chronicle-log', 'Procedural Chronicle Log'),
  custom: makeNarrative('custom', 'Custom Narrative Delivery'),
};

const makePhysicsFeel = (id: PhysicsFeelId, label: string, feelNote: string): PhysicsFeelRecipe => ({ id, label, ...RUNTIME_PHYSICS_FEELS[id], feelNote });
export const PHYSICS_FEEL_RECIPES: Readonly<Record<PhysicsFeelId, PhysicsFeelRecipe>> = {
  'snappy-instant': makePhysicsFeel('snappy-instant', 'Snappy Instant Response', 'Zero-slop arcade acceleration and tight instant stops'),
  'weighty-momentum': makePhysicsFeel('weighty-momentum', 'Weighty Momentum', 'Deliberate inertia, grounded landings, and physical follow-through'),
  'floaty-low-gravity': makePhysicsFeel('floaty-low-gravity', 'Floaty Low-Gravity', 'Extended hang-time, graceful drift arcs, and generous air steering'),
  'drifty-ice-arc': makePhysicsFeel('drifty-ice-arc', 'Drifty Ice & Slide Arc', 'Low surface friction rewarding wide drift lines and momentum banking'),
  'tank-heavy-turn': makePhysicsFeel('tank-heavy-turn', 'Heavy Tank & Hull Turn', 'Committed turn rates and armored chassis weight with sturdy braking'),
  'elastic-bouncy': makePhysicsFeel('elastic-bouncy', 'Elastic Bouncy Impulse', 'Lively restitution rebounds, springy hops, and playful ricochets'),
  'grid-step-crisp': makePhysicsFeel('grid-step-crisp', 'Crisp Discrete Grid Step', 'Exact tile-locked transitions with zero drift or fractional slip'),
  'tactile-board-snap': makePhysicsFeel('tactile-board-snap', 'Tactile Board & Piece Snap', 'Magnetic tile/card drop-snapping with crisp tabletop settle feedback'),
  custom: makePhysicsFeel('custom', 'Custom Physics Feel', 'Bespoke movement tuning defined in src/sim/'),
};

const makeCameraJuice = (id: CameraJuiceId, label: string, framingNote: string): CameraJuiceRecipe => ({ id, label, ...RUNTIME_CAMERA_JUICES[id], framingNote });
export const CAMERA_JUICE_RECIPES: Readonly<Record<CameraJuiceId, CameraJuiceRecipe>> = {
  'locked-static': makeCameraJuice('locked-static', 'Locked Static Stage', 'Rock-steady framing ideal for boards, puzzles, and precision tables'),
  'gentle-follow': makeCameraJuice('gentle-follow', 'Gentle Damped Follow', 'Smooth spring tracking with restrained micro-shake and calm composition'),
  'dynamic-lookahead': makeCameraJuice('dynamic-lookahead', 'Dynamic Velocity Lookahead', 'Leads hero velocity and aim vectors to reveal oncoming hazards early'),
  'cinematic-dolly-zoom': makeCameraJuice('cinematic-dolly-zoom', 'Cinematic Dolly & Zoom', 'Expressive focal zooms on boss reveals, photo snaps, and finish beats'),
  'punched-impact-shake': makeCameraJuice('punched-impact-shake', 'Punched Impact & Shake', 'High-impact trauma shake and hitstop zoom punches for visceral action'),
  'tactical-pan-zoom': makeCameraJuice('tactical-pan-zoom', 'Tactical Pan & Zoom', 'Player-steered map panning and crisp zoom levels for battlefield clarity'),
  'motion-safe-reduced': makeCameraJuice('motion-safe-reduced', 'Motion-Safe Reduced Shake', 'Zero screen shake and calm motion defaults for vestibular accessibility'),
  custom: makeCameraJuice('custom', 'Custom Camera Juice', 'Bespoke camera feel tuned in renderer'),
};

const makeProgCurve = (id: ProgressionCurveId, label: string): ProgressionCurveRecipe => ({ id, label, ...RUNTIME_PROGRESSION_CURVES[id] });
export const PROGRESSION_CURVE_RECIPES: Readonly<Record<ProgressionCurveId, ProgressionCurveRecipe>> = {
  'flat-skill-pure': makeProgCurve('flat-skill-pure', 'Flat Skill-Only Mastery'),
  'linear-steady': makeProgCurve('linear-steady', 'Linear Steady Growth'),
  'exponential-power-fantasy': makeProgCurve('exponential-power-fantasy', 'Exponential Power Fantasy'),
  'horizontal-sidegrades': makeProgCurve('horizontal-sidegrades', 'Horizontal Sidegrade Breadth'),
  'rock-paper-scissors-counter': makeProgCurve('rock-paper-scissors-counter', 'Rock-Paper-Scissors Counter'),
  'diminishing-mastery': makeProgCurve('diminishing-mastery', 'Diminishing Mastery Curve'),
  'risk-curse-tradeoff': makeProgCurve('risk-curse-tradeoff', 'Risk & Curse Tradeoff'),
  'seasonal-prestige-reset': makeProgCurve('seasonal-prestige-reset', 'Seasonal Prestige Reset'),
  custom: makeProgCurve('custom', 'Custom Progression Curve'),
};

const makeWorldScale = (id: WorldScaleId, label: string): WorldScaleRecipe => ({ id, label, ...RUNTIME_WORLD_SCALES[id] });
export const WORLD_SCALE_RECIPES: Readonly<Record<WorldScaleId, WorldScaleRecipe>> = {
  'single-screen-board': makeWorldScale('single-screen-board', 'Single-Screen Board'),
  'compact-arena': makeWorldScale('compact-arena', 'Compact Arena'),
  'multi-room-dungeon': makeWorldScale('multi-room-dungeon', 'Multi-Room Dungeon'),
  'scrolling-corridor': makeWorldScale('scrolling-corridor', 'Scrolling Corridor'),
  'open-zone-region': makeWorldScale('open-zone-region', 'Open-Zone Region'),
  'planetary-archipelago': makeWorldScale('planetary-archipelago', 'Planetary Archipelago'),
  'cosmic-star-sector': makeWorldScale('cosmic-star-sector', 'Cosmic Star Sector'),
  custom: makeWorldScale('custom', 'Custom World Scale'),
};

const makeSoundMix = (id: SoundMixId, label: string): SoundMixRecipe => ({ id, label, ...RUNTIME_SOUND_MIXES[id] });
export const SOUND_MIX_RECIPES: Readonly<Record<SoundMixId, SoundMixRecipe>> = {
  'balanced-studio': makeSoundMix('balanced-studio', 'Balanced Studio Mix'),
  'punchy-sfx-forward': makeSoundMix('punchy-sfx-forward', 'Punchy SFX-Forward'),
  'music-driven-groove': makeSoundMix('music-driven-groove', 'Music-Driven Groove'),
  'atmospheric-reverb-bed': makeSoundMix('atmospheric-reverb-bed', 'Atmospheric Reverb Bed'),
  'asmr-tactile-quiet': makeSoundMix('asmr-tactile-quiet', 'ASMR Tactile Quiet'),
  'retro-mono-crunch': makeSoundMix('retro-mono-crunch', 'Retro Mono Crunch'),
  'streamer-safe-no-music': makeSoundMix('streamer-safe-no-music', 'Streamer-Safe (No Music)'),
  custom: makeSoundMix('custom', 'Custom Sound Mix'),
};

const makeUiDensity = (id: UiDensityId, label: string): UiDensityRecipe => ({ id, label, ...RUNTIME_UI_DENSITIES[id] });
export const UI_DENSITY_RECIPES: Readonly<Record<UiDensityId, UiDensityRecipe>> = {
  'zero-chrome-diegetic': makeUiDensity('zero-chrome-diegetic', 'Zero-Chrome Diegetic'),
  'minimal-corner-chips': makeUiDensity('minimal-corner-chips', 'Minimal Corner Chips'),
  'balanced-arcade-bar': makeUiDensity('balanced-arcade-bar', 'Balanced Arcade Bar'),
  'tactical-multi-panel': makeUiDensity('tactical-multi-panel', 'Tactical Multi-Panel'),
  'spreadsheet-strategy-rich': makeUiDensity('spreadsheet-strategy-rich', 'Spreadsheet Strategy Rich'),
  'mobile-thumb-large': makeUiDensity('mobile-thumb-large', 'Mobile Thumb Large'),
  'accessibility-large-text': makeUiDensity('accessibility-large-text', 'Accessibility Large Text'),
  custom: makeUiDensity('custom', 'Custom UI Density'),
};

const makeA11y = (id: AccessibilityPresetId, label: string): AccessibilityPresetRecipe => ({ id, label, ...RUNTIME_ACCESSIBILITY_PRESETS[id] });
export const ACCESSIBILITY_PRESET_RECIPES: Readonly<Record<AccessibilityPresetId, AccessibilityPresetRecipe>> = {
  standard: makeA11y('standard', 'Standard Accessibility'),
  'reduced-motion-safe': makeA11y('reduced-motion-safe', 'Reduced Motion Safe'),
  'colorblind-assisted': makeA11y('colorblind-assisted', 'Colorblind Assisted'),
  'high-visibility-large': makeA11y('high-visibility-large', 'High-Visibility Large UI'),
  'one-hand-assist': makeA11y('one-hand-assist', 'One-Hand Assist'),
  'slow-mo-assist': makeA11y('slow-mo-assist', 'Slow-Motion Speed Assist'),
  'audio-captions-visual': makeA11y('audio-captions-visual', 'Visual Audio Captions'),
  'zero-flashing-photosensitive': makeA11y('zero-flashing-photosensitive', 'Zero-Flashing Photosensitive'),
  custom: makeA11y('custom', 'Custom Accessibility Preset'),
};

const makeFoley = (id: ProceduralAudioFoleyId, label: string): ProceduralAudioFoleyRecipe => ({ id, label, ...RUNTIME_PROCEDURAL_AUDIO_FOLEYS[id] });
export const PROCEDURAL_AUDIO_FOLEY_RECIPES: Readonly<Record<ProceduralAudioFoleyId, ProceduralAudioFoleyRecipe>> = {
  'arcade-crisp': makeFoley('arcade-crisp', 'Arcade Crisp Foley'),
  'wood-paper-tabletop': makeFoley('wood-paper-tabletop', 'Wood & Paper Tabletop'),
  'metallic-industrial': makeFoley('metallic-industrial', 'Metallic Industrial'),
  'organic-nature-water': makeFoley('organic-nature-water', 'Organic Nature & Water'),
  'retro-bitcrushed': makeFoley('retro-bitcrushed', 'Retro Bitcrushed Chip'),
  'orchestral-resonant': makeFoley('orchestral-resonant', 'Orchestral Resonant'),
  'sci-fi-laser-synth': makeFoley('sci-fi-laser-synth', 'Sci-Fi Laser Synth'),
  custom: makeFoley('custom', 'Custom Procedural Foley'),
};

const makeAnim = (id: AnimationStyleId, label: string): AnimationStyleRecipe => ({ id, label, ...RUNTIME_ANIMATION_STYLES[id] });
export const ANIMATION_STYLE_RECIPES: Readonly<Record<AnimationStyleId, AnimationStyleRecipe>> = {
  'smooth-60fps': makeAnim('smooth-60fps', 'Smooth 60 FPS'),
  'snappy-2frame-pixel': makeAnim('snappy-2frame-pixel', 'Snappy 2-Frame Pixel'),
  'stepped-stopmotion-12fps': makeAnim('stepped-stopmotion-12fps', 'Stepped Stop-Motion 12 FPS'),
  'squash-stretch-cartoon': makeAnim('squash-stretch-cartoon', 'Squash & Stretch Cartoon'),
  'procedural-ik-spring': makeAnim('procedural-ik-spring', 'Procedural IK Spring'),
  'card-flip-slide-tween': makeAnim('card-flip-slide-tween', 'Card Flip & Slide Tween'),
  'physics-ragdoll-pendulum': makeAnim('physics-ragdoll-pendulum', 'Physics Ragdoll & Pendulum'),
  'minimal-fade-cut': makeAnim('minimal-fade-cut', 'Minimal Fade & Cut'),
  custom: makeAnim('custom', 'Custom Animation Style'),
};

const makeScoring = (id: ScoringStructureId, label: string): ScoringStructureRecipe => ({ id, label, ...RUNTIME_SCORING_STRUCTURES[id] });
export const SCORING_STRUCTURE_RECIPES: Readonly<Record<ScoringStructureId, ScoringStructureRecipe>> = {
  'raw-points-highscore': makeScoring('raw-points-highscore', 'Raw Points High Score'),
  'par-stars-3tier': makeScoring('par-stars-3tier', '3-Tier Par Stars'),
  'speedrun-timer-medal': makeScoring('speedrun-timer-medal', 'Speedrun Timer & Medals'),
  'survival-time-waves': makeScoring('survival-time-waves', 'Survival Time & Waves'),
  'completion-percentage': makeScoring('completion-percentage', 'Completion Percentage'),
  'story-endings-collected': makeScoring('story-endings-collected', 'Story Endings Collected'),
  'elo-rank-ladder': makeScoring('elo-rank-ladder', 'Elo Rank Ladder'),
  'cozy-unscored-sandbox': makeScoring('cozy-unscored-sandbox', 'Cozy Unscored Sandbox'),
  custom: makeScoring('custom', 'Custom Scoring Structure'),
};

export function getEconomyModelRecipe(economy?: EconomyModelId | string | null): EconomyModelRecipe {
  return isEconomyModelId(economy) ? ECONOMY_MODEL_RECIPES[economy] : ECONOMY_MODEL_RECIPES.custom;
}
export function getNarrativeDeliveryRecipe(narrative?: NarrativeDeliveryId | string | null): NarrativeDeliveryRecipe {
  return isNarrativeDeliveryId(narrative) ? NARRATIVE_DELIVERY_RECIPES[narrative] : NARRATIVE_DELIVERY_RECIPES.custom;
}
export function getPhysicsFeelRecipe(feel?: PhysicsFeelId | string | null): PhysicsFeelRecipe {
  return isPhysicsFeelId(feel) ? PHYSICS_FEEL_RECIPES[feel] : PHYSICS_FEEL_RECIPES.custom;
}
export function getCameraJuiceRecipe(juice?: CameraJuiceId | string | null): CameraJuiceRecipe {
  return isCameraJuiceId(juice) ? CAMERA_JUICE_RECIPES[juice] : CAMERA_JUICE_RECIPES.custom;
}
export function getProgressionCurveRecipe(curve?: ProgressionCurveId | string | null): ProgressionCurveRecipe {
  return isProgressionCurveId(curve) ? PROGRESSION_CURVE_RECIPES[curve] : PROGRESSION_CURVE_RECIPES.custom;
}
export function getWorldScaleRecipe(scale?: WorldScaleId | string | null): WorldScaleRecipe {
  return isWorldScaleId(scale) ? WORLD_SCALE_RECIPES[scale] : WORLD_SCALE_RECIPES.custom;
}
export function getSoundMixRecipe(mix?: SoundMixId | string | null): SoundMixRecipe {
  return isSoundMixId(mix) ? SOUND_MIX_RECIPES[mix] : SOUND_MIX_RECIPES.custom;
}
export function getUiDensityRecipe(density?: UiDensityId | string | null): UiDensityRecipe {
  return isUiDensityId(density) ? UI_DENSITY_RECIPES[density] : UI_DENSITY_RECIPES.custom;
}
export function getAccessibilityPresetRecipe(preset?: AccessibilityPresetId | string | null): AccessibilityPresetRecipe {
  return isAccessibilityPresetId(preset) ? ACCESSIBILITY_PRESET_RECIPES[preset] : ACCESSIBILITY_PRESET_RECIPES.standard;
}
export function getProceduralAudioFoleyRecipe(foley?: ProceduralAudioFoleyId | string | null): ProceduralAudioFoleyRecipe {
  return isProceduralAudioFoleyId(foley) ? PROCEDURAL_AUDIO_FOLEY_RECIPES[foley] : PROCEDURAL_AUDIO_FOLEY_RECIPES.custom;
}
export function getAnimationStyleRecipe(anim?: AnimationStyleId | string | null): AnimationStyleRecipe {
  return isAnimationStyleId(anim) ? ANIMATION_STYLE_RECIPES[anim] : ANIMATION_STYLE_RECIPES.custom;
}
export function getScoringStructureRecipe(scoring?: ScoringStructureId | string | null): ScoringStructureRecipe {
  return isScoringStructureId(scoring) ? SCORING_STRUCTURE_RECIPES[scoring] : SCORING_STRUCTURE_RECIPES.custom;
}

export function inferEconomyForGenreAndLoop(genre: GenreId, loop: LoopStyleId): EconomyModelId {
  if (genre === 'card-deckbuilder' || genre === 'deck-tactics-grid' || genre === 'casino-dice-roguelike' || genre === 'deck-city-builder') return 'deck-mana-curve';
  if (genre === 'shopkeeper-merchant' || genre === 'space-trading-freelancer' || genre === 'train-railroad-tycoon' || loop === 'trade-route-arbitrage') return 'market-supply-demand';
  if (genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'survival-crafting' || genre === 'farming-life-sim' || genre === 'alchemy-potion-craft' || genre === 'mining-drill-dig' || loop === 'dig-upgrade-descend') return 'multi-resource-gather';
  if (genre === 'horror-stealth' || genre === 'submarine-sonar-sim' || genre === 'fps-tps-shooter' || loop === 'extraction-expedition') return 'ammo-scarcity-survival';
  if (genre === 'tactical-srpg' || genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'rts-4x' || genre === 'hacking-netrunner-sim' || genre === 'mech-tactical-squad') return 'energy-action-points';
  if (genre === 'creature-collector' || genre === 'monster-ranch-breeder' || genre === 'topdown-rpg-roguelike' || genre === 'tower-climb-roguelike' || genre === 'pinball-roguelike' || genre === 'survivors-bullet-heaven-3d') return 'gacha-loot-drops';
  if (genre === 'tower-defense' || genre === 'auto-battler' || genre === 'tycoon-idle' || genre === 'gladiator-arena-mgmt' || genre === 'mech-garage-customizer' || genre === 'sports-management-gm' || genre === 'pet-tamagotchi-care' || genre === 'hospital-clinic-tycoon' || genre === 'rhythm-tactics-dungeon' || loop === 'arena-gladiator-season' || loop === 'contract-gig-board' || loop === 'triage-shift-survival') return 'single-gold-shop';
  if (genre === 'action-survivor' || genre === 'shmup-bullet-hell' || genre === 'endless-runner' || genre === 'rhythm-music' || genre === 'rhythm-runner' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'skate-trick-arcade' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'air-traffic-control' || genre === 'merge-evolution-puzzle' || genre === 'photography-safari' || genre === 'ferry-boat-harbor-sim' || genre === 'music-dj-turntable' || genre === 'archery-wind-range' || genre === 'domino-chain-physics' || loop === 'endless-score-chase' || loop === 'time-attack-trial' || loop === 'delivery-shift-rush' || loop === 'merge-tier-ascension' || loop === 'dj-crowd-hype-set') return 'score-multiplier-chain';
  if (genre === 'custom') return 'custom';
  return 'none-pure-skill';
}

export function inferNarrativeForGenreAndTone(genre: GenreId, tone: ToneId, loop: LoopStyleId): NarrativeDeliveryId {
  if (genre === 'visual-novel-narrative' || genre === 'courtroom-debate-mystery' || loop === 'courtroom-trial-arc') return 'visual-novel-portraits';
  if (genre === 'mystery-detective' || loop === 'narrative-chapters') return 'branching-choice-tree';
  if (genre === 'flight-space-sim' || genre === 'rail-shooter' || genre === 'submarine-sonar-sim' || genre === 'air-traffic-control' || genre === 'hacking-netrunner-sim' || genre === 'mech-vehicular-combat' || genre === 'heist-caper-tactics' || genre === 'mech-tactical-squad' || genre === 'ferry-boat-harbor-sim') return 'radio-codec-comms';
  if (genre === 'colony-management' || genre === 'gladiator-arena-mgmt' || genre === 'sports-management-gm' || genre === 'rts-4x' || genre === 'monster-ranch-breeder' || genre === 'hospital-clinic-tycoon' || loop === 'arena-gladiator-season' || loop === 'triage-shift-survival') return 'procedural-chronicle-log';
  if (genre === 'archeology-excavation' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || genre === 'photography-safari' || genre === 'creature-collector' || genre === 'alchemy-potion-craft' || genre === 'escape-room-adventure' || genre === 'detective-forensics-lab' || loop === 'time-loop-reset-knowledge' || loop === 'photo-album-expedition' || loop === 'forensics-lab-case') return 'codex-lore-entries';
  if (genre === 'shopkeeper-merchant' || genre === 'farming-life-sim' || genre === 'cooking-time-mgmt' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'pet-tamagotchi-care' || genre === 'brawler-beatemup' || genre === 'crowd-swarm-commander' || genre === 'music-dj-turntable' || tone === 'whimsical-playful' || tone === 'eccentric-whimsy' || tone === 'satirical-absurd' || tone === 'swagger-street-style') return 'bark-floating-bubbles';
  if (genre === 'platformer-metroidvania' || genre === 'action-rpg-soulslike' || genre === 'horror-stealth' || genre === 'dungeon-crawler-fp' || genre === 'mining-drill-dig' || genre === 'parkour-firstperson' || genre === 'rhythm-tactics-dungeon' || tone === 'melancholic-poetic' || tone === 'serene-contemplative' || tone === 'reverent-ceremonial') return 'environmental-props';
  if (genre === 'custom') return 'custom';
  return 'none-pure-arcade';
}

export function inferPhysicsFeelForPhysicsPlayAndGenre(physics: PhysicsModelId, play: PlayStyleId, genre: GenreId): PhysicsFeelId {
  if (physics === 'ice-zero-friction-slide' || physics === 'vehicle-drift') return 'drifty-ice-arc';
  if (physics === 'buoyant-balloon-wind' || physics === 'orbital-gravity-wells' || physics === 'flight-6dof' || physics === 'fluid-buoyancy' || genre === 'balloon-physics-float') return 'floaty-low-gravity';
  if (physics === 'pinball-elastic' || physics === 'rigid-bounce' || physics === 'ballistic-trajectory' || physics === 'domino-rigid-cascade' || physics === 'arrow-wind-ballistics') return 'elastic-bouncy';
  if (physics === 'buoyant-ship-sailing' || physics === 'submarine-buoyancy-sonar' || physics === 'ferry-wake-buoyancy' || genre === 'mech-vehicular-combat' || genre === 'mining-drill-dig') return 'tank-heavy-turn';
  if (physics === 'card-rule-engine' || physics === 'origami-hinge-fold' || play === 'drag-and-drop' || play === 'merge-drag-stack' || play === 'tile-rotate-connect' || play === 'deck-grid-placement' || play === 'alchemy-mixing-drag' || play === 'origami-crease-fold' || play === 'turntable-scratch-cue') return 'tactile-board-snap';
  if (physics === 'grid-discrete' || physics === 'hex-tactical' || physics === 'turn-state-machine' || play === 'grid-step-turn' || play === 'turn-based' || play === 'beat-grid-step') return 'grid-step-crisp';
  if (physics === 'momentum-parkour-wallrun' || physics === 'grapple-pendulum' || physics === 'structural-truss-stress' || genre === 'action-rpg-soulslike' || genre === 'skate-trick-arcade' || genre === 'delivery-courier-3d') return 'weighty-momentum';
  if (genre === 'custom' && physics === 'custom') return 'custom';
  return 'snappy-instant';
}

export function inferCameraJuiceForCameraToneAndVfx(camera: CameraStyleId, tone: ToneId, vfx: VfxDensityId): CameraJuiceId {
  if (vfx === 'reduced-accessibility') return 'motion-safe-reduced';
  if (camera === 'fixed-board' || camera === 'radar-scope-ortho' || camera === 'split-panel-comic' || camera === 'cockpit-dashboard' || camera === 'macro-tabletop-closeup') return 'locked-static';
  if (camera === 'isometric' || camera === 'isometric-rotatable-4dir' || camera === 'diorama-zoom-pan' || camera === 'tabletop-tilted-3d' || camera === 'cutaway-cross-section') return 'tactical-pan-zoom';
  if (camera === 'viewfinder-lens-zoom' || camera === 'fixed-cinematic-angles' || camera === 'side-parallax-zoom' || camera === 'orbital-planet-surface') return 'cinematic-dolly-zoom';
  if (vfx === 'juicy-arcade' || tone === 'arcade-kinetic' || tone === 'frantic-slapstick' || tone === 'triumphant-sporting' || tone === 'swagger-street-style') return 'punched-impact-shake';
  if (camera === 'side-view' || camera === 'top-down' || camera === 'top-down-rotating' || camera === 'third-person-chase' || camera === 'over-the-shoulder-3d' || camera === 'subterranean-dig-follow' || camera === 'first-person' || camera === 'first-person-cockpit-3d' || camera === 'rail-spline' || camera === 'multi-lane-perspective') return 'dynamic-lookahead';
  if (camera === 'custom' && tone === 'custom') return 'custom';
  return 'gentle-follow';
}

export function inferProgressionCurveForGenreAndLoop(genre: GenreId, loop: LoopStyleId): ProgressionCurveId {
  if (loop === 'idle-prestige' || genre === 'tycoon-idle') return 'seasonal-prestige-reset';
  if (genre === 'action-survivor' || genre === 'survivors-bullet-heaven-3d' || genre === 'pinball-roguelike') return 'exponential-power-fantasy';
  if (genre === 'tower-climb-roguelike' || genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike' || genre === 'deck-tactics-grid' || genre === 'deck-city-builder') return 'risk-curse-tradeoff';
  if (genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'auto-battler' || genre === 'creature-collector' || genre === 'mech-tactical-squad' || genre === 'fighting-duel') return 'rock-paper-scissors-counter';
  if (genre === 'platformer-metroidvania' || genre === 'horror-stealth' || genre === 'heist-caper-tactics' || genre === 'mech-garage-customizer' || genre === 'alchemy-potion-craft') return 'horizontal-sidegrades';
  if (genre === 'puzzle-match-logic' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'word-trivia' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle' || genre === 'rhythm-music' || genre === 'music-dj-turntable' || genre === 'archery-wind-range' || genre === 'golf-precision' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || loop === 'fold-par-blueprint') return 'flat-skill-pure';
  if (genre === 'action-rpg-soulslike' || genre === 'shmup-bullet-hell' || genre === 'rhythm-tactics-dungeon' || genre === 'parkour-firstperson') return 'diminishing-mastery';
  if (genre === 'custom') return 'custom';
  return 'linear-steady';
}

export function inferWorldScaleForGenreAndWorldGen(genre: GenreId, worldGen: WorldGenId, camera: CameraStyleId): WorldScaleId {
  if (worldGen === 'solar-system-sectors' || worldGen === 'star-lane-trade-web' || genre === 'flight-space-sim' || genre === 'space-trading-freelancer') return 'cosmic-star-sector';
  if (worldGen === 'island-archipelago' || genre === 'naval-maritime-combat' || genre === 'ferry-boat-harbor-sim') return 'planetary-archipelago';
  if (worldGen === 'open-chunked' || worldGen === 'infinite-chunk-biome' || worldGen === 'savanna-biome-zones' || worldGen === 'overworld-plus-encounters' || worldGen === 'railway-network-graph') return 'open-zone-region';
  if (genre === 'music-dj-turntable' || genre === 'origami-fold-puzzle' || genre === 'detective-forensics-lab' || genre === 'pinball-roguelike') return 'single-screen-board';
  if (worldGen === 'procedural-track-spline' || worldGen === 'procedural-endless' || camera === 'horizontal-scroll' || camera === 'vertical-scroll' || camera === 'rail-spline' || camera === 'multi-lane-perspective') return 'scrolling-corridor';
  if (worldGen === 'procedural-rooms' || worldGen === 'dungeon-bsp-rooms' || worldGen === 'cave-cellular-automata' || worldGen === 'metroidvania-interconnected' || worldGen === 'vertical-tower-floors' || worldGen === 'layered-dig-strata' || worldGen === 'mineral-vein-strata' || genre === 'rhythm-tactics-dungeon') return 'multi-room-dungeon';
  if (camera === 'fixed-board' || camera === 'macro-tabletop-closeup' || camera === 'radar-scope-ortho' || worldGen === 'board-seeded' || worldGen === 'circuit-logic-board') return 'single-screen-board';
  if (genre === 'custom') return 'custom';
  return 'compact-arena';
}

export function inferSoundMixForAudioAndPacing(audio: AudioStyleId, pacing: PacingId, tone: ToneId): SoundMixId {
  if (audio === 'silent-tactile') return 'streamer-safe-no-music';
  if (pacing === 'rhythm-locked' || audio === 'turntable-breakbeat' || audio === 'funk-groove-bass' || audio === 'synthwave-arp') return 'music-driven-groove';
  if (audio === 'chiptune-8bit' || audio === 'chiptune-16bit-fm') return 'retro-mono-crunch';
  if (audio === 'minimal-foley' || audio === 'acoustic-tabletop' || audio === 'zen-koto-chimes' || audio === 'clockwork-music-box' || tone === 'serene-contemplative' || tone === 'playful-tactile') return 'asmr-tactile-quiet';
  if (audio === 'dark-ambient' || audio === 'ambient-space-drone' || audio === 'sonar-submerged-ping' || audio === 'ethereal-choir-hymn' || audio === 'vaporwave-slowed') return 'atmospheric-reverb-bed';
  if (pacing === 'brisk-arcade' || pacing === 'frantic-bullethell' || pacing === 'micro-burst-5sec' || tone === 'arcade-kinetic' || tone === 'clinical-urgent') return 'punchy-sfx-forward';
  if (audio === 'custom' && pacing === 'custom') return 'custom';
  return 'balanced-studio';
}

export function inferUiDensityForGenreHudAndOrientation(
  genre: GenreId,
  hudStyle: HudStyleId,
  orientation: ViewportOrientation,
): UiDensityId {
  if (hudStyle === 'diegetic-world') return 'zero-chrome-diegetic';
  if (orientation === 'portrait') return 'mobile-thumb-large';
  if (genre === 'sports-management-gm' || genre === 'rts-4x' || genre === 'factory-automation' || genre === 'train-railroad-tycoon' || genre === 'colony-management' || genre === 'hospital-clinic-tycoon' || genre === 'gladiator-arena-mgmt') return 'spreadsheet-strategy-rich';
  if (genre === 'tactical-srpg' || genre === 'mech-tactical-squad' || genre === 'tower-defense' || genre === 'city-base-builder' || genre === 'deck-city-builder' || genre === 'detective-forensics-lab' || genre === 'air-traffic-control' || genre === 'submarine-sonar-sim' || genre === 'hacking-netrunner-sim' || hudStyle === 'tactical-bezel' || hudStyle === 'cockpit-mfd' || hudStyle === 'medical-triage-chart') return 'tactical-multi-panel';
  if (hudStyle === 'minimal-floating' || hudStyle === 'minimal-floating-pips' || hudStyle === 'zen-calligraphy-bar' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics' || genre === 'photography-safari') return 'minimal-corner-chips';
  if (genre === 'custom') return 'custom';
  return 'balanced-arcade-bar';
}

export function inferAccessibilityPreset(
  vfx: VfxDensityId,
  cameraJuice: CameraJuiceId,
  palette: ColorPaletteMoodId,
  control: ControlSchemeId,
  uiDensity: UiDensityId,
): AccessibilityPresetId {
  if (cameraJuice === 'motion-safe-reduced' || vfx === 'reduced-accessibility') return 'reduced-motion-safe';
  if (palette === 'colorblind-okabe-ito' || palette === 'colorblind-deuteranopia-safe') return 'colorblind-assisted';
  if (palette === 'high-contrast-accessible' || uiDensity === 'accessibility-large-text') return 'high-visibility-large';
  if (control === 'one-hand-tap' || control === 'accessibility-one-switch') return 'one-hand-assist';
  return 'standard';
}

export function inferProceduralAudioFoley(
  audio: AudioStyleId,
  art: ArtStyleId,
  tone: ToneId,
): ProceduralAudioFoleyId {
  if (audio === 'chiptune-8bit' || audio === 'chiptune-16bit-fm' || audio === 'glitch-idm-breaks' || art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'retro-crt' || art === 'retro-gb-4shade' || art === 'pico-micro-pixel') return 'retro-bitcrushed';
  if (audio === 'synthwave-retro' || audio === 'synthwave-arp' || audio === 'ambient-space-drone' || audio === 'acid-303-rave' || audio === 'sonar-submerged-ping' || art === 'orbital-hdr' || art === 'neon-cyber' || art === 'cyber-hologram-ui') return 'sci-fi-laser-synth';
  if (audio === 'industrial-percussive' || audio === 'industrial-metal-riff' || audio === 'clockwork-music-box' || art === 'sci-fi-industrial' || art === 'steampunk-brass' || art === 'brutalist-concrete') return 'metallic-industrial';
  if (audio === 'orchestral-epic' || audio === 'cathedral-organ' || audio === 'chamber-strings' || audio === 'colosseum-brass-drums' || audio === 'ethereal-choir-hymn' || audio === 'celesta-musicbox') return 'orchestral-resonant';
  if (audio === 'acoustic-tabletop' || audio === 'baroque-harpsichord' || audio === 'lofi-cozy' || audio === 'silent-tactile' || art === 'tabletop-wood' || art === 'hand-painted-parchment' || art === 'papercraft-origami' || art === 'isometric-paper-craft') return 'wood-paper-tabletop';
  if (audio === 'folk-acoustic' || audio === 'eastern-pentatonic' || audio === 'zen-koto-chimes' || audio === 'shakuhachi-zen' || audio === 'kalimba-lullaby' || audio === 'tropical-steel-pan' || audio === 'marimba-jungle-pulse' || audio === 'accordion-harbor-waltz' || tone === 'serene-contemplative') return 'organic-nature-water';
  if (audio === 'custom' && art === 'custom') return 'custom';
  return 'arcade-crisp';
}

export function inferAnimationStyle(
  art: ArtStyleId,
  play: PlayStyleId,
  physics: PhysicsModelId,
): AnimationStyleId {
  if (art === 'claymation-felt-stop' || art === 'paper-theater' || art === 'folk-paper-cutout' || art === 'isometric-paper-craft' || art === 'papercraft-origami') return 'stepped-stopmotion-12fps';
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'retro-gb-4shade' || art === 'retro-ega-16' || art === 'retro-cga-4color' || art === 'pico-micro-pixel' || art === 'isometric-pixel' || art === 'monochrome-1bit' || art === 'retro-c64-palette' || art === 'retro-dos-vga') return 'snappy-2frame-pixel';
  if (art === 'rubberhose-1930s' || art === 'comic-halftone' || art === 'kawaii-sticker' || art === 'sunny-stylized' || art === 'pop-art-screenprint') return 'squash-stretch-cartoon';
  if (physics === 'cloth-rope-verlet' || physics === 'grapple-pendulum' || physics === 'domino-rigid-cascade' || physics === 'pinball-elastic' || physics === 'structural-truss-stress') return 'physics-ragdoll-pendulum';
  if (physics === 'card-rule-engine' || physics === 'origami-hinge-fold' || play === 'drag-and-drop' || play === 'deck-grid-placement' || play === 'merge-drag-stack' || play === 'tile-rotate-connect' || play === 'origami-crease-fold') return 'card-flip-slide-tween';
  if (play === 'narrative-choice' || play === 'dialogue-cross-examine' || play === 'typing-text' || art === 'minimal-zen-sand' || art === 'minimalist-bauhaus') return 'minimal-fade-cut';
  if (physics === 'momentum-parkour-wallrun' || physics === 'platformer-gravity' || physics === 'fighting-frame-data' || play === 'precision-platformer') return 'procedural-ik-spring';
  if (art === 'custom' && play === 'custom') return 'custom';
  return 'smooth-60fps';
}

export function inferScoringStructure(
  genre: GenreId,
  loop: LoopStyleId,
  failState: FailStateStyleId,
): ScoringStructureId {
  if (failState === 'no-fail-cozy' && (loop === 'open-sandbox' || loop === 'calendar-life-cycle' || genre === 'sandbox-creative' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy' || genre === 'pet-tamagotchi-care')) return 'cozy-unscored-sandbox';
  if (loop === 'narrative-chapters' || loop === 'courtroom-trial-arc' || genre === 'visual-novel-narrative' || genre === 'courtroom-debate-mystery' || genre === 'mystery-detective') return 'story-endings-collected';
  if (loop === 'tournament-bracket' || loop === 'match-versus' || genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'sports-management-gm' || genre === 'board-tabletop') return 'elo-rank-ladder';
  if (loop === 'time-attack-trial' || genre === 'racing-driving' || genre === 'parkour-firstperson') return 'speedrun-timer-medal';
  if (loop === 'wave-survival' || loop === 'triage-shift-survival' || genre === 'action-survivor' || genre === 'survivors-bullet-heaven-3d' || genre === 'tower-defense') return 'survival-time-waves';
  if (loop === 'puzzle-pack' || loop === 'fold-par-blueprint' || genre === 'golf-precision' || genre === 'sokoban-push-puzzle' || genre === 'origami-fold-puzzle' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle' || genre === 'pipe-circuit-routing') return 'par-stars-3tier';
  if (genre === 'platformer-metroidvania' || genre === 'creature-collector' || genre === 'photography-safari' || genre === 'archeology-excavation' || genre === 'hidden-object-seek' || genre === 'detective-forensics-lab' || loop === 'photo-album-expedition' || loop === 'forensics-lab-case') return 'completion-percentage';
  if (genre === 'custom' && loop === 'custom') return 'custom';
  return 'raw-points-highscore';
}
