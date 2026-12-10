/**
 * Extended Orthogonal Game Matrix Axes (Axes 6-16):
 * - Axis 6: Setting / World Universe (`SETTING_IDS`, 22 universes)
 * - Axis 7: Progression / Session Loop (`LOOP_STYLE_IDS`, 16 loops)
 * - Axis 8: Audio & Soundscape Direction (`AUDIO_STYLE_IDS`, 17 soundscapes)
 * - Axis 9: Physics & Simulation Model (`PHYSICS_MODEL_IDS`, 18 models)
 * - Axis 10: Player Structure (`PLAYER_MODE_IDS`, 10 modes)
 * - Axis 11: Difficulty & Pacing Curve (`DIFFICULTY_CURVE_IDS`, 9 curves)
 * - Axis 12: World Generation & Structure (`WORLD_GEN_IDS`, 11 structures)
 * - Axis 13: HUD Chrome & Diegetic Style (`HUD_STYLE_IDS`, 14 HUD styles)
 * - Axis 14: Emotional Tone & Narrative Voice (`TONE_IDS`, 11 tones)
 * - Axis 15: Lighting Mood & Atmosphere (`LIGHTING_MOOD_IDS`, 12 moods)
 * - Axis 16: Meta-Progression & Persistence (`META_PROGRESSION_IDS`, 9 metas)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId, PlayStyleId } from './genre-catalog.ts';
import {
  AUDIO_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  RUNTIME_AUDIO_STYLES,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_TONE_SCALES,
  TONE_IDS,
  isAudioStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isToneId,
  type AudioStyleId,
  type HudStyleId,
  type RuntimeLightingMood,
  type ToneId,
} from './runtime-recipes.ts';
import type { LightingMoodId, MetaProgressionId, MusicMoodId, MusicTimbreId, SfxPresetId } from './types.ts';

export {
  AUDIO_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  TONE_IDS,
  isAudioStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isToneId,
  type AudioStyleId,
  type HudStyleId,
  type ToneId,
};

export const SETTING_IDS = [
  'sci-fi-space', 'cyberpunk-metro', 'high-fantasy', 'dark-medieval', 'modern-urban',
  'post-apocalyptic', 'historical-ancient', 'steampunk-clockwork', 'cozy-pastoral',
  'underwater-abyss', 'microscopic-bio', 'mythic-eastern', 'western-frontier',
  'horror-eldritch', 'abstract-geometric', 'pirate-maritime', 'noir-detective-1940s',
  'solarpunk-botanical', 'prehistoric-primal', 'arctic-expedition', 'dreamcore-surreal', 'custom',
] as const;
export type SettingId = (typeof SETTING_IDS)[number];

export const LOOP_STYLE_IDS = [
  'endless-score-chase', 'wave-survival', 'roguelike-run', 'stage-campaign', 'puzzle-pack',
  'match-versus', 'open-sandbox', 'narrative-chapters', 'daily-challenge', 'idle-prestige',
  'boss-rush', 'extraction-expedition', 'calendar-life-cycle', 'tournament-bracket',
  'time-attack-trial', 'custom',
] as const;
export type LoopStyleId = (typeof LOOP_STYLE_IDS)[number];

export const PHYSICS_MODEL_IDS = [
  'arcade-kinematic', 'platformer-gravity', 'topdown-steering', 'grid-discrete', 'hex-tactical',
  'rigid-bounce', 'vehicle-drift', 'flight-6dof', 'turn-state-machine', 'card-rule-engine',
  'fighting-frame-data', 'pinball-elastic', 'ballistic-trajectory', 'belt-graph-flow',
  'fluid-buoyancy', 'cellular-automata', 'none', 'custom',
] as const;
export type PhysicsModelId = (typeof PHYSICS_MODEL_IDS)[number];

export const PLAYER_MODE_IDS = [
  'solo-endless', 'solo-campaign', 'vs-ai-duel', 'local-hotseat', 'local-coop-split',
  'async-leaderboard', 'local-split-screen', 'local-versus-couch', 'party-squad-ai', 'custom',
] as const;
export type PlayerModeId = (typeof PLAYER_MODE_IDS)[number];

export const DIFFICULTY_CURVE_IDS = [
  'relaxed-cozy', 'steady-ramp', 'arcade-steep', 'punishing-precision', 'adaptive-dynamic',
  'sandbox-peaceful', 'ascension-tiered', 'fair-puzzle-par', 'custom',
] as const;
export type DifficultyCurveId = (typeof DIFFICULTY_CURVE_IDS)[number];

export const WORLD_GEN_IDS = [
  'authored-levels', 'procedural-rooms', 'procedural-endless', 'open-chunked', 'arena-single',
  'board-seeded', 'branching-nodes', 'metroidvania-interconnected', 'overworld-plus-encounters',
  'procedural-track-spline', 'custom',
] as const;
export type WorldGenId = (typeof WORLD_GEN_IDS)[number];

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
  readonly timbre: MusicTimbreId;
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

export interface LightingMoodRecipe extends RuntimeLightingMood {
  readonly id: LightingMoodId;
  readonly label: string;
}

export interface MetaProgressionRecipe {
  readonly id: MetaProgressionId;
  readonly label: string;
  readonly persistKeys: readonly string[];
  readonly hudBadgeFormat: string;
  readonly usesSaveStore: boolean;
  readonly replayHook: string;
}

export const SETTING_RECIPES: Readonly<Record<SettingId, SettingRecipe>> = {
  'sci-fi-space': { id: 'sci-fi-space', label: 'Sci-Fi Deep Space', defaultArtStyle: 'orbital-hdr', defaultAudioStyle: 'synthwave-retro', propVocabulary: ['starfighter', 'asteroid', 'relay-beacon', 'plasma-core'], lightingCue: 'Rim-lit solar zenith against deep nebula' },
  'cyberpunk-metro': { id: 'cyberpunk-metro', label: 'Cyberpunk Metropolis', defaultArtStyle: 'neon-cyber', defaultAudioStyle: 'synthwave-retro', propVocabulary: ['holo-sign', 'drone', 'mag-rail', 'data-shard'], lightingCue: 'Rain-slick obsidian with selective cyan/magenta highlights' },
  'high-fantasy': { id: 'high-fantasy', label: 'High Fantasy Realm', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'orchestral-epic', propVocabulary: ['runestone', 'banner', 'potion-vial', 'bastion'], lightingCue: 'Warm sunlit gold key with emerald/azure sky bounce' },
  'dark-medieval': { id: 'dark-medieval', label: 'Dark Medieval', defaultArtStyle: 'dark-gothic', defaultAudioStyle: 'dark-ambient', propVocabulary: ['brazier', 'portcullis', 'gargoyle', 'reliquary'], lightingCue: 'Torchlit amber pools against cold moonlit stonework' },
  'modern-urban': { id: 'modern-urban', label: 'Modern Urban', defaultArtStyle: 'tactical-clean', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['crosswalk', 'metro-car', 'rooftop-vent', 'streetlamp'], lightingCue: 'Crisp architectural daylight or dusk concrete bounce' },
  'post-apocalyptic': { id: 'post-apocalyptic', label: 'Post-Apocalyptic Waste', defaultArtStyle: 'sci-fi-industrial', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['scrap-barricade', 'rust-rig', 'solar-tower', 'fuel-cell'], lightingCue: 'Dusty ochre haze with harsh bleached rim light' },
  'historical-ancient': { id: 'historical-ancient', label: 'Ancient Antiquity', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'acoustic-tabletop', propVocabulary: ['marble-column', 'amphora', 'trireme', 'sun-dial'], lightingCue: 'Mediterranean sandstone warmth and crisp shadows' },
  'steampunk-clockwork': { id: 'steampunk-clockwork', label: 'Steampunk Clockwork', defaultArtStyle: 'steampunk-brass', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['brass-gear', 'pressure-valve', 'airship-hull', 'aether-coil'], lightingCue: 'Warm brass speculars over soot-tinted workshop steam' },
  'cozy-pastoral': { id: 'cozy-pastoral', label: 'Cozy Pastoral', defaultArtStyle: 'cozy-pastel', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['cottage', 'garden-bed', 'wooden-crate', 'windmill'], lightingCue: 'Soft golden-hour bounce with gentle pastel shadows' },
  'underwater-abyss': { id: 'underwater-abyss', label: 'Underwater Abyss', defaultArtStyle: 'bioluminescent-abyss', defaultAudioStyle: 'dark-ambient', propVocabulary: ['coral-arch', 'bathysphere', 'kelp-frond', 'biolum-orb'], lightingCue: 'Teal caustic shafts fading into indigo trench depth' },
  'microscopic-bio': { id: 'microscopic-bio', label: 'Microscopic Cellular', defaultArtStyle: 'sunny-stylized', defaultAudioStyle: 'minimal-foley', propVocabulary: ['cell-membrane', 'flagellum', 'enzyme-pod', 'spore'], lightingCue: 'Backlit translucent membranes with soft subsurface glow' },
  'mythic-eastern': { id: 'mythic-eastern', label: 'Mythic Eastern Ink', defaultArtStyle: 'ink-cel-manga', defaultAudioStyle: 'eastern-pentatonic', propVocabulary: ['torii-gate', 'paper-lantern', 'bamboo-grove', 'jade-seal'], lightingCue: 'High-contrast brush strokes with vermilion focal accents' },
  'western-frontier': { id: 'western-frontier', label: 'Western Frontier', defaultArtStyle: 'lowpoly-clay', defaultAudioStyle: 'folk-acoustic', propVocabulary: ['mesa-rock', 'wooden-saloon', 'rail-cart', 'cactus'], lightingCue: 'Warm terracotta sunset casting long canyon shadows' },
  'horror-eldritch': { id: 'horror-eldritch', label: 'Eldritch Horror', defaultArtStyle: 'noir-monochrome', defaultAudioStyle: 'dark-ambient', propVocabulary: ['ward-sigil', 'fog-lantern', 'iron-gate', 'tome'], lightingCue: 'Narrow flashlight cone cutting through desaturated gloom' },
  'abstract-geometric': { id: 'abstract-geometric', label: 'Abstract Geometric', defaultArtStyle: 'minimalist-bauhaus', defaultAudioStyle: 'minimal-foley', propVocabulary: ['prism-tile', 'monolith', 'vector-gate', 'pulse-node'], lightingCue: 'Gallery-grade matte planes with bold primary color hierarchy' },
  'pirate-maritime': { id: 'pirate-maritime', label: 'Pirate Maritime Seas', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'folk-acoustic', propVocabulary: ['galleon', 'compass-rose', 'cannon-barrel', 'treasure-chest'], lightingCue: 'Sun-bleached salt spray with warm lantern deck pools' },
  'noir-detective-1940s': { id: 'noir-detective-1940s', label: '1940s Noir Detective', defaultArtStyle: 'noir-monochrome', defaultAudioStyle: 'jazz-noir', propVocabulary: ['venetian-blinds', 'fed-sedan', 'case-folder', 'neon-motel'], lightingCue: 'Razor venetian-blind key streaks across wet asphalt shadows' },
  'solarpunk-botanical': { id: 'solarpunk-botanical', label: 'Solarpunk Botanical', defaultArtStyle: 'botanical-herbarium', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['glasshouse-dome', 'wind-turbine', 'terraced-planter', 'solar-sail'], lightingCue: 'Lush dappled greenhouse sunlight and warm limestone bounce' },
  'prehistoric-primal': { id: 'prehistoric-primal', label: 'Prehistoric Primal', defaultArtStyle: 'lowpoly-clay', defaultAudioStyle: 'tribal-percussive', propVocabulary: ['obsidian-spear', 'fern-canopy', 'volcanic-vent', 'megalith'], lightingCue: 'Amber volcanic haze under humid canopy sunbeams' },
  'arctic-expedition': { id: 'arctic-expedition', label: 'Arctic Polar Expedition', defaultArtStyle: 'watercolor-storybook', defaultAudioStyle: 'dark-ambient', propVocabulary: ['ice-ridge', 'research-tent', 'flare-beacon', 'sled-crate'], lightingCue: 'Crisp cerulean snow bounce against aurora-tinted twilight' },
  'dreamcore-surreal': { id: 'dreamcore-surreal', label: 'Dreamcore Liminal Surreal', defaultArtStyle: 'analog-vhs', defaultAudioStyle: 'dark-ambient', propVocabulary: ['floating-door', 'tiled-pool', 'cloud-pillar', 'crt-monolith'], lightingCue: 'Uncanny pastel twilight with soft VHS halation and distant fog' },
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
  'boss-rush': { id: 'boss-rush', label: 'Boss Rush Gauntlet', needsSaveStore: true, winCondition: 'Defeat sequential multi-phase bosses with limited recovery', escalationCue: 'Each boss introduces faster telegraphed phase-2 patterns' },
  'extraction-expedition': { id: 'extraction-expedition', label: 'Extraction Expedition', needsSaveStore: true, winCondition: 'Scavenge high-value loot and reach extraction beacon alive', escalationCue: 'Deeper zones raise hazard lethality and loot multiplier' },
  'calendar-life-cycle': { id: 'calendar-life-cycle', label: 'Seasonal Calendar Cycle', needsSaveStore: true, winCondition: 'Grow homestead, fulfill seasonal orders, and reach festival milestone', escalationCue: 'Day/season shifts unlock rare crops, weather events, and recipes' },
  'tournament-bracket': { id: 'tournament-bracket', label: 'Tournament Bracket', needsSaveStore: true, winCondition: 'Win quarterfinal, semifinal, and championship matches in sequence', escalationCue: 'Each bracket round raises rival skill and arena complexity' },
  'time-attack-trial': { id: 'time-attack-trial', label: 'Time Attack Trial', needsSaveStore: true, winCondition: 'Beat bronze/silver/gold split targets and personal ghost best', escalationCue: 'Checkpoints and chain boosts reward cleaner racing/platform lines' },
  custom: { id: 'custom', label: 'Custom Progression Loop', needsSaveStore: false, winCondition: 'Custom win/gameover rules defined in DESIGN.md', escalationCue: 'Visible mechanical & visual evolution across 3 minutes' },
};

function makeAudioRecipe(id: AudioStyleId, label: string, sfxPalette: readonly SfxPresetId[]): AudioStyleRecipe {
  const rt = RUNTIME_AUDIO_STYLES[id];
  return { id, label, musicMood: rt.musicMood, bpm: rt.bpm, timbre: rt.timbre, sfxPalette, scaleHz: rt.scaleHz };
}

export const AUDIO_STYLE_RECIPES: Readonly<Record<AudioStyleId, AudioStyleRecipe>> = {
  'arcade-synth': makeAudioRecipe('arcade-synth', 'Arcade Synth', ['shoot', 'hit', 'explosion', 'coin', 'powerup', 'dash', 'alarm']),
  'chiptune-8bit': makeAudioRecipe('chiptune-8bit', '8-Bit Chiptune', ['jump', 'land', 'coin', 'powerup', 'hit', 'victory', 'gameover']),
  'synthwave-retro': makeAudioRecipe('synthwave-retro', 'Synthwave Outrun', ['laser', 'dash', 'explosion', 'powerup', 'alarm', 'uiClick']),
  'lofi-cozy': makeAudioRecipe('lofi-cozy', 'Cozy Lo-Fi', ['woodTap', 'chime', 'pageTurn', 'coin', 'uiHover', 'uiClick']),
  'acoustic-tabletop': makeAudioRecipe('acoustic-tabletop', 'Acoustic Tabletop', ['cardFlip', 'woodTap', 'diceRoll', 'pageTurn', 'chime', 'swordClash']),
  'dark-ambient': makeAudioRecipe('dark-ambient', 'Dark Ambient', ['footstep', 'swordClash', 'alarm', 'hit', 'chime', 'splash']),
  'orchestral-epic': makeAudioRecipe('orchestral-epic', 'Heroic Fantasy', ['swordClash', 'chime', 'footstep', 'powerup', 'victory', 'gameover']),
  'industrial-percussive': makeAudioRecipe('industrial-percussive', 'Industrial Mechanical', ['hit', 'explosion', 'shoot', 'alarm', 'dash', 'land']),
  'minimal-foley': makeAudioRecipe('minimal-foley', 'Minimal Tactile Foley', ['woodTap', 'chime', 'splash', 'footstep', 'uiClick', 'uiHover']),
  'silent-tactile': makeAudioRecipe('silent-tactile', 'No Music (Pure Tactile SFX)', ['woodTap', 'cardFlip', 'chime', 'pageTurn', 'uiClick']),
  'jazz-noir': makeAudioRecipe('jazz-noir', 'Jazz Noir Brush', ['footstep', 'pageTurn', 'woodTap', 'uiClick', 'chime', 'alarm']),
  'baroque-harpsichord': makeAudioRecipe('baroque-harpsichord', 'Baroque Harpsichord', ['swordClash', 'chime', 'pageTurn', 'cardFlip', 'victory', 'gameover']),
  'folk-acoustic': makeAudioRecipe('folk-acoustic', 'Folk Acoustic Pluck', ['woodTap', 'splash', 'coin', 'chime', 'footstep', 'pageTurn']),
  'eastern-pentatonic': makeAudioRecipe('eastern-pentatonic', 'Eastern Pentatonic', ['swordClash', 'chime', 'woodTap', 'dash', 'footstep', 'splash']),
  'tribal-percussive': makeAudioRecipe('tribal-percussive', 'Tribal Percussive', ['hit', 'land', 'dash', 'explosion', 'alarm', 'powerup']),
  'chiptune-16bit-fm': makeAudioRecipe('chiptune-16bit-fm', '16-Bit FM Synth', ['shoot', 'jump', 'coin', 'powerup', 'explosion', 'victory', 'gameover']),
  custom: makeAudioRecipe('custom', 'Custom Soundscape', ['uiClick', 'chime', 'hit', 'victory', 'gameover']),
};

export const PHYSICS_MODEL_RECIPES: Readonly<Record<PhysicsModelId, PhysicsModelRecipe>> = {
  'arcade-kinematic': { id: 'arcade-kinematic', label: 'Arcade Kinematic', primitives: ['normalizeSafe2D', 'overlapCircle2D', 'SpatialHash2D'] },
  'platformer-gravity': { id: 'platformer-gravity', label: 'Platformer Gravity & Coyote', primitives: ['CharacterMover2D', 'Tilemap2D', 'sweepAABB2D'] },
  'topdown-steering': { id: 'topdown-steering', label: 'Top-Down Steering & Separation', primitives: ['normalizeSafe2D', 'SpatialHash2D', 'springStep'] },
  'grid-discrete': { id: 'grid-discrete', label: 'Discrete Square Grid', primitives: ['findPathGrid', 'bfsReachable', 'Tilemap2D'] },
  'hex-tactical': { id: 'hex-tactical', label: 'Axial Hex Grid', primitives: ['findPathHex', 'hexDistance', 'createTurnQueue'] },
  'rigid-bounce': { id: 'rigid-bounce', label: 'Rigid Impulse & Bounce', primitives: ['overlapCircle2D', 'overlapCircleAABB2D', 'sweepAABB2D'] },
  'vehicle-drift': { id: 'vehicle-drift', label: 'Vehicle Drift & Traction', primitives: ['normalizeSafe3D', 'Heightfield3D', 'springStep'] },
  'flight-6dof': { id: 'flight-6dof', label: '3D Flight & Spatial Pursuit', primitives: ['normalizeSafe3D', 'overlapCapsuleSphere3D', 'raycastAABB3D'] },
  'turn-state-machine': { id: 'turn-state-machine', label: 'Deterministic Turn Pipeline', primitives: ['createTurnQueue', 'createFsm'] },
  'card-rule-engine': { id: 'card-rule-engine', label: 'Deck & Rule Resolution', primitives: ['createDeck', 'draftWeightedUnique', 'createFsm'] },
  'fighting-frame-data': { id: 'fighting-frame-data', label: 'Fighting Frame Data & Hitboxes', primitives: ['createFsm', 'overlapAABB2D', 'createJuice'] },
  'pinball-elastic': { id: 'pinball-elastic', label: 'Pinball Elastic Flippers & Bumpers', primitives: ['overlapCircle2D', 'overlapCircleAABB2D', 'sweepAABB2D'] },
  'ballistic-trajectory': { id: 'ballistic-trajectory', label: 'Ballistic Arc & Wind Trajectory', primitives: ['normalizeSafe2D', 'overlapCircle2D', 'createJuice'] },
  'belt-graph-flow': { id: 'belt-graph-flow', label: 'Conveyor Belt & Graph Flow', primitives: ['findPathGrid', 'createRegistry', 'SpatialHash2D'] },
  'fluid-buoyancy': { id: 'fluid-buoyancy', label: 'Buoyancy, Current & Line Tension', primitives: ['springStep', 'normalizeSafe2D', 'createJuice'] },
  'cellular-automata': { id: 'cellular-automata', label: 'Falling-Sand & Cellular Automata', primitives: ['Tilemap2D', 'createRng', 'SpatialHash2D'] },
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
  'local-split-screen': { id: 'local-split-screen', label: 'Local Split-Screen 2P', supportsMultiplayer: true, botRole: 'Dual-viewport P1 verification bot + P2 rival/partner AI' },
  'local-versus-couch': { id: 'local-versus-couch', label: 'Local Couch Versus (2-4P)', supportsMultiplayer: true, botRole: 'Multi-seat arena AI + automated P1 verification bot' },
  'party-squad-ai': { id: 'party-squad-ai', label: 'Player + AI Squad Party', supportsMultiplayer: false, botRole: 'Autonomous companion AI squad + P1 verification bot' },
  custom: { id: 'custom', label: 'Custom Player Structure', supportsMultiplayer: false, botRole: 'Automated verification bot via botInput' },
};

export const DIFFICULTY_CURVE_RECIPES: Readonly<Record<DifficultyCurveId, DifficultyCurveRecipe>> = {
  'relaxed-cozy': { id: 'relaxed-cozy', label: 'Relaxed Cozy', telegraphMinSec: 0.85, hurtboxScale: 0.72, allowUndo: true, pacingNote: 'Gentle onboarding, forgiving timers, zero sudden spikes' },
  'steady-ramp': { id: 'steady-ramp', label: 'Steady Studio Ramp', telegraphMinSec: 0.65, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Classic 3-minute wave/stage escalation with clear recovery breaths' },
  'arcade-steep': { id: 'arcade-steep', label: 'Arcade Steep', telegraphMinSec: 0.55, hurtboxScale: 0.76, allowUndo: false, pacingNote: 'High-tempo score-chasing pressure ramping every 20-30s' },
  'punishing-precision': { id: 'punishing-precision', label: 'Punishing Precision', telegraphMinSec: 0.50, hurtboxScale: 0.75, allowUndo: false, pacingNote: 'Lethal telegraphed patterns with instant zero-latency retries' },
  'adaptive-dynamic': { id: 'adaptive-dynamic', label: 'Adaptive Director', telegraphMinSec: 0.60, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Deterministic intensity director scales spawns to player momentum' },
  'sandbox-peaceful': { id: 'sandbox-peaceful', label: 'Sandbox Peaceful', telegraphMinSec: 0.80, hurtboxScale: 0.75, allowUndo: true, pacingNote: 'Zero fail-state stress; focus on mastery, creativity, and score goals' },
  'ascension-tiered': { id: 'ascension-tiered', label: 'Ascension Heat Tiers', telegraphMinSec: 0.58, hurtboxScale: 0.76, allowUndo: false, pacingNote: 'Stackable opt-in heat modifiers unlock after each clear' },
  'fair-puzzle-par': { id: 'fair-puzzle-par', label: 'Fair Puzzle Par Mastery', telegraphMinSec: 0.85, hurtboxScale: 0.8, allowUndo: true, pacingNote: 'Solvable boards with optional par-move gold star challenges' },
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
  'metroidvania-interconnected': { id: 'metroidvania-interconnected', label: 'Interconnected Ability-Gated Map', primitives: ['Tilemap2D', 'createRegistry', 'createSaveStore'], structureNote: 'Looping biome sectors unlocked via traversal abilities and shortcuts' },
  'overworld-plus-encounters': { id: 'overworld-plus-encounters', label: 'Overworld + Tactical Encounters', primitives: ['findPathGrid', 'createRegistry', 'createFsm'], structureNote: 'Explorable overworld transitioning into focused combat/event scenes' },
  'procedural-track-spline': { id: 'procedural-track-spline', label: 'Procedural Track / Rail Spline', primitives: ['createRng', 'Pool'], structureNote: 'Deterministic spline circuit or rail corridor with landmark gates' },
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
  'typewriter-dossier': { id: 'typewriter-dossier', label: 'Noir Typewriter Dossier', layoutCue: 'Manila case tabs, stamped evidence tags, and typewriter monospace', borderTreatment: 'Paper-clipped card stock with red ink rubber-stamp accents' },
  'comic-speech': { id: 'comic-speech', label: 'Comic Panel & Callouts', layoutCue: 'Angled caption boxes, halftone health meters, and kinetic SFX bursts', borderTreatment: 'Heavy 2.5px ink borders with hard offset drop shadows' },
  'rpg-spellbook': { id: 'rpg-spellbook', label: 'RPG Party & Spellbook Bar', layoutCue: 'Bottom party portraits, MP/HP bars, and hotbar skill medallions', borderTreatment: 'Filigree metallic corners over deep velvet/parchment trays' },
  'broadcast-scoreboard': { id: 'broadcast-scoreboard', label: 'Sports Broadcast Scorebug', layoutCue: 'Top-center TV match clock, team crests, and lap/split ticker', borderTreatment: 'Skewed broadcast chyron bars with bold tabular numerals' },
  'crt-terminal': { id: 'crt-terminal', label: 'Phosphor CRT Terminal', layoutCue: 'Monospace command readouts, bracketed meters, and scanline status bar', borderTreatment: 'Phosphor hairline frame with subtle corner telemetry ticks' },
  custom: { id: 'custom', label: 'Custom World-Themed HUD', layoutCue: 'Bespoke mountHud tailored to the game fiction', borderTreatment: 'Matched to meta.artStyle CSS variables' },
};

function makeToneRecipe(id: ToneId, label: string, copyVoice: string): ToneRecipe {
  return { id, label, juiceScale: RUNTIME_TONE_SCALES[id], copyVoice };
}

export const TONE_RECIPES: Readonly<Record<ToneId, ToneRecipe>> = {
  'heroic-epic': makeToneRecipe('heroic-epic', 'Heroic & Epic', 'Bold mythic callouts and triumphant victory fanfare'),
  'cozy-wholesome': makeToneRecipe('cozy-wholesome', 'Cozy & Wholesome', 'Warm, gentle encouragement with soft bouncy feedback'),
  'tense-suspense': makeToneRecipe('tense-suspense', 'Tense & Atmospheric', 'Sparse, ominous alerts and restrained high-contrast cues'),
  'whimsical-playful': makeToneRecipe('whimsical-playful', 'Whimsical & Playful', 'Cheerful squash-stretch energy and witty milestone popups'),
  'gritty-tactical': makeToneRecipe('gritty-tactical', 'Gritty & Tactical', 'Crisp military/command brevity with exact numerical telemetry'),
  'melancholic-poetic': makeToneRecipe('melancholic-poetic', 'Melancholic & Poetic', 'Evocative, unhurried phrasing with lingering harmonic resonance'),
  'arcade-kinetic': makeToneRecipe('arcade-kinetic', 'Arcade Kinetic', 'Punchy combo callouts, hitstop impact, and crisp score multipliers'),
  'satirical-absurd': makeToneRecipe('satirical-absurd', 'Satirical & Absurd', 'Deadpan comedic quips, exaggerated physics gags, and sly parody'),
  'cerebral-clinical': makeToneRecipe('cerebral-clinical', 'Cerebral & Clinical', 'Clean analytical feedback, sparse minimalist cues, and crisp precision'),
  'campy-pulp': makeToneRecipe('campy-pulp', 'Campy Pulp Adventure', 'Dramatic B-movie exclamation banners and flamboyant comic flair'),
  custom: makeToneRecipe('custom', 'Custom Narrative Tone', 'Bespoke voice and feedback pacing defined in DESIGN.md'),
};

function makeLightingRecipe(id: LightingMoodId, label: string): LightingMoodRecipe {
  return { id, label, ...RUNTIME_LIGHTING_MOODS[id] };
}

export const LIGHTING_MOOD_RECIPES: Readonly<Record<LightingMoodId, LightingMoodRecipe>> = {
  'golden-hour': makeLightingRecipe('golden-hour', 'Golden Hour Amber'),
  'noir-chiaroscuro': makeLightingRecipe('noir-chiaroscuro', 'Noir Chiaroscuro'),
  'overcast-mist': makeLightingRecipe('overcast-mist', 'Overcast Diffused Mist'),
  'neon-night': makeLightingRecipe('neon-night', 'Neon Rain Night'),
  'candlelit-warm': makeLightingRecipe('candlelit-warm', 'Candlelit Hearth Warmth'),
  'harsh-desert': makeLightingRecipe('harsh-desert', 'Harsh Sunlit Desert'),
  'abyssal-biolum': makeLightingRecipe('abyssal-biolum', 'Abyssal Bioluminescence'),
  'moonlit-silver': makeLightingRecipe('moonlit-silver', 'Moonlit Silver Dusk'),
  'storm-electric': makeLightingRecipe('storm-electric', 'Electric Storm Squall'),
  'dawn-pastel': makeLightingRecipe('dawn-pastel', 'Soft Pastel Dawn'),
  'studio-flat': makeLightingRecipe('studio-flat', 'Clean Flat Studio'),
  custom: makeLightingRecipe('custom', 'Custom Lighting Mood'),
};

function makeMetaRecipe(id: MetaProgressionId, label: string, replayHook: string): MetaProgressionRecipe {
  return { id, label, ...RUNTIME_META_DEFAULTS[id], replayHook };
}

export const META_PROGRESSION_RECIPES: Readonly<Record<MetaProgressionId, MetaProgressionRecipe>> = {
  'score-only': makeMetaRecipe('score-only', 'Pure Arcade Score Chase', 'Beat personal high score and combo rank with clean arcade resets'),
  'star-rating-mastery': makeMetaRecipe('star-rating-mastery', '3-Star Stage Mastery', 'Replay stages to earn all stars, par moves, and gold split medals'),
  'meta-currency-shop': makeMetaRecipe('meta-currency-shop', 'Persistent Upgrade Shop', 'Bank run shards between attempts to unlock permanent gear & perks'),
  'unlock-codex': makeMetaRecipe('unlock-codex', 'Discovery Codex & Compendium', 'Catalog rare creatures, relics, recipes, or fish across sessions'),
  'skill-tree-rpg': makeMetaRecipe('skill-tree-rpg', 'XP & Skill Tree Growth', 'Level up attributes and specialize build branches across encounters'),
  'ability-gate-keys': makeMetaRecipe('ability-gate-keys', 'Ability Gates & Key Relics', 'Acquire traversal relics that open secret rooms and shortcut loops'),
  'branching-endings': makeMetaRecipe('branching-endings', 'Branching Story Endings', 'Replay chapters with new choices to uncover alternate routes & clues'),
  'prestige-reset': makeMetaRecipe('prestige-reset', 'Prestige Ascension Loop', 'Reset economy milestones for compounding permanent prestige multipliers'),
  custom: makeMetaRecipe('custom', 'Custom Meta-Progression', 'Bespoke cross-session persistence defined in DESIGN.md'),
};

const SETTING_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(SETTING_IDS);
const LOOP_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(LOOP_STYLE_IDS);
const PHYSICS_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PHYSICS_MODEL_IDS);
const PLAYER_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(PLAYER_MODE_IDS);
const DIFFICULTY_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(DIFFICULTY_CURVE_IDS);
const WORLDGEN_SET: ReadonlySet<string> = /*#__PURE__*/ new Set(WORLD_GEN_IDS);

export function isSettingId(v: string | undefined | null): v is SettingId { return typeof v === 'string' && SETTING_SET.has(v); }
export function isLoopStyleId(v: string | undefined | null): v is LoopStyleId { return typeof v === 'string' && LOOP_SET.has(v); }
export function isPhysicsModelId(v: string | undefined | null): v is PhysicsModelId { return typeof v === 'string' && PHYSICS_SET.has(v); }
export function isPlayerModeId(v: string | undefined | null): v is PlayerModeId { return typeof v === 'string' && PLAYER_SET.has(v); }
export function isDifficultyCurveId(v: string | undefined | null): v is DifficultyCurveId { return typeof v === 'string' && DIFFICULTY_SET.has(v); }
export function isWorldGenId(v: string | undefined | null): v is WorldGenId { return typeof v === 'string' && WORLDGEN_SET.has(v); }

export function getAudioStyleRecipe(audioStyle?: AudioStyleId | string | null): AudioStyleRecipe {
  return isAudioStyleId(audioStyle) ? AUDIO_STYLE_RECIPES[audioStyle] : AUDIO_STYLE_RECIPES.custom;
}
export function getHudStyleRecipe(hudStyle?: HudStyleId | string | null): HudStyleRecipe {
  return isHudStyleId(hudStyle) ? HUD_STYLE_RECIPES[hudStyle] : HUD_STYLE_RECIPES.custom;
}
export function getToneRecipe(tone?: ToneId | string | null): ToneRecipe {
  return isToneId(tone) ? TONE_RECIPES[tone] : TONE_RECIPES.custom;
}
export function getLightingMoodRecipe(mood?: LightingMoodId | string | null): LightingMoodRecipe {
  return isLightingMoodId(mood) ? LIGHTING_MOOD_RECIPES[mood] : LIGHTING_MOOD_RECIPES.custom;
}
export function getMetaProgressionRecipe(meta?: MetaProgressionId | string | null): MetaProgressionRecipe {
  return isMetaProgressionId(meta) ? META_PROGRESSION_RECIPES[meta] : META_PROGRESSION_RECIPES.custom;
}

const GENRE_DEFAULT_SETTING: Readonly<Record<GenreId, SettingId>> = {
  'action-survivor': 'cyberpunk-metro', 'shmup-bullet-hell': 'sci-fi-space', 'brawler-beatemup': 'modern-urban',
  'platformer-metroidvania': 'high-fantasy', 'endless-runner': 'modern-urban', 'puzzle-match-logic': 'cozy-pastoral',
  'word-trivia': 'abstract-geometric', 'card-deckbuilder': 'high-fantasy', 'board-tabletop': 'historical-ancient',
  'tower-defense': 'steampunk-clockwork', 'tactical-srpg': 'high-fantasy', 'rts-4x': 'sci-fi-space',
  'physics-contraption': 'steampunk-clockwork', 'city-base-builder': 'cozy-pastoral', 'tycoon-idle': 'cozy-pastoral',
  'topdown-rpg-roguelike': 'high-fantasy', 'visual-novel-narrative': 'mythic-eastern', 'racing-driving': 'cyberpunk-metro',
  'flight-space-sim': 'sci-fi-space', 'fps-tps-shooter': 'post-apocalyptic', 'rhythm-music': 'cyberpunk-metro',
  'sports-arcade': 'modern-urban', 'sandbox-creative': 'cozy-pastoral', 'horror-stealth': 'horror-eldritch',
  'fighting-duel': 'mythic-eastern', 'auto-battler': 'sci-fi-space', 'survival-crafting': 'post-apocalyptic',
  'mystery-detective': 'noir-detective-1940s', 'arcade-pinball-breaker': 'cyberpunk-metro',
  'factory-automation': 'steampunk-clockwork', 'farming-life-sim': 'solarpunk-botanical',
  'cooking-time-mgmt': 'cozy-pastoral', 'creature-collector': 'high-fantasy', 'escape-room-adventure': 'noir-detective-1940s',
  'dungeon-crawler-fp': 'dark-medieval', 'rail-shooter': 'sci-fi-space', 'action-rpg-soulslike': 'dark-medieval',
  'mech-vehicular-combat': 'post-apocalyptic', 'party-minigame': 'modern-urban', 'fishing-foraging-cozy': 'cozy-pastoral',
  'casino-dice-roguelike': 'noir-detective-1940s', 'turn-based-jrpg': 'high-fantasy', 'artillery-trajectory': 'western-frontier',
  custom: 'custom',
};

const GENRE_DEFAULT_LOOP: Readonly<Record<GenreId, LoopStyleId>> = {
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
  'factory-automation': 'open-sandbox',
  'farming-life-sim': 'calendar-life-cycle', 'cooking-time-mgmt': 'stage-campaign', 'creature-collector': 'stage-campaign',
  'escape-room-adventure': 'puzzle-pack', 'dungeon-crawler-fp': 'roguelike-run', 'rail-shooter': 'stage-campaign',
  'action-rpg-soulslike': 'boss-rush', 'mech-vehicular-combat': 'wave-survival', 'party-minigame': 'tournament-bracket',
  'fishing-foraging-cozy': 'calendar-life-cycle', 'casino-dice-roguelike': 'roguelike-run', 'turn-based-jrpg': 'stage-campaign',
  'artillery-trajectory': 'match-versus', custom: 'custom',
};

const ART_DEFAULT_AUDIO: Partial<Record<ArtStyleId, AudioStyleId>> = {
  'neon-cyber': 'synthwave-retro', 'sunny-stylized': 'chiptune-8bit', 'retro-crt': 'chiptune-8bit',
  'tactical-clean': 'arcade-synth', 'orbital-hdr': 'synthwave-retro', 'pixel-8bit': 'chiptune-8bit',
  'pixel-16bit': 'chiptune-16bit-fm', 'hand-painted-parchment': 'acoustic-tabletop', 'watercolor-storybook': 'lofi-cozy',
  'ink-cel-manga': 'orchestral-epic', 'dark-gothic': 'dark-ambient', 'cozy-pastel': 'lofi-cozy',
  'tabletop-wood': 'acoustic-tabletop', 'noir-monochrome': 'dark-ambient', 'synthwave-vapor': 'synthwave-retro',
  'voxel-blocky': 'chiptune-8bit', 'lowpoly-clay': 'lofi-cozy', 'sci-fi-industrial': 'industrial-percussive',
  'isometric-diorama': 'acoustic-tabletop', 'minimalist-bauhaus': 'minimal-foley',
  'ukiyo-woodblock': 'eastern-pentatonic', 'papercraft-origami': 'lofi-cozy', 'stained-glass': 'baroque-harpsichord',
  'monochrome-1bit': 'minimal-foley', 'retro-gb-4shade': 'chiptune-8bit', 'lowpoly-ps1': 'chiptune-16bit-fm',
  'comic-halftone': 'arcade-synth', 'rubberhose-1930s': 'jazz-noir', 'sumi-e-wash': 'eastern-pentatonic',
  'art-deco-gilded': 'jazz-noir', 'blueprint-schematic': 'minimal-foley', 'chalkboard-sketch': 'lofi-cozy',
  'bioluminescent-abyss': 'dark-ambient', 'botanical-herbarium': 'folk-acoustic', 'embroidered-textile': 'folk-acoustic',
  'mosaic-byzantine': 'baroque-harpsichord', 'steampunk-brass': 'baroque-harpsichord', 'analog-vhs': 'synthwave-retro',
};

export function inferSettingForGenre(genre: GenreId): SettingId { return GENRE_DEFAULT_SETTING[genre]; }
export function inferLoopForGenre(genre: GenreId): LoopStyleId { return GENRE_DEFAULT_LOOP[genre]; }
export function inferAudioForArtAndSetting(art: ArtStyleId, setting: SettingId): AudioStyleId {
  return ART_DEFAULT_AUDIO[art] ?? SETTING_RECIPES[setting].defaultAudioStyle;
}

export function inferPhysicsForGenreAndPlay(genre: GenreId, play: PlayStyleId): PhysicsModelId {
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike') return 'card-rule-engine';
  if (genre === 'flight-space-sim') return 'flight-6dof';
  if (genre === 'racing-driving') return 'vehicle-drift';
  if (genre === 'factory-automation') return 'belt-graph-flow';
  if (genre === 'artillery-trajectory') return 'ballistic-trajectory';
  if (genre === 'arcade-pinball-breaker') return 'pinball-elastic';
  if (genre === 'fishing-foraging-cozy') return 'fluid-buoyancy';
  if (genre === 'fighting-duel' && play === 'fighting-command') return 'fighting-frame-data';
  if (genre === 'tactical-srpg' || genre === 'board-tabletop') return 'hex-tactical';
  if (genre === 'physics-contraption' || genre === 'sports-arcade') return 'rigid-bounce';
  if (genre === 'visual-novel-narrative' || genre === 'tycoon-idle' || genre === 'word-trivia' || genre === 'mystery-detective' || genre === 'escape-room-adventure') return 'none';
  if (play === 'precision-platformer') return 'platformer-gravity';
  if (play === 'fighting-command') return 'fighting-frame-data';
  if (play === 'grid-step-turn') return 'grid-discrete';
  if (play === 'turn-based') return 'turn-state-machine';
  if (play === 'pointer-tactile' || play === 'realtime-with-pause') return 'grid-discrete';
  if (play === 'twin-stick-aim') return 'topdown-steering';
  if (genre === 'custom') return 'custom';
  return 'arcade-kinematic';
}

export function inferPlayerModeForGenre(genre: GenreId, loop: LoopStyleId): PlayerModeId {
  if (genre === 'party-minigame') return 'local-versus-couch';
  if (genre === 'turn-based-jrpg' || genre === 'creature-collector') return 'party-squad-ai';
  if (genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'board-tabletop' || genre === 'rts-4x' || genre === 'artillery-trajectory') return 'vs-ai-duel';
  if (loop === 'time-attack-trial' || loop === 'daily-challenge') return 'async-leaderboard';
  if (loop === 'endless-score-chase') return 'solo-endless';
  if (genre === 'custom') return 'custom';
  return 'solo-campaign';
}

export function inferDifficultyForGenreAndLoop(genre: GenreId, loop: LoopStyleId): DifficultyCurveId {
  if (genre === 'sandbox-creative' || genre === 'visual-novel-narrative' || genre === 'tycoon-idle' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy') return 'sandbox-peaceful';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'escape-room-adventure') return 'fair-puzzle-par';
  if (genre === 'city-base-builder' || genre === 'factory-automation') return 'relaxed-cozy';
  if (genre === 'shmup-bullet-hell' || genre === 'fighting-duel' || genre === 'rhythm-music' || genre === 'action-rpg-soulslike') return 'punishing-precision';
  if (loop === 'roguelike-run' && (genre === 'casino-dice-roguelike' || genre === 'auto-battler')) return 'ascension-tiered';
  if (loop === 'endless-score-chase' || loop === 'wave-survival') return 'arcade-steep';
  if (genre === 'custom') return 'custom';
  return 'steady-ramp';
}

export function inferWorldGenForGenreAndLoop(genre: GenreId, loop: LoopStyleId): WorldGenId {
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike') return 'branching-nodes';
  if (genre === 'topdown-rpg-roguelike' || genre === 'dungeon-crawler-fp') return 'procedural-rooms';
  if (genre === 'creature-collector' || genre === 'turn-based-jrpg') return 'overworld-plus-encounters';
  if (genre === 'racing-driving' || genre === 'rail-shooter') return 'procedural-track-spline';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'board-tabletop') return 'board-seeded';
  if (genre === 'sandbox-creative' || genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'farming-life-sim') return 'open-chunked';
  if (genre === 'action-survivor' || genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'party-minigame') return 'arena-single';
  if (loop === 'endless-score-chase') return 'procedural-endless';
  if (genre === 'custom') return 'custom';
  return 'authored-levels';
}

export function inferHudStyleForArtAndGenre(art: ArtStyleId, genre: GenreId): HudStyleId {
  if (art === 'retro-crt' || art === 'analog-vhs' || art === 'blueprint-schematic') return 'crt-terminal';
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'monochrome-1bit' || art === 'retro-gb-4shade') return 'pixel-frame';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s') return 'comic-speech';
  if (genre === 'mystery-detective' || genre === 'escape-room-adventure') return 'typewriter-dossier';
  if (genre === 'sports-arcade' || genre === 'racing-driving') return 'broadcast-scoreboard';
  if (genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'creature-collector') return 'rpg-spellbook';
  if (art === 'hand-painted-parchment' || art === 'dark-gothic' || art === 'sumi-e-wash') return 'parchment-ribbon';
  if (art === 'watercolor-storybook' || art === 'cozy-pastel' || art === 'botanical-herbarium' || art === 'embroidered-textile') return 'storybook-banner';
  if (art === 'minimalist-bauhaus' || art === 'noir-monochrome') return 'minimal-floating';
  if (art === 'orbital-hdr' || art === 'sci-fi-industrial' || genre === 'flight-space-sim' || genre === 'fps-tps-shooter' || genre === 'mech-vehicular-combat') return 'cockpit-mfd';
  if (genre === 'tower-defense' || genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'board-tabletop' || genre === 'factory-automation') return 'tactical-bezel';
  if (genre === 'custom') return 'custom';
  return 'arcade-marquee';
}

export function inferToneForSettingAndArt(setting: SettingId, art: ArtStyleId): ToneId {
  if (setting === 'horror-eldritch' || setting === 'dark-medieval' || setting === 'noir-detective-1940s' || art === 'dark-gothic' || art === 'noir-monochrome' || art === 'analog-vhs') return 'tense-suspense';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel' || art === 'watercolor-storybook' || art === 'embroidered-textile') return 'cozy-wholesome';
  if (setting === 'post-apocalyptic' || art === 'tactical-clean' || art === 'sci-fi-industrial') return 'gritty-tactical';
  if (art === 'blueprint-schematic' || art === 'minimalist-bauhaus') return 'cerebral-clinical';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s') return 'campy-pulp';
  if (setting === 'high-fantasy' || setting === 'mythic-eastern' || art === 'ink-cel-manga') return 'heroic-epic';
  if (setting === 'underwater-abyss' || setting === 'arctic-expedition' || setting === 'dreamcore-surreal' || art === 'sumi-e-wash') return 'melancholic-poetic';
  if (art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'voxel-blocky') return 'whimsical-playful';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'arcade-kinetic';
}

export function inferLightingMoodForSettingAndArt(setting: SettingId, art: ArtStyleId): LightingMoodId {
  if (art === 'bioluminescent-abyss' || setting === 'underwater-abyss') return 'abyssal-biolum';
  if (art === 'noir-monochrome' || art === 'monochrome-1bit' || setting === 'noir-detective-1940s') return 'noir-chiaroscuro';
  if (art === 'neon-cyber' || art === 'synthwave-vapor' || setting === 'cyberpunk-metro') return 'neon-night';
  if (art === 'dark-gothic' || art === 'steampunk-brass' || setting === 'dark-medieval') return 'candlelit-warm';
  if (art === 'minimalist-bauhaus' || art === 'blueprint-schematic' || art === 'chalkboard-sketch') return 'studio-flat';
  if (setting === 'western-frontier' || setting === 'post-apocalyptic' || art === 'mosaic-byzantine') return 'harsh-desert';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel') return 'dawn-pastel';
  if (setting === 'arctic-expedition' || setting === 'horror-eldritch' || art === 'sumi-e-wash') return 'overcast-mist';
  if (setting === 'sci-fi-space' || art === 'orbital-hdr') return 'moonlit-silver';
  if (setting === 'high-fantasy' || setting === 'pirate-maritime' || art === 'sunny-stylized' || art === 'lowpoly-clay') return 'golden-hour';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'golden-hour';
}

export function inferMetaProgressionForGenreAndLoop(genre: GenreId, loop: LoopStyleId): MetaProgressionId {
  if (loop === 'idle-prestige' || genre === 'tycoon-idle') return 'prestige-reset';
  if (loop === 'narrative-chapters' || genre === 'visual-novel-narrative' || genre === 'mystery-detective') return 'branching-endings';
  if (genre === 'platformer-metroidvania' || genre === 'escape-room-adventure') return 'ability-gate-keys';
  if (genre === 'turn-based-jrpg' || genre === 'action-rpg-soulslike' || genre === 'tactical-srpg') return 'skill-tree-rpg';
  if (genre === 'creature-collector' || genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim') return 'unlock-codex';
  if (loop === 'roguelike-run' || loop === 'extraction-expedition') return 'meta-currency-shop';
  if (loop === 'puzzle-pack' || loop === 'stage-campaign' || loop === 'time-attack-trial') return 'star-rating-mastery';
  if (loop === 'endless-score-chase' || loop === 'daily-challenge' || loop === 'match-versus') return 'score-only';
  if (genre === 'custom') return 'custom';
  return 'meta-currency-shop';
}
