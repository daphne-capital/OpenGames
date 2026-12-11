/**
 * Advanced Orthogonal Game Matrix Axes (Axes 17-28):
 * - Axis 17: Pacing & Telegraph Rhythm (`PACING_IDS`, 12 pacings)
 * - Axis 18: Control Scheme & Ergonomics (`CONTROL_SCHEME_IDS`, 13 schemes)
 * - Axis 19: Color Palette Mood & Accessibility (`COLOR_PALETTE_MOOD_IDS`, 15 moods)
 * - Axis 20: Fail State & Recovery Style (`FAIL_STATE_STYLE_IDS`, 12 fail states)
 * - Axis 21: Combat & Conflict Resolution Style (`COMBAT_STYLE_IDS`, 11 styles)
 * - Axis 22: AI & NPC Behavior Architecture (`AI_BEHAVIOR_IDS`, 11 behaviors)
 * - Axis 23: VFX Particle & Flash Density (`VFX_DENSITY_IDS`, 8 densities)
 * - Axis 24: Target Session Length & Arc (`SESSION_LENGTH_IDS`, 8 lengths)
 * - Axis 25: Economy & Resource Model (`ECONOMY_MODEL_IDS`, 10 models)
 * - Axis 26: Narrative & Dialogue Delivery (`NARRATIVE_DELIVERY_IDS`, 9 deliveries)
 * - Axis 27: Physics Movement & Control Feel (`PHYSICS_FEEL_IDS`, 9 feels)
 * - Axis 28: Camera Juice & Motion Framing (`CAMERA_JUICE_IDS`, 8 profiles)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { CameraStyleId, GenreId, PlayStyleId, ViewportOrientation } from './genre-catalog.ts';
import type { DifficultyCurveId, LoopStyleId, PhysicsModelId, SettingId } from './matrix-axes.ts';
import {
  AI_BEHAVIOR_IDS, CAMERA_JUICE_IDS, COLOR_PALETTE_MOOD_IDS, COMBAT_STYLE_IDS, CONTROL_SCHEME_IDS,
  ECONOMY_MODEL_IDS, FAIL_STATE_STYLE_IDS, NARRATIVE_DELIVERY_IDS, PACING_IDS, PHYSICS_FEEL_IDS,
  RUNTIME_AI_BEHAVIORS, RUNTIME_CAMERA_JUICES, RUNTIME_COLOR_PALETTE_MOODS, RUNTIME_COMBAT_STYLES,
  RUNTIME_CONTROL_SCHEMES, RUNTIME_ECONOMY_MODELS, RUNTIME_FAIL_STATE_STYLES,
  RUNTIME_NARRATIVE_DELIVERIES, RUNTIME_PACING, RUNTIME_PHYSICS_FEELS, RUNTIME_SESSION_LENGTHS,
  RUNTIME_VFX_DENSITIES, SESSION_LENGTH_IDS, VFX_DENSITY_IDS,
  isAiBehaviorId, isCameraJuiceId, isColorPaletteMoodId, isCombatStyleId, isControlSchemeId,
  isEconomyModelId, isFailStateStyleId, isNarrativeDeliveryId, isPacingId, isPhysicsFeelId,
  isSessionLengthId, isVfxDensityId,
  type AiBehaviorId, type CameraJuiceId, type ColorPaletteMoodId, type CombatStyleId,
  type ControlSchemeId, type EconomyModelId, type FailStateStyleId, type NarrativeDeliveryId,
  type PacingId, type PhysicsFeelId, type RuntimeAiBehavior, type RuntimeCameraJuice,
  type RuntimeColorPaletteMood, type RuntimeCombatStyle, type RuntimeControlScheme,
  type RuntimeEconomyModel, type RuntimeFailStateStyle, type RuntimeNarrativeDelivery,
  type RuntimePacing, type RuntimePhysicsFeel, type RuntimeSessionLength, type RuntimeVfxDensity,
  type SessionLengthId, type ToneId, type VfxDensityId,
} from './runtime-recipes.ts';

export {
  AI_BEHAVIOR_IDS, CAMERA_JUICE_IDS, COLOR_PALETTE_MOOD_IDS, COMBAT_STYLE_IDS, CONTROL_SCHEME_IDS,
  ECONOMY_MODEL_IDS, FAIL_STATE_STYLE_IDS, NARRATIVE_DELIVERY_IDS, PACING_IDS, PHYSICS_FEEL_IDS,
  SESSION_LENGTH_IDS, VFX_DENSITY_IDS,
  isAiBehaviorId, isCameraJuiceId, isColorPaletteMoodId, isCombatStyleId, isControlSchemeId,
  isEconomyModelId, isFailStateStyleId, isNarrativeDeliveryId, isPacingId, isPhysicsFeelId,
  isSessionLengthId, isVfxDensityId,
  type AiBehaviorId, type CameraJuiceId, type ColorPaletteMoodId, type CombatStyleId,
  type ControlSchemeId, type EconomyModelId, type FailStateStyleId, type NarrativeDeliveryId,
  type PacingId, type PhysicsFeelId, type SessionLengthId, type VfxDensityId,
};

export interface PacingRecipe extends RuntimePacing {
  readonly id: PacingId;
  readonly label: string;
  readonly cadenceNote: string;
}

export interface ControlSchemeRecipe extends RuntimeControlScheme {
  readonly id: ControlSchemeId;
  readonly label: string;
  readonly ergonomicsNote: string;
}

export interface ColorPaletteMoodRecipe extends RuntimeColorPaletteMood {
  readonly id: ColorPaletteMoodId;
  readonly label: string;
  readonly harmonyNote: string;
}

export interface FailStateStyleRecipe extends RuntimeFailStateStyle {
  readonly id: FailStateStyleId;
  readonly label: string;
  readonly recoveryNote: string;
}

export interface CombatStyleRecipe extends RuntimeCombatStyle {
  readonly id: CombatStyleId;
  readonly label: string;
  readonly resolutionCue: string;
}

export interface AiBehaviorRecipe extends RuntimeAiBehavior {
  readonly id: AiBehaviorId;
  readonly label: string;
  readonly behaviorNote: string;
}

export interface VfxDensityRecipe extends RuntimeVfxDensity {
  readonly id: VfxDensityId;
  readonly label: string;
  readonly densityNote: string;
}

export interface SessionLengthRecipe extends RuntimeSessionLength {
  readonly id: SessionLengthId;
  readonly label: string;
}

export interface EconomyModelRecipe extends RuntimeEconomyModel {
  readonly id: EconomyModelId;
  readonly label: string;
}

export interface NarrativeDeliveryRecipe extends RuntimeNarrativeDelivery {
  readonly id: NarrativeDeliveryId;
  readonly label: string;
}

export interface PhysicsFeelRecipe extends RuntimePhysicsFeel {
  readonly id: PhysicsFeelId;
  readonly label: string;
  readonly feelNote: string;
}

export interface CameraJuiceRecipe extends RuntimeCameraJuice {
  readonly id: CameraJuiceId;
  readonly label: string;
  readonly framingNote: string;
}

function makePacingRecipe(id: PacingId, label: string, cadenceNote: string): PacingRecipe {
  return { id, label, ...RUNTIME_PACING[id], cadenceNote };
}

export const PACING_RECIPES: Readonly<Record<PacingId, PacingRecipe>> = {
  'zen-meditative': makePacingRecipe('zen-meditative', 'Zen Meditative', 'Unhurried flow with generous breathing room and zero panic timers'),
  'contemplative-turn': makePacingRecipe('contemplative-turn', 'Contemplative Turn-Based', 'Zero real-time clock pressure; rewards deep lookahead and clean moves'),
  'steady-adventure': makePacingRecipe('steady-adventure', 'Steady Adventure', 'Balanced exploration beats punctuated by fair escalating set-pieces'),
  'tactical-deliberate': makePacingRecipe('tactical-deliberate', 'Tactical Deliberate', 'Methodical positioning, clear enemy intents, and readable cooldowns'),
  'brisk-arcade': makePacingRecipe('brisk-arcade', 'Brisk Arcade Tempo', 'Snappy 20-second escalation cadence with crisp combo windows'),
  'frantic-bullethell': makePacingRecipe('frantic-bullethell', 'Frantic Bullet-Hell', 'Dense telegraphed patterns (>=0.50s floor) with high-octane dodge flow'),
  'micro-burst-5sec': makePacingRecipe('micro-burst-5sec', '5-Second Micro-Bursts', 'Rapid-fire 5-second microgame swaps with instant visual rules'),
  'slow-burn-tension': makePacingRecipe('slow-burn-tension', 'Slow-Burn Tension', 'Quiet stalking intervals building into sharp high-stakes encounters'),
  'rhythm-locked': makePacingRecipe('rhythm-locked', 'Rhythm Beat-Locked', 'All hazards, spawns, and player actions quantized to musical beat grid'),
  'escalating-crescendo': makePacingRecipe('escalating-crescendo', 'Escalating Crescendo', 'Starts measured and steadily compresses wave cadence and tempo toward climax'),
  'turn-timed-blitz': makePacingRecipe('turn-timed-blitz', 'Turn-Timed Blitz Clock', 'Discrete turns paired with a snappy shot-clock for exhilarating pressure'),
  custom: makePacingRecipe('custom', 'Custom Pacing Rhythm', 'Bespoke session cadence defined in DESIGN.md'),
};

function makeControlSchemeRecipe(id: ControlSchemeId, label: string, ergonomicsNote: string): ControlSchemeRecipe {
  return { id, label, ...RUNTIME_CONTROL_SCHEMES[id], ergonomicsNote };
}

export const CONTROL_SCHEME_RECIPES: Readonly<Record<ControlSchemeId, ControlSchemeRecipe>> = {
  'universal-hybrid': makeControlSchemeRecipe('universal-hybrid', 'Universal KB + Mouse + Gamepad + Touch', 'Seamless automatic switching across all four input devices'),
  'one-hand-tap': makeControlSchemeRecipe('one-hand-tap', 'One-Hand Tap / Single Action', 'Comfortable portrait thumb-play or spacebar/click one-button timing'),
  'pointer-drag-drop': makeControlSchemeRecipe('pointer-drag-drop', 'Pointer Drag & Drop', 'Direct tactile dragging, aiming slingshots, or placing tiles/cards'),
  'twin-stick-aim': makeControlSchemeRecipe('twin-stick-aim', 'Twin-Stick Move & Aim', 'Independent movement and 360-degree aiming via WASD+mouse or dual sticks'),
  'keyboard-precision': makeControlSchemeRecipe('keyboard-precision', 'Keyboard / D-Pad Precision', 'Crisp buffered digital inputs with coyote time and zero analog drift'),
  'mouse-only-tactical': makeControlSchemeRecipe('mouse-only-tactical', 'Mouse / Tap Tactical Only', 'Entire game playable cleanly with left/right click or single-finger tap'),
  'typing-keyboard': makeControlSchemeRecipe('typing-keyboard', 'Physical Keyboard Typing', 'Word-entry combat or parser commands built for landscape keyboards'),
  'touch-gesture-swipe': makeControlSchemeRecipe('touch-gesture-swipe', 'Touch Gesture & Flick Swipe', 'Directional swipe/flick impulses with mouse-drag desktop parity'),
  'gamepad-first': makeControlSchemeRecipe('gamepad-first', 'Gamepad-First Analog', 'Tuned for analog sticks, triggers, and face buttons with full KB fallback'),
  'accessibility-one-switch': makeControlSchemeRecipe('accessibility-one-switch', 'One-Switch Accessible Scan', 'Full game operable via a single switch, tap, or timed scan confirmation'),
  'radial-wheel-menu': makeControlSchemeRecipe('radial-wheel-menu', 'Radial Wheel Selector', 'Quick-flick radial menu for spells, tools, or commands on stick or pointer'),
  'voice-or-macro-hotkeys': makeControlSchemeRecipe('voice-or-macro-hotkeys', 'Macro & Command Hotkeys', 'Numbered quick-bar macros and single-key command chords for rapid sims'),
  custom: makeControlSchemeRecipe('custom', 'Custom Control Scheme', 'Bespoke ergonomics documented in DESIGN.md'),
};

function makeColorPaletteMoodRecipe(id: ColorPaletteMoodId, label: string, harmonyNote: string): ColorPaletteMoodRecipe {
  return { id, label, ...RUNTIME_COLOR_PALETTE_MOODS[id], harmonyNote };
}

export const COLOR_PALETTE_MOOD_RECIPES: Readonly<Record<ColorPaletteMoodId, ColorPaletteMoodRecipe>> = {
  'style-native': makeColorPaletteMoodRecipe('style-native', 'Art-Style Native Palette', 'Preserves the exact palette defined by the chosen ArtStyle recipe'),
  'high-contrast-accessible': makeColorPaletteMoodRecipe('high-contrast-accessible', 'WCAG High-Contrast Accessible', 'Maximized luminance separation and crisp figure-ground contrast ratios'),
  'colorblind-okabe-ito': makeColorPaletteMoodRecipe('colorblind-okabe-ito', 'Okabe-Ito Colorblind-Safe', 'Scientifically validated 7-hue Okabe-Ito palette legible across CVD types'),
  'warm-sunset-analogous': makeColorPaletteMoodRecipe('warm-sunset-analogous', 'Warm Sunset Analogous', 'Cohesive amber, coral, and plum harmony for golden emotional warmth'),
  'cool-nordic-triad': makeColorPaletteMoodRecipe('cool-nordic-triad', 'Cool Nordic Triad', 'Crisp slate, frost cyan, and muted ochre with calm Nordic readability'),
  'acid-cyber-complementary': makeColorPaletteMoodRecipe('acid-cyber-complementary', 'Acid Cyber Complementary', 'Electric cyan/magenta/chartreuse split accents over obsidian darks'),
  'sepia-archival': makeColorPaletteMoodRecipe('sepia-archival', 'Sepia Archival Print', 'Sun-aged vellum, espresso ink, and vermilion stamp focal highlights'),
  'pastel-macaron': makeColorPaletteMoodRecipe('pastel-macaron', 'Pastel Macaron Confections', 'Soft airy sherbet hues with readable desaturated ink outlines'),
  'monochrome-accent': makeColorPaletteMoodRecipe('monochrome-accent', 'Monochrome + Single Accent', 'High-contrast grayscale stage punctuated by one unmistakable focal hue'),
  'jewel-rich': makeColorPaletteMoodRecipe('jewel-rich', 'Rich Jewel Tones', 'Deep sapphire, emerald, ruby, and gilded gold over velvet darks'),
  'earth-terracotta': makeColorPaletteMoodRecipe('earth-terracotta', 'Earth & Terracotta Clay', 'Grounded sienna, sage, sandstone, and charcoal natural pigments'),
  'colorblind-deuteranopia-safe': makeColorPaletteMoodRecipe('colorblind-deuteranopia-safe', 'Deuteranopia-Safe Blue/Amber', 'Blue-amber-magenta contrast axis tuned specifically for red-green CVD clarity'),
  'cyber-amber-terminal': makeColorPaletteMoodRecipe('cyber-amber-terminal', 'Amber Phosphor Terminal', 'Warm P3 amber monochrome hierarchy over deep charcoal terminal glass'),
  'botanical-sage-cream': makeColorPaletteMoodRecipe('botanical-sage-cream', 'Botanical Sage & Cream', 'Calm herbal sage, warm linen cream, and muted terracotta figure contrast'),
  custom: makeColorPaletteMoodRecipe('custom', 'Custom Palette Mood', 'Bespoke palette override defined in game art direction'),
};

function makeFailStateRecipe(id: FailStateStyleId, label: string, recoveryNote: string): FailStateStyleRecipe {
  return { id, label, ...RUNTIME_FAIL_STATE_STYLES[id], recoveryNote };
}

export const FAIL_STATE_STYLE_RECIPES: Readonly<Record<FailStateStyleId, FailStateStyleRecipe>> = {
  'permadeath-run': makeFailStateRecipe('permadeath-run', 'Permadeath Run Reset', 'Defeat ends the run cleanly while keeping meta unlocks and fresh seed'),
  'checkpoint-retry': makeFailStateRecipe('checkpoint-retry', 'Instant Checkpoint Retry', 'Zero-friction respawn at the last room or split checkpoint'),
  'lives-arcade': makeFailStateRecipe('lives-arcade', 'Arcade Lives Counter', 'Classic 3-life stock with invulnerability blink and bonus extra lives'),
  'hp-respawn-penalty': makeFailStateRecipe('hp-respawn-penalty', 'HP Respawn with Penalty', 'Respawn at sanctuary/base at the cost of score streak or recoverable drop'),
  'no-fail-cozy': makeFailStateRecipe('no-fail-cozy', 'No-Fail Cozy Flow', 'Impossible to softlock or game-over; rewards optimization and discovery'),
  'undo-turn-rewind': makeFailStateRecipe('undo-turn-rewind', 'Unlimited Undo & Turn Rewind', 'Full move history stack lets players step back or reset boards instantly'),
  'extraction-lose-loot': makeFailStateRecipe('extraction-lose-loot', 'Extraction Lose Unbanked Loot', 'Dying forfeits unextracted bag loot while preserving banked stash'),
  'time-over-score': makeFailStateRecipe('time-over-score', 'Time-Over Score Tally', 'Fixed session clock concludes with medal rank and instant replay'),
  'ironman-hardcore': makeFailStateRecipe('ironman-hardcore', 'Ironman Hardcore Wipe', 'Single unforgiving save slot wiped on defeat for ultimate stakes'),
  'bankruptcy-debt-bailout': makeFailStateRecipe('bankruptcy-debt-bailout', 'Bankruptcy & Debt Bailout', 'Running out of funds triggers bailout loan penalties or company insolvency'),
  'narrative-branch-consequence': makeFailStateRecipe('narrative-branch-consequence', 'Narrative Consequence Branch', 'Mistakes shift story alliances and open alternate chapters instead of hard death'),
  custom: makeFailStateRecipe('custom', 'Custom Fail State', 'Bespoke defeat and retry rules documented in DESIGN.md'),
};

function makeCombatRecipe(id: CombatStyleId, label: string, resolutionCue: string): CombatStyleRecipe {
  return { id, label, ...RUNTIME_COMBAT_STYLES[id], resolutionCue };
}

export const COMBAT_STYLE_RECIPES: Readonly<Record<CombatStyleId, CombatStyleRecipe>> = {
  'non-violent-puzzle': makeCombatRecipe('non-violent-puzzle', 'Non-Violent / Pure Puzzle', 'Zero combat damage; mastery comes from logic, timing, crafting, or scores'),
  'melee-combo-parry': makeCombatRecipe('melee-combo-parry', 'Melee Combo & Parry', 'Close-range strike chains, telegraphed wind-ups, and crisp parry windows'),
  'projectile-ranged': makeCombatRecipe('projectile-ranged', 'Projectile & Ranged Fire', 'Aimed projectiles, reload cadence, and readable enemy firing lines'),
  'turn-tactical-grid': makeCombatRecipe('turn-tactical-grid', 'Turn-Based Tactical Grid', 'Positioning, cover bonuses, flanking arcs, and visible intent previews'),
  'card-synergy-combo': makeCombatRecipe('card-synergy-combo', 'Card & Relic Synergy', 'Hand-cycling, mana curves, status stacks, and combo chain payoffs'),
  'stealth-takedown': makeCombatRecipe('stealth-takedown', 'Stealth & Ambush Takedown', 'Line-of-sight evasion, noise decoys, and decisive ambush strikes'),
  'physics-collision-knockback': makeCombatRecipe('physics-collision-knockback', 'Physics Impulse & Knockback', 'Momentum slams, ring-outs, bounce hazards, and kinetic chain reactions'),
  'tower-automated': makeCombatRecipe('tower-automated', 'Automated Turret & Squad Fire', 'Strategic placement and upgrade routing while units execute targeting'),
  'economy-trade-outbid': makeCombatRecipe('economy-trade-outbid', 'Economic Competition & Outbid', 'Market arbitrage, haggling, contract bidding, and route monopolization'),
  'dodge-graze-survival': makeCombatRecipe('dodge-graze-survival', 'Dodge & Graze Survival', 'Precision pattern weaving where near-miss grazing fuels meter and score'),
  custom: makeCombatRecipe('custom', 'Custom Conflict Resolution', 'Bespoke combat or competition rules documented in DESIGN.md'),
};

function makeAiRecipe(id: AiBehaviorId, label: string, behaviorNote: string): AiBehaviorRecipe {
  return { id, label, ...RUNTIME_AI_BEHAVIORS[id], behaviorNote };
}

export const AI_BEHAVIOR_RECIPES: Readonly<Record<AiBehaviorId, AiBehaviorRecipe>> = {
  'pattern-choreographed': makeAiRecipe('pattern-choreographed', 'Choreographed Attack Patterns', 'Readable rhythmic attack loops and geometric bullet/movement lanes'),
  'swarm-flocking': makeAiRecipe('swarm-flocking', 'Swarm Flocking & Separation', 'Cohesive boids separation, pursuit steering, and encirclement pressure'),
  'tactical-flanking': makeAiRecipe('tactical-flanking', 'Tactical Flanking & Cover', 'Grid/navmesh flanking routes, range spacing, and role coordination'),
  'stealth-patrol-alert': makeAiRecipe('stealth-patrol-alert', 'Stealth Patrol & Alert FSM', 'Waypoint patrols, vision cones, suspicious search states, and alarm calls'),
  'adaptive-director': makeAiRecipe('adaptive-director', 'Adaptive Wave Director', 'Paces spawn intensity crests and recovery valleys using player telemetry'),
  'utility-colony-needs': makeAiRecipe('utility-colony-needs', 'Utility Colony & Needs AI', 'Autonomous colonists or creatures prioritizing tasks, hunger, and morale'),
  'card-heuristic-bot': makeAiRecipe('card-heuristic-bot', 'Heuristic Card / Board AI', 'Deterministic lookahead scoring over legal card, tile, or tactical moves'),
  'racing-spline-rival': makeAiRecipe('racing-spline-rival', 'Spline Racing & Traffic Rivals', 'Apex-seeking spline drivers with overtaking lanes and clean collision avoidance'),
  'boss-phase-scripted': makeAiRecipe('boss-phase-scripted', 'Multi-Phase Scripted Boss', 'Telegraphed phase transitions with escalating signature arenas and tells'),
  'passive-ambient-wildlife': makeAiRecipe('passive-ambient-wildlife', 'Ambient Wildlife & NPCs', 'Gentle wandering critters, shoppers, or passengers bringing worlds alive'),
  custom: makeAiRecipe('custom', 'Custom AI Behavior', 'Bespoke agent decision logic defined in src/sim/'),
};

function makeVfxRecipe(id: VfxDensityId, label: string, densityNote: string): VfxDensityRecipe {
  return { id, label, ...RUNTIME_VFX_DENSITIES[id], densityNote };
}

export const VFX_DENSITY_RECIPES: Readonly<Record<VfxDensityId, VfxDensityRecipe>> = {
  'minimal-clean': makeVfxRecipe('minimal-clean', 'Minimal Clean Readability', 'Subtle micro-confirmations keeping board and puzzle clarity pristine'),
  'crisp-tactile': makeVfxRecipe('crisp-tactile', 'Crisp Tactile Craft', 'Balanced dust puffs, clean hit sparks, and grounded shadow ripples'),
  'juicy-arcade': makeVfxRecipe('juicy-arcade', 'Juicy Arcade Spectacle', 'Punchy multi-stage bursts, shockwave rings, and kinetic trails'),
  'cinematic-atmospheric': makeVfxRecipe('cinematic-atmospheric', 'Cinematic Atmospheric', 'Drifting embers, mist motes, rain streaks, and rich directional glow'),
  'retro-pixel-burst': makeVfxRecipe('retro-pixel-burst', 'Retro Pixel Bursts', 'Integer-snapped pixel debris, dither puffs, and stepped flash frames'),
  'ink-calligraphic': makeVfxRecipe('ink-calligraphic', 'Ink & Calligraphic Brush', 'Tapered brush slash ribbons, ink splatters, and parchment wisps'),
  'reduced-accessibility': makeVfxRecipe('reduced-accessibility', 'Reduced Motion & Flash-Safe', 'Minimized screen flash and low-motion particles for sensory comfort'),
  custom: makeVfxRecipe('custom', 'Custom VFX Density', 'Bespoke particle and screen-effect budget tuned in renderer'),
};

function makeSessionRecipe(id: SessionLengthId, label: string): SessionLengthRecipe {
  return { id, label, ...RUNTIME_SESSION_LENGTHS[id] };
}

export const SESSION_LENGTH_RECIPES: Readonly<Record<SessionLengthId, SessionLengthRecipe>> = {
  'micro-2min': makeSessionRecipe('micro-2min', 'Micro Burst (~2 min)'),
  'coffee-break-5min': makeSessionRecipe('coffee-break-5min', 'Coffee-Break Slice (~5 min)'),
  'arcade-10min': makeSessionRecipe('arcade-10min', 'Arcade Gauntlet (~10 min)'),
  'roguelike-25min': makeSessionRecipe('roguelike-25min', 'Full Roguelike Run (~25 min)'),
  'campaign-episodic': makeSessionRecipe('campaign-episodic', 'Episodic Campaign (~30+ min)'),
  'endless-chill': makeSessionRecipe('endless-chill', 'Endless Chill Sandbox'),
  'daily-one-shot': makeSessionRecipe('daily-one-shot', 'Daily One-Shot Challenge'),
  custom: makeSessionRecipe('custom', 'Custom Session Arc'),
};

function makeEconomyRecipe(id: EconomyModelId, label: string): EconomyModelRecipe {
  return { id, label, ...RUNTIME_ECONOMY_MODELS[id] };
}
export const ECONOMY_MODEL_RECIPES: Readonly<Record<EconomyModelId, EconomyModelRecipe>> = {
  'none-pure-skill': makeEconomyRecipe('none-pure-skill', 'Pure Skill (No Economy)'),
  'score-multiplier-chain': makeEconomyRecipe('score-multiplier-chain', 'Score & Multiplier Chain'),
  'single-gold-shop': makeEconomyRecipe('single-gold-shop', 'Single Gold Upgrade Shop'),
  'multi-resource-gather': makeEconomyRecipe('multi-resource-gather', 'Multi-Resource Gather & Craft'),
  'energy-action-points': makeEconomyRecipe('energy-action-points', 'Energy & Action Points'),
  'ammo-scarcity-survival': makeEconomyRecipe('ammo-scarcity-survival', 'Ammo & Supply Scarcity'),
  'deck-mana-curve': makeEconomyRecipe('deck-mana-curve', 'Deck Mana Curve'),
  'market-supply-demand': makeEconomyRecipe('market-supply-demand', 'Dynamic Supply-Demand Market'),
  'gacha-loot-drops': makeEconomyRecipe('gacha-loot-drops', 'Rarity Loot & Relic Drops'),
  custom: makeEconomyRecipe('custom', 'Custom Economy Model'),
};

function makeNarrativeRecipe(id: NarrativeDeliveryId, label: string): NarrativeDeliveryRecipe {
  return { id, label, ...RUNTIME_NARRATIVE_DELIVERIES[id] };
}
export const NARRATIVE_DELIVERY_RECIPES: Readonly<Record<NarrativeDeliveryId, NarrativeDeliveryRecipe>> = {
  'none-pure-arcade': makeNarrativeRecipe('none-pure-arcade', 'Pure Arcade (No Narrative)'),
  'environmental-props': makeNarrativeRecipe('environmental-props', 'Environmental Storytelling'),
  'bark-floating-bubbles': makeNarrativeRecipe('bark-floating-bubbles', 'Floating Barks & Speech Bubbles'),
  'visual-novel-portraits': makeNarrativeRecipe('visual-novel-portraits', 'Visual Novel Portraits'),
  'codex-lore-entries': makeNarrativeRecipe('codex-lore-entries', 'Discoverable Codex & Lore'),
  'radio-codec-comms': makeNarrativeRecipe('radio-codec-comms', 'Radio & Cockpit Codec Comms'),
  'branching-choice-tree': makeNarrativeRecipe('branching-choice-tree', 'Branching Choice Tree'),
  'procedural-chronicle-log': makeNarrativeRecipe('procedural-chronicle-log', 'Procedural Chronicle Log'),
  custom: makeNarrativeRecipe('custom', 'Custom Narrative Delivery'),
};

function makePhysicsFeelRecipe(id: PhysicsFeelId, label: string, feelNote: string): PhysicsFeelRecipe {
  return { id, label, ...RUNTIME_PHYSICS_FEELS[id], feelNote };
}
export const PHYSICS_FEEL_RECIPES: Readonly<Record<PhysicsFeelId, PhysicsFeelRecipe>> = {
  'snappy-instant': makePhysicsFeelRecipe('snappy-instant', 'Snappy Instant Response', 'Zero-slop arcade acceleration and tight instant stops'),
  'weighty-momentum': makePhysicsFeelRecipe('weighty-momentum', 'Weighty Momentum', 'Deliberate inertia, grounded landings, and physical follow-through'),
  'floaty-low-gravity': makePhysicsFeelRecipe('floaty-low-gravity', 'Floaty Low-Gravity', 'Extended hang-time, graceful drift arcs, and generous air steering'),
  'drifty-ice-arc': makePhysicsFeelRecipe('drifty-ice-arc', 'Drifty Ice & Slide Arc', 'Low surface friction rewarding wide drift lines and momentum banking'),
  'tank-heavy-turn': makePhysicsFeelRecipe('tank-heavy-turn', 'Heavy Tank & Hull Turn', 'Committed turn rates and armored chassis weight with sturdy braking'),
  'elastic-bouncy': makePhysicsFeelRecipe('elastic-bouncy', 'Elastic Bouncy Impulse', 'Lively restitution rebounds, springy hops, and playful ricochets'),
  'grid-step-crisp': makePhysicsFeelRecipe('grid-step-crisp', 'Crisp Discrete Grid Step', 'Exact tile-locked transitions with zero drift or fractional slip'),
  'tactile-board-snap': makePhysicsFeelRecipe('tactile-board-snap', 'Tactile Board & Piece Snap', 'Magnetic tile/card drop-snapping with crisp tabletop settle feedback'),
  custom: makePhysicsFeelRecipe('custom', 'Custom Physics Feel', 'Bespoke movement tuning defined in src/sim/'),
};

function makeCameraJuiceRecipe(id: CameraJuiceId, label: string, framingNote: string): CameraJuiceRecipe {
  return { id, label, ...RUNTIME_CAMERA_JUICES[id], framingNote };
}
export const CAMERA_JUICE_RECIPES: Readonly<Record<CameraJuiceId, CameraJuiceRecipe>> = {
  'locked-static': makeCameraJuiceRecipe('locked-static', 'Locked Static Stage', 'Rock-steady framing ideal for boards, puzzles, and precision tables'),
  'gentle-follow': makeCameraJuiceRecipe('gentle-follow', 'Gentle Damped Follow', 'Smooth spring tracking with restrained micro-shake and calm composition'),
  'dynamic-lookahead': makeCameraJuiceRecipe('dynamic-lookahead', 'Dynamic Velocity Lookahead', 'Leads hero velocity and aim vectors to reveal oncoming hazards early'),
  'cinematic-dolly-zoom': makeCameraJuiceRecipe('cinematic-dolly-zoom', 'Cinematic Dolly & Zoom', 'Expressive focal zooms on boss reveals, photo snaps, and finish beats'),
  'punched-impact-shake': makeCameraJuiceRecipe('punched-impact-shake', 'Punched Impact & Shake', 'High-impact trauma shake and hitstop zoom punches for visceral action'),
  'tactical-pan-zoom': makeCameraJuiceRecipe('tactical-pan-zoom', 'Tactical Pan & Zoom', 'Player-steered map panning and crisp zoom levels for battlefield clarity'),
  'motion-safe-reduced': makeCameraJuiceRecipe('motion-safe-reduced', 'Motion-Safe Reduced Shake', 'Zero screen shake and calm motion defaults for vestibular accessibility'),
  custom: makeCameraJuiceRecipe('custom', 'Custom Camera Juice', 'Bespoke camera feel tuned in renderer'),
};

export function getPacingRecipe(pacing?: PacingId | string | null): PacingRecipe {
  return isPacingId(pacing) ? PACING_RECIPES[pacing] : PACING_RECIPES.custom;
}
export function getControlSchemeRecipe(scheme?: ControlSchemeId | string | null): ControlSchemeRecipe {
  return isControlSchemeId(scheme) ? CONTROL_SCHEME_RECIPES[scheme] : CONTROL_SCHEME_RECIPES.custom;
}
export function getColorPaletteMoodRecipe(mood?: ColorPaletteMoodId | string | null): ColorPaletteMoodRecipe {
  return isColorPaletteMoodId(mood) ? COLOR_PALETTE_MOOD_RECIPES[mood] : COLOR_PALETTE_MOOD_RECIPES['style-native'];
}
export function getFailStateStyleRecipe(style?: FailStateStyleId | string | null): FailStateStyleRecipe {
  return isFailStateStyleId(style) ? FAIL_STATE_STYLE_RECIPES[style] : FAIL_STATE_STYLE_RECIPES.custom;
}
export function getCombatStyleRecipe(style?: CombatStyleId | string | null): CombatStyleRecipe {
  return isCombatStyleId(style) ? COMBAT_STYLE_RECIPES[style] : COMBAT_STYLE_RECIPES.custom;
}
export function getAiBehaviorRecipe(ai?: AiBehaviorId | string | null): AiBehaviorRecipe {
  return isAiBehaviorId(ai) ? AI_BEHAVIOR_RECIPES[ai] : AI_BEHAVIOR_RECIPES.custom;
}
export function getVfxDensityRecipe(vfx?: VfxDensityId | string | null): VfxDensityRecipe {
  return isVfxDensityId(vfx) ? VFX_DENSITY_RECIPES[vfx] : VFX_DENSITY_RECIPES.custom;
}
export function getSessionLengthRecipe(session?: SessionLengthId | string | null): SessionLengthRecipe {
  return isSessionLengthId(session) ? SESSION_LENGTH_RECIPES[session] : SESSION_LENGTH_RECIPES.custom;
}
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

export function inferPacingForGenreAndLoop(genre: GenreId, loop: LoopStyleId): PacingId {
  if (genre === 'rhythm-music' || genre === 'rhythm-runner') return 'rhythm-locked';
  if (genre === 'party-minigame') return 'micro-burst-5sec';
  if (genre === 'shmup-bullet-hell') return 'frantic-bullethell';
  if (genre === 'horror-stealth' || genre === 'heist-caper-tactics' || genre === 'survival-crafting' || genre === 'submarine-sonar-sim' || genre === 'hacking-netrunner-sim' || loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'sonar-hunt-evade') return 'slow-burn-tension';
  if (genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim' || genre === 'sandbox-creative' || genre === 'tycoon-idle' || genre === 'visual-novel-narrative' || genre === 'hidden-object-seek' || genre === 'music-sandbox-sequencer' || genre === 'alchemy-potion-craft' || genre === 'monster-ranch-breeder' || genre === 'photography-safari' || genre === 'pet-tamagotchi-care' || genre === 'mech-garage-customizer' || genre === 'balloon-physics-float') return 'zen-meditative';
  if (genre === 'puzzle-match-logic' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'word-trivia' || genre === 'board-tabletop' || genre === 'card-deckbuilder' || genre === 'turn-based-jrpg' || genre === 'escape-room-adventure' || genre === 'mystery-detective' || genre === 'courtroom-debate-mystery' || genre === 'physics-bridge-builder' || genre === 'time-loop-puzzle' || genre === 'merge-evolution-puzzle' || genre === 'pipe-circuit-routing' || genre === 'language-cipher-decode' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle') return 'contemplative-turn';
  if (genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'tower-defense' || genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'auto-battler' || genre === 'dungeon-crawler-fp' || genre === 'artillery-trajectory' || genre === 'golf-precision' || genre === 'naval-maritime-combat' || genre === 'deck-tactics-grid' || genre === 'sports-management-gm' || genre === 'train-railroad-tycoon' || genre === 'space-trading-freelancer' || genre === 'archeology-excavation' || genre === 'gladiator-arena-mgmt') return 'tactical-deliberate';
  if (genre === 'air-traffic-control' || genre === 'tower-climb-roguelike' || genre === 'crowd-swarm-commander') return 'escalating-crescendo';
  if (genre === 'action-survivor' || genre === 'endless-runner' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'brawler-beatemup' || genre === 'fighting-duel' || genre === 'racing-driving' || genre === 'rail-shooter' || genre === 'skate-trick-arcade' || genre === 'sports-arcade' || genre === 'typing-combat' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'parkour-firstperson' || genre === 'gravity-flip-platformer' || loop === 'endless-score-chase' || loop === 'boss-rush' || loop === 'time-attack-trial' || loop === 'delivery-shift-rush') return 'brisk-arcade';
  if (genre === 'custom') return 'custom';
  return 'steady-adventure';
}

export function inferControlSchemeForPlay(play: PlayStyleId, _orientation?: ViewportOrientation): ControlSchemeId {
  if (play === 'typing-text') return 'typing-keyboard';
  if (play === 'one-button-timing' || play === 'gravity-invert-switch') return 'one-hand-tap';
  if (play === 'drag-and-drop' || play === 'physics-slingshot' || play === 'draw-sketch-path' || play === 'alchemy-mixing-drag' || play === 'deck-grid-placement' || play === 'merge-drag-stack' || play === 'airspace-vector-draw') return 'pointer-drag-drop';
  if (play === 'swipe-flick-gesture') return 'touch-gesture-swipe';
  if (play === 'twin-stick-aim') return 'twin-stick-aim';
  if (play === 'sonar-instrument-panel') return 'radial-wheel-menu';
  if (play === 'pointer-tactile' || play === 'turn-based' || play === 'realtime-with-pause' || play === 'command-queue-program' || play === 'idle-incremental' || play === 'narrative-choice' || play === 'dialogue-cross-examine' || play === 'tile-rotate-connect' || play === 'camera-viewfinder-snap' || play === 'swarm-rally-beacon') return 'mouse-only-tactical';
  if (play === 'precision-platformer' || play === 'fighting-command' || play === 'rhythm-timing' || play === 'rhythm-lane-tap' || play === 'grid-step-turn') return 'keyboard-precision';
  if (play === 'vehicle-steering' || play === 'grapple-momentum') return 'gamepad-first';
  if (play === 'custom') return 'custom';
  return 'universal-hybrid';
}

export function inferColorPaletteMoodForArtAndSetting(_art: ArtStyleId, _setting: SettingId): ColorPaletteMoodId {
  return 'style-native';
}

export function inferFailStateForGenreLoopAndDifficulty(
  genre: GenreId,
  loop: LoopStyleId,
  difficulty: DifficultyCurveId,
): FailStateStyleId {
  if (difficulty === 'sandbox-peaceful' || difficulty === 'cozy-self-paced-goals' || genre === 'sandbox-creative' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy' || genre === 'tycoon-idle' || genre === 'visual-novel-narrative' || genre === 'music-sandbox-sequencer' || genre === 'alchemy-potion-craft' || genre === 'monster-ranch-breeder' || genre === 'photography-safari' || genre === 'pet-tamagotchi-care' || genre === 'mech-garage-customizer') return 'no-fail-cozy';
  if (genre === 'train-railroad-tycoon' || genre === 'space-trading-freelancer' || genre === 'sports-management-gm' || genre === 'gladiator-arena-mgmt' || loop === 'trade-route-arbitrage' || loop === 'arena-gladiator-season') return 'bankruptcy-debt-bailout';
  if (genre === 'courtroom-debate-mystery' || loop === 'courtroom-trial-arc') return 'narrative-branch-consequence';
  if (loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'dig-upgrade-descend' || genre === 'mining-drill-dig') return 'extraction-lose-loot';
  if (loop === 'roguelike-run' || loop === 'procedural-expedition-map') return 'permadeath-run';
  if (genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'puzzle-match-logic' || genre === 'escape-room-adventure' || genre === 'mystery-detective' || genre === 'hidden-object-seek' || genre === 'physics-bridge-builder' || genre === 'pipe-circuit-routing' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle' || genre === 'language-cipher-decode' || genre === 'time-loop-puzzle' || difficulty === 'fair-puzzle-par' || difficulty === 'puzzle-hint-graduated' || difficulty === 'iron-puzzle-no-hints' || difficulty === 'knowledge-gated-metroidbrainia') return 'undo-turn-rewind';
  if (loop === 'time-attack-trial' || loop === 'delivery-shift-rush' || genre === 'cooking-time-mgmt' || genre === 'skate-trick-arcade' || genre === 'party-minigame' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'time-over-score';
  if (loop === 'endless-score-chase' || loop === 'merge-tier-ascension' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'shmup-bullet-hell' || genre === 'endless-runner' || genre === 'rhythm-runner' || genre === 'air-traffic-control' || genre === 'merge-evolution-puzzle') return 'lives-arcade';
  if (genre === 'action-rpg-soulslike' || genre === 'survival-crafting' || genre === 'colony-management') return 'hp-respawn-penalty';
  if (genre === 'custom') return 'custom';
  return 'checkpoint-retry';
}

export function inferCombatStyleForGenreAndPlay(genre: GenreId, play: PlayStyleId): CombatStyleId {
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'sokoban-push-puzzle' || genre === 'falling-block-arcade' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'golf-precision' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy' || genre === 'cooking-time-mgmt' || genre === 'sandbox-creative' || genre === 'visual-novel-narrative' || genre === 'mystery-detective' || genre === 'escape-room-adventure' || genre === 'hidden-object-seek' || genre === 'rhythm-music' || genre === 'rhythm-runner' || genre === 'physics-contraption' || genre === 'physics-bridge-builder' || genre === 'music-sandbox-sequencer' || genre === 'archeology-excavation' || genre === 'courtroom-debate-mystery' || genre === 'alchemy-potion-craft' || genre === 'parkour-firstperson' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'skate-trick-arcade' || genre === 'mining-drill-dig' || genre === 'gravity-flip-platformer' || genre === 'time-loop-puzzle' || genre === 'merge-evolution-puzzle' || genre === 'pipe-circuit-routing' || genre === 'air-traffic-control' || genre === 'photography-safari' || genre === 'language-cipher-decode' || genre === 'pet-tamagotchi-care' || genre === 'mech-garage-customizer' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle' || genre === 'balloon-physics-float') return 'non-violent-puzzle';
  if (genre === 'shopkeeper-merchant' || genre === 'tycoon-idle' || genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'train-railroad-tycoon' || genre === 'space-trading-freelancer' || genre === 'sports-management-gm' || genre === 'colony-management' || genre === 'monster-ranch-breeder') return 'economy-trade-outbid';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike' || genre === 'deck-tactics-grid' || play === 'deck-grid-placement') return 'card-synergy-combo';
  if (genre === 'tactical-srpg' || genre === 'board-tabletop' || genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'creature-collector' || genre === 'rts-4x') return 'turn-tactical-grid';
  if (genre === 'tower-defense' || genre === 'auto-battler' || genre === 'crowd-swarm-commander') return 'tower-automated';
  if (genre === 'horror-stealth' || genre === 'heist-caper-tactics' || genre === 'hacking-netrunner-sim' || genre === 'submarine-sonar-sim' || play === 'stealth-line-of-sight') return 'stealth-takedown';
  if (genre === 'brawler-beatemup' || genre === 'fighting-duel' || genre === 'action-rpg-soulslike' || genre === 'gladiator-arena-mgmt' || play === 'fighting-command') return 'melee-combo-parry';
  if (genre === 'shmup-bullet-hell' || genre === 'endless-runner') return 'dodge-graze-survival';
  if (genre === 'arcade-pinball-breaker' || genre === 'sports-arcade' || genre === 'racing-driving' || genre === 'party-minigame') return 'physics-collision-knockback';
  if (genre === 'action-survivor' || genre === 'fps-tps-shooter' || genre === 'flight-space-sim' || genre === 'rail-shooter' || genre === 'mech-vehicular-combat' || genre === 'artillery-trajectory' || genre === 'typing-combat' || genre === 'naval-maritime-combat' || genre === 'topdown-rpg-roguelike' || genre === 'tower-climb-roguelike') return 'projectile-ranged';
  if (genre === 'custom') return 'custom';
  return 'melee-combo-parry';
}

export function inferAiBehaviorForGenreAndLoop(genre: GenreId, loop: LoopStyleId): AiBehaviorId {
  if (loop === 'boss-rush' || genre === 'action-rpg-soulslike') return 'boss-phase-scripted';
  if (genre === 'action-survivor' || genre === 'tower-defense' || genre === 'crowd-swarm-commander') return 'swarm-flocking';
  if (genre === 'horror-stealth' || genre === 'heist-caper-tactics' || genre === 'hacking-netrunner-sim' || genre === 'submarine-sonar-sim') return 'stealth-patrol-alert';
  if (genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'fps-tps-shooter' || genre === 'mech-vehicular-combat' || genre === 'naval-maritime-combat' || genre === 'gladiator-arena-mgmt') return 'tactical-flanking';
  if (genre === 'colony-management' || genre === 'city-base-builder' || genre === 'farming-life-sim' || genre === 'monster-ranch-breeder' || genre === 'shopkeeper-merchant' || genre === 'sports-management-gm' || genre === 'pet-tamagotchi-care') return 'utility-colony-needs';
  if (genre === 'card-deckbuilder' || genre === 'board-tabletop' || genre === 'deck-tactics-grid' || genre === 'auto-battler' || genre === 'casino-dice-roguelike' || genre === 'turn-based-jrpg') return 'card-heuristic-bot';
  if (genre === 'racing-driving' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'train-railroad-tycoon' || genre === 'air-traffic-control') return 'racing-spline-rival';
  if (genre === 'fishing-foraging-cozy' || genre === 'sandbox-creative' || genre === 'visual-novel-narrative' || genre === 'mystery-detective' || genre === 'courtroom-debate-mystery' || genre === 'alchemy-potion-craft' || genre === 'music-sandbox-sequencer' || genre === 'archeology-excavation' || genre === 'photography-safari' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || genre === 'mech-garage-customizer') return 'passive-ambient-wildlife';
  if (loop === 'wave-survival' || genre === 'survival-crafting' || genre === 'tower-climb-roguelike') return 'adaptive-director';
  if (genre === 'custom') return 'custom';
  return 'pattern-choreographed';
}

export function inferVfxDensityForArtAndTone(art: ArtStyleId, tone: ToneId): VfxDensityId {
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'retro-crt' || art === 'retro-gb-4shade' || art === 'retro-ega-16' || art === 'pico-micro-pixel' || art === 'isometric-pixel' || art === 'retro-cga-4color' || art === 'retro-amiga-copper') return 'retro-pixel-burst';
  if (art === 'sumi-e-wash' || art === 'ukiyo-woodblock' || art === 'ink-cel-manga' || art === 'linocut-woodcut' || art === 'alchemy-manuscript' || art === 'copperplate-etching' || art === 'woodcut-grimoire' || art === 'ceramic-kintsugi') return 'ink-calligraphic';
  if (art === 'minimalist-bauhaus' || art === 'isometric-bauhaus' || art === 'blueprint-schematic' || art === 'steampunk-blueprint' || art === 'frosted-glass' || art === 'porcelain-delft' || art === 'minimal-zen-sand' || art === 'marble-neoclassical' || tone === 'cerebral-clinical' || tone === 'serene-contemplative' || tone === 'investigative-cerebral') return 'minimal-clean';
  if (tone === 'arcade-kinetic' || tone === 'frantic-slapstick' || tone === 'campy-pulp' || tone === 'triumphant-sporting' || art === 'comic-halftone' || art === 'neon-cyber' || art === 'neon-synth-grid') return 'juicy-arcade';
  if (tone === 'tense-suspense' || tone === 'melancholic-poetic' || tone === 'mythic-solemn' || tone === 'hardboiled-cynical' || tone === 'occult-esoteric' || art === 'dark-gothic' || art === 'neon-noir-rain' || art === 'cel-comic-noir' || art === 'orbital-hdr' || art === 'vaporwave-mallsoft' || art === 'biolum-coral-reef') return 'cinematic-atmospheric';
  if (art === 'custom' && tone === 'custom') return 'custom';
  return 'crisp-tactile';
}

export function inferSessionLengthForLoopAndPacing(loop: LoopStyleId, pacing: PacingId): SessionLengthId {
  if (pacing === 'micro-burst-5sec') return 'micro-2min';
  if (loop === 'daily-challenge') return 'daily-one-shot';
  if (loop === 'roguelike-run' || loop === 'procedural-expedition-map' || loop === 'breeding-generation-cycle' || loop === 'dig-upgrade-descend' || loop === 'arena-gladiator-season') return 'roguelike-25min';
  if (loop === 'narrative-chapters' || loop === 'stage-campaign' || loop === 'courtroom-trial-arc' || loop === 'trade-route-arbitrage' || loop === 'time-loop-reset-knowledge') return 'campaign-episodic';
  if (loop === 'open-sandbox' || loop === 'calendar-life-cycle' || loop === 'idle-prestige' || loop === 'photo-album-expedition' || pacing === 'zen-meditative') return 'endless-chill';
  if (loop === 'time-attack-trial' || loop === 'delivery-shift-rush' || loop === 'match-versus' || loop === 'puzzle-pack' || loop === 'merge-tier-ascension') return 'coffee-break-5min';
  if (loop === 'custom') return 'custom';
  return 'arcade-10min';
}

export function inferEconomyForGenreAndLoop(genre: GenreId, loop: LoopStyleId): EconomyModelId {
  if (genre === 'card-deckbuilder' || genre === 'deck-tactics-grid' || genre === 'casino-dice-roguelike') return 'deck-mana-curve';
  if (genre === 'shopkeeper-merchant' || genre === 'space-trading-freelancer' || genre === 'train-railroad-tycoon' || loop === 'trade-route-arbitrage') return 'market-supply-demand';
  if (genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'survival-crafting' || genre === 'farming-life-sim' || genre === 'alchemy-potion-craft' || genre === 'mining-drill-dig' || loop === 'dig-upgrade-descend') return 'multi-resource-gather';
  if (genre === 'horror-stealth' || genre === 'submarine-sonar-sim' || genre === 'fps-tps-shooter' || loop === 'extraction-expedition') return 'ammo-scarcity-survival';
  if (genre === 'tactical-srpg' || genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'rts-4x' || genre === 'hacking-netrunner-sim') return 'energy-action-points';
  if (genre === 'creature-collector' || genre === 'monster-ranch-breeder' || genre === 'topdown-rpg-roguelike' || genre === 'tower-climb-roguelike') return 'gacha-loot-drops';
  if (genre === 'tower-defense' || genre === 'auto-battler' || genre === 'tycoon-idle' || genre === 'gladiator-arena-mgmt' || genre === 'mech-garage-customizer' || genre === 'sports-management-gm' || genre === 'pet-tamagotchi-care' || loop === 'arena-gladiator-season' || loop === 'contract-gig-board') return 'single-gold-shop';
  if (genre === 'action-survivor' || genre === 'shmup-bullet-hell' || genre === 'endless-runner' || genre === 'rhythm-music' || genre === 'rhythm-runner' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'skate-trick-arcade' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'air-traffic-control' || genre === 'merge-evolution-puzzle' || genre === 'photography-safari' || loop === 'endless-score-chase' || loop === 'time-attack-trial' || loop === 'delivery-shift-rush' || loop === 'merge-tier-ascension') return 'score-multiplier-chain';
  if (genre === 'custom') return 'custom';
  return 'none-pure-skill';
}

export function inferNarrativeForGenreAndTone(genre: GenreId, tone: ToneId, loop: LoopStyleId): NarrativeDeliveryId {
  if (genre === 'visual-novel-narrative' || genre === 'courtroom-debate-mystery' || loop === 'courtroom-trial-arc') return 'visual-novel-portraits';
  if (genre === 'mystery-detective' || loop === 'narrative-chapters') return 'branching-choice-tree';
  if (genre === 'flight-space-sim' || genre === 'rail-shooter' || genre === 'submarine-sonar-sim' || genre === 'air-traffic-control' || genre === 'hacking-netrunner-sim' || genre === 'mech-vehicular-combat' || genre === 'heist-caper-tactics') return 'radio-codec-comms';
  if (genre === 'colony-management' || genre === 'gladiator-arena-mgmt' || genre === 'sports-management-gm' || genre === 'rts-4x' || genre === 'monster-ranch-breeder' || loop === 'arena-gladiator-season') return 'procedural-chronicle-log';
  if (genre === 'archeology-excavation' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || genre === 'photography-safari' || genre === 'creature-collector' || genre === 'alchemy-potion-craft' || genre === 'escape-room-adventure' || loop === 'time-loop-reset-knowledge' || loop === 'photo-album-expedition') return 'codex-lore-entries';
  if (genre === 'shopkeeper-merchant' || genre === 'farming-life-sim' || genre === 'cooking-time-mgmt' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'pet-tamagotchi-care' || genre === 'brawler-beatemup' || genre === 'crowd-swarm-commander' || tone === 'whimsical-playful' || tone === 'eccentric-whimsy' || tone === 'satirical-absurd') return 'bark-floating-bubbles';
  if (genre === 'platformer-metroidvania' || genre === 'action-rpg-soulslike' || genre === 'horror-stealth' || genre === 'dungeon-crawler-fp' || genre === 'mining-drill-dig' || genre === 'parkour-firstperson' || tone === 'melancholic-poetic' || tone === 'serene-contemplative') return 'environmental-props';
  if (genre === 'custom') return 'custom';
  return 'none-pure-arcade';
}

export function inferPhysicsFeelForPhysicsPlayAndGenre(physics: PhysicsModelId, play: PlayStyleId, genre: GenreId): PhysicsFeelId {
  if (physics === 'ice-zero-friction-slide' || physics === 'vehicle-drift') return 'drifty-ice-arc';
  if (physics === 'buoyant-balloon-wind' || physics === 'orbital-gravity-wells' || physics === 'flight-6dof' || physics === 'fluid-buoyancy' || genre === 'balloon-physics-float') return 'floaty-low-gravity';
  if (physics === 'pinball-elastic' || physics === 'rigid-bounce' || physics === 'ballistic-trajectory') return 'elastic-bouncy';
  if (physics === 'buoyant-ship-sailing' || physics === 'submarine-buoyancy-sonar' || genre === 'mech-vehicular-combat' || genre === 'mining-drill-dig') return 'tank-heavy-turn';
  if (physics === 'card-rule-engine' || play === 'drag-and-drop' || play === 'merge-drag-stack' || play === 'tile-rotate-connect' || play === 'deck-grid-placement' || play === 'alchemy-mixing-drag') return 'tactile-board-snap';
  if (physics === 'grid-discrete' || physics === 'hex-tactical' || physics === 'turn-state-machine' || play === 'grid-step-turn' || play === 'turn-based') return 'grid-step-crisp';
  if (physics === 'momentum-parkour-wallrun' || physics === 'grapple-pendulum' || physics === 'structural-truss-stress' || genre === 'action-rpg-soulslike' || genre === 'skate-trick-arcade' || genre === 'delivery-courier-3d') return 'weighty-momentum';
  if (genre === 'custom' && physics === 'custom') return 'custom';
  return 'snappy-instant';
}

export function inferCameraJuiceForCameraToneAndVfx(camera: CameraStyleId, tone: ToneId, vfx: VfxDensityId): CameraJuiceId {
  if (vfx === 'reduced-accessibility') return 'motion-safe-reduced';
  if (camera === 'fixed-board' || camera === 'radar-scope-ortho' || camera === 'split-panel-comic' || camera === 'cockpit-dashboard') return 'locked-static';
  if (camera === 'isometric' || camera === 'diorama-zoom-pan' || camera === 'tabletop-tilted-3d' || camera === 'cutaway-cross-section') return 'tactical-pan-zoom';
  if (camera === 'viewfinder-lens-zoom' || camera === 'fixed-cinematic-angles' || camera === 'side-parallax-zoom' || camera === 'orbital-planet-surface') return 'cinematic-dolly-zoom';
  if (vfx === 'juicy-arcade' || tone === 'arcade-kinetic' || tone === 'frantic-slapstick' || tone === 'triumphant-sporting') return 'punched-impact-shake';
  if (camera === 'side-view' || camera === 'top-down' || camera === 'top-down-rotating' || camera === 'third-person-chase' || camera === 'over-the-shoulder-3d' || camera === 'subterranean-dig-follow' || camera === 'first-person' || camera === 'rail-spline') return 'dynamic-lookahead';
  if (camera === 'custom' && tone === 'custom') return 'custom';
  return 'gentle-follow';
}
