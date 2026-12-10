/**
 * Extended Orthogonal Game Matrix Axes (Axes 6-10):
 * - Axis 6: Setting / World Universe (`SETTING_IDS`, 16 universes)
 * - Axis 7: Progression / Session Loop (`LOOP_STYLE_IDS`, 11 loops)
 * - Axis 8: Audio & Soundscape Direction (`AUDIO_STYLE_IDS`, 11 soundscapes)
 * - Axis 9: Physics & Simulation Model (`PHYSICS_MODEL_IDS`, 12 models)
 * - Axis 10: Player Structure (`PLAYER_MODE_IDS`, 7 modes)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId, PlayStyleId } from './genre-catalog.ts';
import type { MusicMoodId, SfxPresetId } from './types.ts';

export const SETTING_IDS = [
  'sci-fi-space',
  'cyberpunk-metro',
  'high-fantasy',
  'dark-medieval',
  'modern-urban',
  'post-apocalyptic',
  'historical-ancient',
  'steampunk-clockwork',
  'cozy-pastoral',
  'underwater-abyss',
  'microscopic-bio',
  'mythic-eastern',
  'western-frontier',
  'horror-eldritch',
  'abstract-geometric',
  'custom',
] as const;

export type SettingId = (typeof SETTING_IDS)[number];

export const LOOP_STYLE_IDS = [
  'endless-score-chase',
  'wave-survival',
  'roguelike-run',
  'stage-campaign',
  'puzzle-pack',
  'match-versus',
  'open-sandbox',
  'narrative-chapters',
  'daily-challenge',
  'idle-prestige',
  'custom',
] as const;

export type LoopStyleId = (typeof LOOP_STYLE_IDS)[number];

export const AUDIO_STYLE_IDS = [
  'arcade-synth',
  'chiptune-8bit',
  'synthwave-retro',
  'lofi-cozy',
  'acoustic-tabletop',
  'dark-ambient',
  'orchestral-epic',
  'industrial-percussive',
  'minimal-foley',
  'silent-tactile',
  'custom',
] as const;

export type AudioStyleId = (typeof AUDIO_STYLE_IDS)[number];

export const PHYSICS_MODEL_IDS = [
  'arcade-kinematic',
  'platformer-gravity',
  'topdown-steering',
  'grid-discrete',
  'hex-tactical',
  'rigid-bounce',
  'vehicle-drift',
  'flight-6dof',
  'turn-state-machine',
  'card-rule-engine',
  'none',
  'custom',
] as const;

export type PhysicsModelId = (typeof PHYSICS_MODEL_IDS)[number];

export const PLAYER_MODE_IDS = [
  'solo-endless',
  'solo-campaign',
  'vs-ai-duel',
  'local-hotseat',
  'local-coop-split',
  'async-leaderboard',
  'custom',
] as const;

export type PlayerModeId = (typeof PLAYER_MODE_IDS)[number];

export const DIFFICULTY_CURVE_IDS = [
  'relaxed-cozy',
  'steady-ramp',
  'arcade-steep',
  'punishing-precision',
  'adaptive-dynamic',
  'sandbox-peaceful',
  'custom',
] as const;

export type DifficultyCurveId = (typeof DIFFICULTY_CURVE_IDS)[number];

export const WORLD_GEN_IDS = [
  'authored-levels',
  'procedural-rooms',
  'procedural-endless',
  'open-chunked',
  'arena-single',
  'board-seeded',
  'branching-nodes',
  'custom',
] as const;

export type WorldGenId = (typeof WORLD_GEN_IDS)[number];

export const HUD_STYLE_IDS = [
  'cockpit-mfd',
  'parchment-ribbon',
  'minimal-floating',
  'arcade-marquee',
  'tactical-bezel',
  'pixel-frame',
  'storybook-banner',
  'diegetic-world',
  'custom',
] as const;

export type HudStyleId = (typeof HUD_STYLE_IDS)[number];

export const TONE_IDS = [
  'heroic-epic',
  'cozy-wholesome',
  'tense-suspense',
  'whimsical-playful',
  'gritty-tactical',
  'melancholic-poetic',
  'arcade-kinetic',
  'custom',
] as const;

export type ToneId = (typeof TONE_IDS)[number];

export interface SettingRecipe {
  readonly id: SettingId;
  readonly label: string;
  readonly defaultArtStyle: ArtStyleId;
  readonly defaultAudioStyle: AudioStyleId;
  readonly propVocabulary: readonly string[];
  readonly lightingCue: string;
}

export interface LoopStyleRecipe {
  readonly id: LoopStyleId;
  readonly label: string;
  readonly needsSaveStore: boolean;
  readonly winCondition: string;
  readonly escalationCue: string;
}

export interface AudioStyleRecipe {
  readonly id: AudioStyleId;
  readonly label: string;
  readonly musicMood: MusicMoodId;
  readonly bpm: number;
  readonly sfxPalette: readonly SfxPresetId[];
  readonly scaleHz: readonly number[];
}

export interface PhysicsModelRecipe {
  readonly id: PhysicsModelId;
  readonly label: string;
  readonly primitives: readonly string[];
}

export interface PlayerModeRecipe {
  readonly id: PlayerModeId;
  readonly label: string;
  readonly supportsMultiplayer: boolean;
  readonly botRole: string;
}

export interface DifficultyCurveRecipe {
  readonly id: DifficultyCurveId;
  readonly label: string;
  readonly telegraphMinSec: number;
  readonly hurtboxScale: number;
  readonly allowUndo: boolean;
  readonly pacingNote: string;
}

export interface WorldGenRecipe {
  readonly id: WorldGenId;
  readonly label: string;
  readonly primitives: readonly string[];
  readonly structureNote: string;
}

export interface HudStyleRecipe {
  readonly id: HudStyleId;
  readonly label: string;
  readonly layoutCue: string;
  readonly borderTreatment: string;
}

export interface ToneRecipe {
  readonly id: ToneId;
  readonly label: string;
  readonly juiceScale: number;
  readonly copyVoice: string;
}

export const SETTING_RECIPES: Readonly<Record<SettingId, SettingRecipe>> = {
  'sci-fi-space': { id: 'sci-fi-space', label: 'Sci-Fi Deep Space', defaultArtStyle: 'orbital-hdr', defaultAudioStyle: 'synthwave-retro', propVocabulary: ['starfighter', 'asteroid', 'relay-beacon', 'plasma-core'], lightingCue: 'Rim-lit solar zenith against deep nebula' },
  'cyberpunk-metro': { id: 'cyberpunk-metro', label: 'Cyberpunk Metropolis', defaultArtStyle: 'neon-cyber', defaultAudioStyle: 'synthwave-retro', propVocabulary: ['holo-sign', 'drone', 'mag-rail', 'data-shard'], lightingCue: 'Rain-slick obsidian with selective cyan/magenta highlights' },
  'high-fantasy': { id: 'high-fantasy', label: 'High Fantasy Realm', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'orchestral-epic', propVocabulary: ['runestone', 'banner', 'potion-vial', 'bastion'], lightingCue: 'Warm sunlit gold key with emerald/azure sky bounce' },
  'dark-medieval': { id: 'dark-medieval', label: 'Dark Medieval', defaultArtStyle: 'dark-gothic', defaultAudioStyle: 'dark-ambient', propVocabulary: ['brazier', 'portcullis', 'gargoyle', 'reliquary'], lightingCue: 'Torchlit amber pools against cold moonlit stonework' },
  'modern-urban': { id: 'modern-urban', label: 'Modern Urban', defaultArtStyle: 'tactical-clean', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['crosswalk', 'metro-car', 'rooftop-vent', 'streetlamp'], lightingCue: 'Crisp architectural daylight or dusk concrete bounce' },
  'post-apocalyptic': { id: 'post-apocalyptic', label: 'Post-Apocalyptic Waste', defaultArtStyle: 'sci-fi-industrial', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['scrap-barricade', 'rust-rig', 'solar-tower', 'fuel-cell'], lightingCue: 'Dusty ochre haze with harsh bleached rim light' },
  'historical-ancient': { id: 'historical-ancient', label: 'Ancient Antiquity', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'acoustic-tabletop', propVocabulary: ['marble-column', 'amphora', 'trireme', 'sun-dial'], lightingCue: 'Mediterranean sandstone warmth and crisp shadows' },
  'steampunk-clockwork': { id: 'steampunk-clockwork', label: 'Steampunk Clockwork', defaultArtStyle: 'tabletop-wood', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['brass-gear', 'pressure-valve', 'airship-hull', 'aether-coil'], lightingCue: 'Warm brass speculars over soot-tinted workshop steam' },
  'cozy-pastoral': { id: 'cozy-pastoral', label: 'Cozy Pastoral', defaultArtStyle: 'cozy-pastel', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['cottage', 'garden-bed', 'wooden-crate', 'windmill'], lightingCue: 'Soft golden-hour bounce with gentle pastel shadows' },
  'underwater-abyss': { id: 'underwater-abyss', label: 'Underwater Abyss', defaultArtStyle: 'watercolor-storybook', defaultAudioStyle: 'dark-ambient', propVocabulary: ['coral-arch', 'bathysphere', 'kelp-frond', 'biolum-orb'], lightingCue: 'Teal caustic shafts fading into indigo trench depth' },
  'microscopic-bio': { id: 'microscopic-bio', label: 'Microscopic Cellular', defaultArtStyle: 'sunny-stylized', defaultAudioStyle: 'minimal-foley', propVocabulary: ['cell-membrane', 'flagellum', 'enzyme-pod', 'spore'], lightingCue: 'Backlit translucent membranes with soft subsurface glow' },
  'mythic-eastern': { id: 'mythic-eastern', label: 'Mythic Eastern Ink', defaultArtStyle: 'ink-cel-manga', defaultAudioStyle: 'acoustic-tabletop', propVocabulary: ['torii-gate', 'paper-lantern', 'bamboo-grove', 'jade-seal'], lightingCue: 'High-contrast brush strokes with vermilion focal accents' },
  'western-frontier': { id: 'western-frontier', label: 'Western Frontier', defaultArtStyle: 'lowpoly-clay', defaultAudioStyle: 'acoustic-tabletop', propVocabulary: ['mesa-rock', 'wooden-saloon', 'rail-cart', 'cactus'], lightingCue: 'Warm terracotta sunset casting long canyon shadows' },
  'horror-eldritch': { id: 'horror-eldritch', label: 'Eldritch Horror', defaultArtStyle: 'noir-monochrome', defaultAudioStyle: 'dark-ambient', propVocabulary: ['ward-sigil', 'fog-lantern', 'iron-gate', 'tome'], lightingCue: 'Narrow flashlight cone cutting through desaturated gloom' },
  'abstract-geometric': { id: 'abstract-geometric', label: 'Abstract Geometric', defaultArtStyle: 'minimalist-bauhaus', defaultAudioStyle: 'minimal-foley', propVocabulary: ['prism-tile', 'monolith', 'vector-gate', 'pulse-node'], lightingCue: 'Gallery-grade matte planes with bold primary color hierarchy' },
  custom: { id: 'custom', label: 'Custom Universe', defaultArtStyle: 'custom', defaultAudioStyle: 'custom', propVocabulary: ['focal-actor', 'landmark', 'objective', 'hazard'], lightingCue: 'Art-directed to match your game fiction' },
};

export const LOOP_STYLE_RECIPES: Readonly<Record<LoopStyleId, LoopStyleRecipe>> = {
  'endless-score-chase': { id: 'endless-score-chase', label: 'Endless Score Chase', needsSaveStore: true, winCondition: 'High-score survival with personal best tracking', escalationCue: 'Speed, density, and multiplier stakes ramp every 25s' },
  'wave-survival': { id: 'wave-survival', label: 'Wave Survival', needsSaveStore: true, winCondition: 'Survive target wave count or defeat final boss wave', escalationCue: 'New enemy archetype every wave; elite/miniboss at 60s & 150s' },
  'roguelike-run': { id: 'roguelike-run', label: 'Roguelike Run', needsSaveStore: true, winCondition: 'Clear multi-node biome chain with drafted upgrades', escalationCue: 'Encounter -> 3-choice relic/card draft -> tougher biome elite' },
  'stage-campaign': { id: 'stage-campaign', label: 'Stage Campaign', needsSaveStore: true, winCondition: 'Clear authored levels sequentially to campaign finale', escalationCue: 'Introduce 1 new mechanic twist per stage + boss milestone' },
  'puzzle-pack': { id: 'puzzle-pack', label: 'Puzzle Pack', needsSaveStore: true, winCondition: 'Solve each board within move/par target to unlock next', escalationCue: 'Add new tile rule, blocker, or board topology every 2 levels' },
  'match-versus': { id: 'match-versus', label: 'Match / Duel', needsSaveStore: false, winCondition: 'Win best-of-3 rounds or reduce rival score/HP to zero', escalationCue: 'Mid-match arena shift or overtime sudden-death tempo' },
  'open-sandbox': { id: 'open-sandbox', label: 'Open Sandbox', needsSaveStore: true, winCondition: 'Complete optional challenges or build freely with save slots', escalationCue: 'Unlock advanced tools, materials, and contraption blueprints' },
  'narrative-chapters': { id: 'narrative-chapters', label: 'Narrative Chapters', needsSaveStore: true, winCondition: 'Reach branching chapter endings shaped by player choices', escalationCue: 'Rising stakes, character state shifts, and climax dilemma' },
  'daily-challenge': { id: 'daily-challenge', label: 'Seeded Challenge', needsSaveStore: true, winCondition: 'Maximize deterministic seeded run score under fixed modifiers', escalationCue: 'Fixed rule mutators with escalating risk-reward checkpoints' },
  'idle-prestige': { id: 'idle-prestige', label: 'Incremental Prestige', needsSaveStore: true, winCondition: 'Reach milestone tiers and prestige for permanent multipliers', escalationCue: 'Unlock automated producers, synergies, and exponential milestones' },
  custom: { id: 'custom', label: 'Custom Progression Loop', needsSaveStore: false, winCondition: 'Custom win/gameover rules defined in DESIGN.md', escalationCue: 'Visible mechanical & visual evolution across 3 minutes' },
};

export const AUDIO_STYLE_RECIPES: Readonly<Record<AudioStyleId, AudioStyleRecipe>> = {
  'arcade-synth': { id: 'arcade-synth', label: 'Arcade Synth', musicMood: 'arcade-drive', bpm: 132, sfxPalette: ['shoot', 'hit', 'explosion', 'coin', 'powerup', 'dash', 'alarm'], scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
  'chiptune-8bit': { id: 'chiptune-8bit', label: '8-Bit Chiptune', musicMood: 'cozy-chiptune', bpm: 124, sfxPalette: ['jump', 'land', 'coin', 'powerup', 'hit', 'victory', 'gameover'], scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
  'synthwave-retro': { id: 'synthwave-retro', label: 'Synthwave Outrun', musicMood: 'synthwave-pulse', bpm: 118, sfxPalette: ['laser', 'dash', 'explosion', 'powerup', 'alarm', 'uiClick'], scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0] },
  'lofi-cozy': { id: 'lofi-cozy', label: 'Cozy Lo-Fi', musicMood: 'cozy-chiptune', bpm: 88, sfxPalette: ['woodTap', 'chime', 'pageTurn', 'coin', 'uiHover', 'uiClick'], scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 493.88] },
  'acoustic-tabletop': { id: 'acoustic-tabletop', label: 'Acoustic Tabletop', musicMood: 'tactical-ambient', bpm: 92, sfxPalette: ['cardFlip', 'woodTap', 'diceRoll', 'pageTurn', 'chime', 'swordClash'], scaleHz: [293.66, 329.63, 349.23, 440.0, 493.88, 587.33] },
  'dark-ambient': { id: 'dark-ambient', label: 'Dark Ambient', musicMood: 'tactical-ambient', bpm: 72, sfxPalette: ['footstep', 'swordClash', 'alarm', 'hit', 'chime', 'splash'], scaleHz: [146.83, 164.81, 174.61, 220.0, 233.08, 293.66] },
  'orchestral-epic': { id: 'orchestral-epic', label: 'Heroic Fantasy', musicMood: 'custom', bpm: 110, sfxPalette: ['swordClash', 'chime', 'footstep', 'powerup', 'victory', 'gameover'], scaleHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33] },
  'industrial-percussive': { id: 'industrial-percussive', label: 'Industrial Mechanical', musicMood: 'arcade-drive', bpm: 126, sfxPalette: ['hit', 'explosion', 'shoot', 'alarm', 'dash', 'land'], scaleHz: [130.81, 155.56, 174.61, 196.0, 233.08, 261.63] },
  'minimal-foley': { id: 'minimal-foley', label: 'Minimal Tactile Foley', musicMood: 'custom', bpm: 96, sfxPalette: ['woodTap', 'chime', 'splash', 'footstep', 'uiClick', 'uiHover'], scaleHz: [261.63, 329.63, 392.0, 493.88, 523.25] },
  'silent-tactile': { id: 'silent-tactile', label: 'No Music (Pure Tactile SFX)', musicMood: 'none', bpm: 0, sfxPalette: ['woodTap', 'cardFlip', 'chime', 'pageTurn', 'uiClick'], scaleHz: [261.63, 329.63, 392.0, 523.25] },
  custom: { id: 'custom', label: 'Custom Soundscape', musicMood: 'custom', bpm: 110, sfxPalette: ['uiClick', 'chime', 'hit', 'victory', 'gameover'], scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0] },
};

export const PHYSICS_MODEL_RECIPES: Readonly<Record<PhysicsModelId, PhysicsModelRecipe>> = {
  'arcade-kinematic': { id: 'arcade-kinematic', label: 'Arcade Kinematic', primitives: ['normalizeSafe2D', 'overlapCircleCircle2D', 'SpatialHash2D'] },
  'platformer-gravity': { id: 'platformer-gravity', label: 'Platformer Gravity & Coyote', primitives: ['CharacterMover2D', 'Tilemap2D', 'sweepAABB2D'] },
  'topdown-steering': { id: 'topdown-steering', label: 'Top-Down Steering & Separation', primitives: ['normalizeSafe2D', 'SpatialHash2D', 'springStep'] },
  'grid-discrete': { id: 'grid-discrete', label: 'Discrete Square Grid', primitives: ['findPathGrid', 'bfsReachable', 'Tilemap2D'] },
  'hex-tactical': { id: 'hex-tactical', label: 'Axial Hex Grid', primitives: ['findPathHex', 'hexDistance', 'createTurnQueue'] },
  'rigid-bounce': { id: 'rigid-bounce', label: 'Rigid Impulse & Bounce', primitives: ['overlapCircleCircle2D', 'overlapCircleAABB2D', 'sweepAABB2D'] },
  'vehicle-drift': { id: 'vehicle-drift', label: 'Vehicle Drift & Traction', primitives: ['normalizeSafe3D', 'Heightfield3D', 'springStep'] },
  'flight-6dof': { id: 'flight-6dof', label: '3D Flight & Spatial Pursuit', primitives: ['normalizeSafe3D', 'overlapCapsuleSphere3D', 'raycastAABB3D'] },
  'turn-state-machine': { id: 'turn-state-machine', label: 'Deterministic Turn Pipeline', primitives: ['createTurnQueue', 'createFsm'] },
  'card-rule-engine': { id: 'card-rule-engine', label: 'Deck & Rule Resolution', primitives: ['createDeck', 'draftWeightedUnique', 'createFsm'] },
  none: { id: 'none', label: 'Pure State / Narrative Logic', primitives: ['createFsm', 'createSaveStore'] },
  custom: { id: 'custom', label: 'Custom Simulation Model', primitives: ['defineGame', 'createRng'] },
};

export const PLAYER_MODE_RECIPES: Readonly<Record<PlayerModeId, PlayerModeRecipe>> = {
  'solo-endless': { id: 'solo-endless', label: 'Solo Endless', supportsMultiplayer: false, botRole: 'Automated player bot chasing high scores' },
  'solo-campaign': { id: 'solo-campaign', label: 'Solo Campaign', supportsMultiplayer: false, botRole: 'Automated player bot clearing stages & bosses' },
  'vs-ai-duel': { id: 'vs-ai-duel', label: '1v1 vs AI Duel', supportsMultiplayer: false, botRole: 'Both player-demo bot and AI rival opponent' },
  'local-hotseat': { id: 'local-hotseat', label: 'Local Hotseat (Pass-and-Play)', supportsMultiplayer: true, botRole: 'Turn-taking bot able to drive P1/P2 seats cleanly' },
  'local-coop-split': { id: 'local-coop-split', label: 'Local 2P Shared Screen', supportsMultiplayer: true, botRole: 'Co-op partner AI + automated P1 verification bot' },
  'async-leaderboard': { id: 'async-leaderboard', label: 'Seeded Ghost / Leaderboard', supportsMultiplayer: false, botRole: 'Deterministic seeded run bot comparing ghost times' },
  custom: { id: 'custom', label: 'Custom Player Structure', supportsMultiplayer: false, botRole: 'Automated verification bot via botInput' },
};

export const DIFFICULTY_CURVE_RECIPES: Readonly<Record<DifficultyCurveId, DifficultyCurveRecipe>> = {
  'relaxed-cozy': { id: 'relaxed-cozy', label: 'Relaxed Cozy', telegraphMinSec: 0.85, hurtboxScale: 0.72, allowUndo: true, pacingNote: 'Gentle onboarding, forgiving timers, zero sudden spikes' },
  'steady-ramp': { id: 'steady-ramp', label: 'Steady Studio Ramp', telegraphMinSec: 0.65, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Classic 3-minute wave/stage escalation with clear recovery breaths' },
  'arcade-steep': { id: 'arcade-steep', label: 'Arcade Steep', telegraphMinSec: 0.55, hurtboxScale: 0.76, allowUndo: false, pacingNote: 'High-tempo score-chasing pressure ramping every 20-30s' },
  'punishing-precision': { id: 'punishing-precision', label: 'Punishing Precision', telegraphMinSec: 0.50, hurtboxScale: 0.75, allowUndo: false, pacingNote: 'Lethal telegraphed patterns with instant zero-latency retries' },
  'adaptive-dynamic': { id: 'adaptive-dynamic', label: 'Adaptive Director', telegraphMinSec: 0.60, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Deterministic intensity director scales spawns to player momentum' },
  'sandbox-peaceful': { id: 'sandbox-peaceful', label: 'Sandbox Peaceful', telegraphMinSec: 0.80, hurtboxScale: 0.75, allowUndo: true, pacingNote: 'Zero fail-state stress; focus on mastery, creativity, and score goals' },
  custom: { id: 'custom', label: 'Custom Pacing Curve', telegraphMinSec: 0.55, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Bespoke difficulty curve documented in DESIGN.md' },
};

export const WORLD_GEN_RECIPES: Readonly<Record<WorldGenId, WorldGenRecipe>> = {
  'authored-levels': { id: 'authored-levels', label: 'Authored Hand-Crafted Stages', primitives: ['createRegistry'], structureNote: 'Curated stage registry with escalating set-pieces' },
  'procedural-rooms': { id: 'procedural-rooms', label: 'Procedural Dungeon / Rooms', primitives: ['createRng', 'findPathGrid'], structureNote: 'Seeded connected room graph verified reachable via A*' },
  'procedural-endless': { id: 'procedural-endless', label: 'Procedural Endless Stream', primitives: ['createRng', 'Pool'], structureNote: 'Deterministic chunk/wave spawner scaling with elapsed time' },
  'open-chunked': { id: 'open-chunked', label: 'Open Chunked World', primitives: ['createRng', 'SpatialHash2D'], structureNote: 'Streamed biome chunks keyed by deterministic seed' },
  'arena-single': { id: 'arena-single', label: 'Bounded Single Arena', primitives: ['SpatialHash2D'], structureNote: 'Focused enclosed arena with evolving hazards & lighting' },
  'board-seeded': { id: 'board-seeded', label: 'Seeded Solvable Board', primitives: ['createRng'], structureNote: 'Deterministic board generator with anti-softlock reshuffle' },
  'branching-nodes': { id: 'branching-nodes', label: 'Branching Run Node Map', primitives: ['createRng', 'createRegistry'], structureNote: 'Multi-path encounter map leading to elite/boss nodes' },
  custom: { id: 'custom', label: 'Custom World Structure', primitives: ['createRng'], structureNote: 'Custom world layout defined in src/content/' },
};

export const HUD_STYLE_RECIPES: Readonly<Record<HudStyleId, HudStyleRecipe>> = {
  'cockpit-mfd': { id: 'cockpit-mfd', label: 'Cockpit MFD', layoutCue: 'Corner segmented hull/shield gauges + tabular telemetry strip', borderTreatment: 'Chamfered glass bezel with hairline cyan/amber accents' },
  'parchment-ribbon': { id: 'parchment-ribbon', label: 'Illuminated Parchment Ribbon', layoutCue: 'Top vellum header scrolls + wax-seal action badges', borderTreatment: 'Double-ruled sepia ink borders with serif numerals' },
  'minimal-floating': { id: 'minimal-floating', label: 'Minimal Floating Numerals', layoutCue: 'Ultra-clean corner counters with generous open playfield sightlines', borderTreatment: 'Crisp hairline or shadow-only framing' },
  'arcade-marquee': { id: 'arcade-marquee', label: 'Arcade Marquee Bar', layoutCue: 'Bold high-contrast score/combo/lives strip with kinetic popups', borderTreatment: 'Vibrant accent underline + chunky tabular counters' },
  'tactical-bezel': { id: 'tactical-bezel', label: 'Tactical Command Bezel', layoutCue: 'Compact resource rail + turn/wave order bar + contextual tooltip', borderTreatment: 'Riveted slate or brass framing with crisp dividers' },
  'pixel-frame': { id: 'pixel-frame', label: 'Crisp Pixel Frame', layoutCue: 'Integer-snapped heart/pip meters + monospace counters', borderTreatment: '2px stepped pixel double-border with zero blur' },
  'storybook-banner': { id: 'storybook-banner', label: 'Storybook Ribbon Banner', layoutCue: 'Soft pill cards with botanical/emblem icons & gentle hover lift', borderTreatment: 'Warm rounded paper borders with soft drop shadow' },
  'diegetic-world': { id: 'diegetic-world', label: 'Diegetic In-World Meters', layoutCue: 'World-space health arcs, charge rings, and minimal corner score', borderTreatment: 'Integrated visual indicators over minimal corner controls' },
  custom: { id: 'custom', label: 'Custom World-Themed HUD', layoutCue: 'Bespoke mountHud tailored to the game fiction', borderTreatment: 'Matched to meta.artStyle CSS variables' },
};

export const TONE_RECIPES: Readonly<Record<ToneId, ToneRecipe>> = {
  'heroic-epic': { id: 'heroic-epic', label: 'Heroic & Epic', juiceScale: 1.1, copyVoice: 'Bold mythic callouts and triumphant victory fanfare' },
  'cozy-wholesome': { id: 'cozy-wholesome', label: 'Cozy & Wholesome', juiceScale: 0.72, copyVoice: 'Warm, gentle encouragement with soft bouncy feedback' },
  'tense-suspense': { id: 'tense-suspense', label: 'Tense & Atmospheric', juiceScale: 0.9, copyVoice: 'Sparse, ominous alerts and restrained high-contrast cues' },
  'whimsical-playful': { id: 'whimsical-playful', label: 'Whimsical & Playful', juiceScale: 1.05, copyVoice: 'Cheerful squash-stretch energy and witty milestone popups' },
  'gritty-tactical': { id: 'gritty-tactical', label: 'Gritty & Tactical', juiceScale: 0.95, copyVoice: 'Crisp military/command brevity with exact numerical telemetry' },
  'melancholic-poetic': { id: 'melancholic-poetic', label: 'Melancholic & Poetic', juiceScale: 0.65, copyVoice: 'Evocative, unhurried phrasing with lingering harmonic resonance' },
  'arcade-kinetic': { id: 'arcade-kinetic', label: 'Arcade Kinetic', juiceScale: 1.2, copyVoice: 'Punchy combo callouts, hitstop impact, and crisp score multipliers' },
  custom: { id: 'custom', label: 'Custom Narrative Tone', juiceScale: 1.0, copyVoice: 'Bespoke voice and feedback pacing defined in DESIGN.md' },
};

const SETTING_SET: ReadonlySet<string> = new Set(SETTING_IDS);
const LOOP_SET: ReadonlySet<string> = new Set(LOOP_STYLE_IDS);
const AUDIO_SET: ReadonlySet<string> = new Set(AUDIO_STYLE_IDS);
const PHYSICS_SET: ReadonlySet<string> = new Set(PHYSICS_MODEL_IDS);
const PLAYER_SET: ReadonlySet<string> = new Set(PLAYER_MODE_IDS);
const DIFFICULTY_SET: ReadonlySet<string> = new Set(DIFFICULTY_CURVE_IDS);
const WORLDGEN_SET: ReadonlySet<string> = new Set(WORLD_GEN_IDS);
const HUD_SET: ReadonlySet<string> = new Set(HUD_STYLE_IDS);
const TONE_SET: ReadonlySet<string> = new Set(TONE_IDS);

export function isSettingId(v: string | undefined | null): v is SettingId { return typeof v === 'string' && SETTING_SET.has(v); }
export function isLoopStyleId(v: string | undefined | null): v is LoopStyleId { return typeof v === 'string' && LOOP_SET.has(v); }
export function isAudioStyleId(v: string | undefined | null): v is AudioStyleId { return typeof v === 'string' && AUDIO_SET.has(v); }
export function isPhysicsModelId(v: string | undefined | null): v is PhysicsModelId { return typeof v === 'string' && PHYSICS_SET.has(v); }
export function isPlayerModeId(v: string | undefined | null): v is PlayerModeId { return typeof v === 'string' && PLAYER_SET.has(v); }
export function isDifficultyCurveId(v: string | undefined | null): v is DifficultyCurveId { return typeof v === 'string' && DIFFICULTY_SET.has(v); }
export function isWorldGenId(v: string | undefined | null): v is WorldGenId { return typeof v === 'string' && WORLDGEN_SET.has(v); }
export function isHudStyleId(v: string | undefined | null): v is HudStyleId { return typeof v === 'string' && HUD_SET.has(v); }
export function isToneId(v: string | undefined | null): v is ToneId { return typeof v === 'string' && TONE_SET.has(v); }

export function getAudioStyleRecipe(audioStyle?: AudioStyleId | string | null): AudioStyleRecipe {
  if (isAudioStyleId(audioStyle)) return AUDIO_STYLE_RECIPES[audioStyle];
  return AUDIO_STYLE_RECIPES.custom;
}

export function getHudStyleRecipe(hudStyle?: HudStyleId | string | null): HudStyleRecipe {
  if (isHudStyleId(hudStyle)) return HUD_STYLE_RECIPES[hudStyle];
  return HUD_STYLE_RECIPES.custom;
}

export function getToneRecipe(tone?: ToneId | string | null): ToneRecipe {
  if (isToneId(tone)) return TONE_RECIPES[tone];
  return TONE_RECIPES.custom;
}

const GENRE_DEFAULT_SETTING: Partial<Record<GenreId, SettingId>> = {
  'action-survivor': 'cyberpunk-metro', 'shmup-bullet-hell': 'sci-fi-space', 'brawler-beatemup': 'modern-urban',
  'platformer-metroidvania': 'high-fantasy', 'endless-runner': 'modern-urban', 'puzzle-match-logic': 'cozy-pastoral',
  'word-trivia': 'abstract-geometric', 'card-deckbuilder': 'high-fantasy', 'board-tabletop': 'historical-ancient',
  'tower-defense': 'steampunk-clockwork', 'tactical-srpg': 'high-fantasy', 'rts-4x': 'sci-fi-space',
  'physics-contraption': 'steampunk-clockwork', 'city-base-builder': 'cozy-pastoral', 'tycoon-idle': 'cozy-pastoral',
  'topdown-rpg-roguelike': 'high-fantasy', 'visual-novel-narrative': 'mythic-eastern', 'racing-driving': 'cyberpunk-metro',
  'flight-space-sim': 'sci-fi-space', 'fps-tps-shooter': 'post-apocalyptic', 'rhythm-music': 'cyberpunk-metro',
  'sports-arcade': 'modern-urban', 'sandbox-creative': 'cozy-pastoral', 'horror-stealth': 'horror-eldritch',
  'fighting-duel': 'mythic-eastern', 'auto-battler': 'sci-fi-space', 'survival-crafting': 'post-apocalyptic',
  'mystery-detective': 'modern-urban', 'arcade-pinball-breaker': 'cyberpunk-metro',
};

const GENRE_DEFAULT_LOOP: Partial<Record<GenreId, LoopStyleId>> = {
  'action-survivor': 'wave-survival', 'shmup-bullet-hell': 'stage-campaign', 'brawler-beatemup': 'stage-campaign',
  'platformer-metroidvania': 'stage-campaign', 'endless-runner': 'endless-score-chase', 'puzzle-match-logic': 'puzzle-pack',
  'word-trivia': 'daily-challenge', 'card-deckbuilder': 'roguelike-run', 'board-tabletop': 'match-versus',
  'tower-defense': 'wave-survival', 'tactical-srpg': 'stage-campaign', 'rts-4x': 'match-versus',
  'physics-contraption': 'puzzle-pack', 'city-base-builder': 'open-sandbox', 'tycoon-idle': 'idle-prestige',
  'topdown-rpg-roguelike': 'roguelike-run', 'visual-novel-narrative': 'narrative-chapters', 'racing-driving': 'stage-campaign',
  'flight-space-sim': 'wave-survival', 'fps-tps-shooter': 'wave-survival', 'rhythm-music': 'stage-campaign',
  'sports-arcade': 'match-versus', 'sandbox-creative': 'open-sandbox', 'horror-stealth': 'stage-campaign',
  'fighting-duel': 'match-versus', 'auto-battler': 'roguelike-run', 'survival-crafting': 'open-sandbox',
  'mystery-detective': 'narrative-chapters', 'arcade-pinball-breaker': 'endless-score-chase',
};

const ART_DEFAULT_AUDIO: Partial<Record<ArtStyleId, AudioStyleId>> = {
  'neon-cyber': 'synthwave-retro', 'sunny-stylized': 'chiptune-8bit', 'retro-crt': 'chiptune-8bit',
  'tactical-clean': 'arcade-synth', 'orbital-hdr': 'synthwave-retro', 'pixel-8bit': 'chiptune-8bit',
  'pixel-16bit': 'chiptune-8bit', 'hand-painted-parchment': 'acoustic-tabletop', 'watercolor-storybook': 'lofi-cozy',
  'ink-cel-manga': 'orchestral-epic', 'dark-gothic': 'dark-ambient', 'cozy-pastel': 'lofi-cozy',
  'tabletop-wood': 'acoustic-tabletop', 'noir-monochrome': 'dark-ambient', 'synthwave-vapor': 'synthwave-retro',
  'voxel-blocky': 'chiptune-8bit', 'lowpoly-clay': 'lofi-cozy', 'sci-fi-industrial': 'industrial-percussive',
  'isometric-diorama': 'acoustic-tabletop', 'minimalist-bauhaus': 'minimal-foley',
  'ukiyo-woodblock': 'acoustic-tabletop', 'papercraft-origami': 'lofi-cozy', 'stained-glass': 'orchestral-epic',
};

export function inferSettingForGenre(genre: GenreId): SettingId {
  return GENRE_DEFAULT_SETTING[genre] ?? 'custom';
}

export function inferLoopForGenre(genre: GenreId): LoopStyleId {
  return GENRE_DEFAULT_LOOP[genre] ?? 'custom';
}

export function inferAudioForArtAndSetting(art: ArtStyleId, setting: SettingId): AudioStyleId {
  return ART_DEFAULT_AUDIO[art] ?? SETTING_RECIPES[setting].defaultAudioStyle;
}

export function inferPhysicsForGenreAndPlay(genre: GenreId, play: PlayStyleId): PhysicsModelId {
  if (genre === 'card-deckbuilder') return 'card-rule-engine';
  if (genre === 'flight-space-sim') return 'flight-6dof';
  if (genre === 'racing-driving') return 'vehicle-drift';
  if (genre === 'tactical-srpg' || genre === 'board-tabletop') return 'hex-tactical';
  if (genre === 'physics-contraption' || genre === 'sports-arcade' || genre === 'arcade-pinball-breaker') return 'rigid-bounce';
  if (genre === 'visual-novel-narrative' || genre === 'tycoon-idle' || genre === 'word-trivia' || genre === 'mystery-detective') return 'none';
  if (play === 'precision-platformer') return 'platformer-gravity';
  if (play === 'turn-based') return 'turn-state-machine';
  if (play === 'pointer-tactile' || play === 'realtime-with-pause') return 'grid-discrete';
  if (play === 'twin-stick-aim') return 'topdown-steering';
  if (genre === 'custom') return 'custom';
  return 'arcade-kinematic';
}

export function inferPlayerModeForGenre(genre: GenreId, loop: LoopStyleId): PlayerModeId {
  if (genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'board-tabletop' || genre === 'rts-4x') return 'vs-ai-duel';
  if (loop === 'endless-score-chase' || loop === 'daily-challenge') return 'solo-endless';
  if (genre === 'custom') return 'custom';
  return 'solo-campaign';
}

export function inferDifficultyForGenreAndLoop(genre: GenreId, loop: LoopStyleId): DifficultyCurveId {
  if (genre === 'sandbox-creative' || genre === 'visual-novel-narrative' || genre === 'tycoon-idle') return 'sandbox-peaceful';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'city-base-builder') return 'relaxed-cozy';
  if (genre === 'shmup-bullet-hell' || genre === 'fighting-duel' || genre === 'rhythm-music') return 'punishing-precision';
  if (loop === 'endless-score-chase' || loop === 'wave-survival') return 'arcade-steep';
  if (genre === 'custom') return 'custom';
  return 'steady-ramp';
}

export function inferWorldGenForGenreAndLoop(genre: GenreId, loop: LoopStyleId): WorldGenId {
  if (genre === 'card-deckbuilder') return 'branching-nodes';
  if (genre === 'topdown-rpg-roguelike') return 'procedural-rooms';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'board-tabletop') return 'board-seeded';
  if (genre === 'sandbox-creative' || genre === 'city-base-builder') return 'open-chunked';
  if (genre === 'action-survivor' || genre === 'fighting-duel' || genre === 'sports-arcade') return 'arena-single';
  if (loop === 'endless-score-chase') return 'procedural-endless';
  if (genre === 'custom') return 'custom';
  return 'authored-levels';
}

export function inferHudStyleForArtAndGenre(art: ArtStyleId, genre: GenreId): HudStyleId {
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'retro-crt') return 'pixel-frame';
  if (art === 'hand-painted-parchment' || art === 'dark-gothic') return 'parchment-ribbon';
  if (art === 'watercolor-storybook' || art === 'cozy-pastel') return 'storybook-banner';
  if (art === 'minimalist-bauhaus' || art === 'noir-monochrome') return 'minimal-floating';
  if (art === 'orbital-hdr' || art === 'sci-fi-industrial' || genre === 'flight-space-sim' || genre === 'fps-tps-shooter') return 'cockpit-mfd';
  if (genre === 'tower-defense' || genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'board-tabletop') return 'tactical-bezel';
  if (genre === 'custom') return 'custom';
  return 'arcade-marquee';
}

export function inferToneForSettingAndArt(setting: SettingId, art: ArtStyleId): ToneId {
  if (setting === 'horror-eldritch' || setting === 'dark-medieval' || art === 'dark-gothic' || art === 'noir-monochrome') return 'tense-suspense';
  if (setting === 'cozy-pastoral' || art === 'cozy-pastel' || art === 'watercolor-storybook') return 'cozy-wholesome';
  if (setting === 'post-apocalyptic' || art === 'tactical-clean' || art === 'sci-fi-industrial') return 'gritty-tactical';
  if (setting === 'high-fantasy' || setting === 'mythic-eastern' || art === 'ink-cel-manga') return 'heroic-epic';
  if (setting === 'underwater-abyss') return 'melancholic-poetic';
  if (art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'voxel-blocky') return 'whimsical-playful';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'arcade-kinetic';
}
