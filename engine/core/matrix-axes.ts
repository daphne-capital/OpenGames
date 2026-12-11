/**
 * Extended Orthogonal Game Matrix Axes (Axes 6-12; Axes 13-16 in `matrix-axes-ext.ts`,
 * Axes 17-24 in `matrix-axes-adv.ts`, Axes 25-36 in `matrix-axes-ops.ts`):
 * - Axis 6: Setting / World Universe (`SETTING_IDS`, 58 universes)
 * - Axis 7: Progression / Session Loop (`LOOP_STYLE_IDS`, 35 loops)
 * - Axis 8: Audio & Soundscape Direction (`AUDIO_STYLE_IDS`, 45 soundscapes)
 * - Axis 9: Physics & Simulation Model (`PHYSICS_MODEL_IDS`, 37 models)
 * - Axis 10: Player Structure (`PLAYER_MODE_IDS`, 19 modes)
 * - Axis 11: Difficulty & Pacing Curve (`DIFFICULTY_CURVE_IDS`, 18 curves)
 * - Axis 12: World Generation & Structure (`WORLD_GEN_IDS`, 24 structures)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId, PlayStyleId } from './genre-catalog.ts';
import { AUDIO_STYLE_IDS, RUNTIME_AUDIO_STYLES, isAudioStyleId, type AudioStyleId } from './runtime-recipes.ts';
import type { MusicMoodId, MusicTimbreId, SfxPresetId } from './types.ts';

export { AUDIO_STYLE_IDS, isAudioStyleId, type AudioStyleId };

export const SETTING_IDS = [
  'sci-fi-space', 'cyberpunk-metro', 'high-fantasy', 'dark-medieval', 'modern-urban', 'post-apocalyptic', 'historical-ancient', 'steampunk-clockwork',
  'cozy-pastoral', 'underwater-abyss', 'microscopic-bio', 'mythic-eastern', 'western-frontier', 'horror-eldritch', 'abstract-geometric', 'pirate-maritime',
  'noir-detective-1940s', 'solarpunk-botanical', 'prehistoric-primal', 'arctic-expedition', 'dreamcore-surreal', 'feudal-edo-japan', 'ancient-egypt-desert', 'mythic-olympus',
  'suburban-1990s-nostalgia', 'alpine-mountain-peak', 'floating-sky-islands', 'biopunk-organic', 'miniature-backyard-insects', 'victorian-london-fog', 'aztec-mesoamerican', 'arabian-desert-bazaar',
  'retro-1970s-space-age', 'deep-cave-crystalline', 'volcanic-forge-citadel', 'haunted-mansion-estate', 'cozy-train-express', 'zen-kyoto-garden', 'roman-colosseum-arena', 'retro-1980s-mall',
  'subterranean-mine-shaft', 'safari-savanna-reserve', 'airspace-control-tower', 'clockwork-observatory', 'coral-lagoon-atoll', 'mayan-jungle-temple', 'ancient-greece-aegean', 'nordic-fjord-longhouse',
  'persian-palace-courtyard', 'busy-metro-hospital', 'harbor-ferry-archipelago',
  'bamboo-mountain-dojo', 'coral-reef-kingdom', 'neon-arcade-1980s', 'volcanic-obsidian-caldera', 'orbital-ring-megastructure', 'cozy-lighthouse-coast',
  'custom',
] as const;
export type SettingId = (typeof SETTING_IDS)[number];

export const LOOP_STYLE_IDS = [
  'endless-score-chase', 'wave-survival', 'roguelike-run', 'stage-campaign', 'puzzle-pack', 'match-versus', 'open-sandbox', 'narrative-chapters',
  'daily-challenge', 'idle-prestige', 'boss-rush', 'extraction-expedition', 'calendar-life-cycle', 'tournament-bracket', 'time-attack-trial', 'heist-plan-execute',
  'mystery-case-deduction', 'draft-then-autobattle', 'procedural-expedition-map', 'contract-gig-board', 'courtroom-trial-arc', 'delivery-shift-rush', 'breeding-generation-cycle', 'trade-route-arbitrage',
  'sonar-hunt-evade', 'time-loop-reset-knowledge', 'dig-upgrade-descend', 'photo-album-expedition', 'merge-tier-ascension', 'arena-gladiator-season', 'triage-shift-survival', 'forensics-lab-case',
  'fold-par-blueprint', 'dj-crowd-hype-set', 'custom',
] as const;
export type LoopStyleId = (typeof LOOP_STYLE_IDS)[number];

export const PHYSICS_MODEL_IDS = [
  'arcade-kinematic', 'platformer-gravity', 'topdown-steering', 'grid-discrete', 'hex-tactical', 'rigid-bounce', 'vehicle-drift', 'flight-6dof',
  'turn-state-machine', 'card-rule-engine', 'fighting-frame-data', 'pinball-elastic', 'ballistic-trajectory', 'belt-graph-flow', 'fluid-buoyancy', 'cellular-automata',
  'golf-putting-friction', 'grapple-pendulum', 'orbital-gravity-wells', 'buoyant-ship-sailing', 'cloth-rope-verlet', 'structural-truss-stress', 'submarine-buoyancy-sonar', 'rail-track-spline',
  'momentum-parkour-wallrun', 'liquid-alchemy-pour', 'gravity-inversion-2d', 'optics-ray-reflection', 'ice-zero-friction-slide', 'buoyant-balloon-wind', 'crowd-flow-field', 'domino-rigid-cascade',
  'arrow-wind-ballistics', 'origami-hinge-fold', 'ferry-wake-buoyancy', 'none', 'custom',
] as const;
export type PhysicsModelId = (typeof PHYSICS_MODEL_IDS)[number];

export const PLAYER_MODE_IDS = [
  'solo-endless', 'solo-campaign', 'vs-ai-duel', 'local-hotseat', 'local-coop-split', 'async-leaderboard', 'local-split-screen', 'local-versus-couch',
  'party-squad-ai', 'one-vs-many-boss', 'asymmetric-coop-roles', 'battle-royale-ffa', 'coop-shared-screen-4p', 'turn-based-pbem-async', 'spectator-god-sim', 'coop-couch-2p-tether',
  'relay-tag-team', 'twitch-crowd-poll-sim', 'custom',
] as const;
export type PlayerModeId = (typeof PLAYER_MODE_IDS)[number];

export const DIFFICULTY_CURVE_IDS = [
  'relaxed-cozy', 'steady-ramp', 'arcade-steep', 'punishing-precision', 'adaptive-dynamic', 'sandbox-peaceful', 'ascension-tiered', 'fair-puzzle-par',
  'rubber-band-arcade', 'puzzle-hint-graduated', 'risk-reward-greed', 'director-intensity-wave', 'roguelike-curse-pacts', 'iron-puzzle-no-hints', 'knowledge-gated-metroidbrainia', 'escalating-traffic-jam',
  'cozy-self-paced-goals', 'custom',
] as const;
export type DifficultyCurveId = (typeof DIFFICULTY_CURVE_IDS)[number];

export const WORLD_GEN_IDS = [
  'authored-levels', 'procedural-rooms', 'procedural-endless', 'open-chunked', 'arena-single', 'board-seeded', 'branching-nodes', 'metroidvania-interconnected',
  'overworld-plus-encounters', 'procedural-track-spline', 'island-archipelago', 'vertical-tower-floors', 'solar-system-sectors', 'infinite-chunk-biome', 'cave-cellular-automata', 'railway-network-graph',
  'star-lane-trade-web', 'dungeon-bsp-rooms', 'layered-dig-strata', 'mineral-vein-strata', 'circuit-logic-board', 'savanna-biome-zones', 'airway-corridor-hubs', 'custom',
] as const;
export type WorldGenId = (typeof WORLD_GEN_IDS)[number];

export interface SettingRecipe {
  readonly id: SettingId; readonly label: string; readonly defaultArtStyle: ArtStyleId;
  readonly defaultAudioStyle: AudioStyleId; readonly propVocabulary: readonly string[]; readonly lightingCue: string;
}
export interface LoopStyleRecipe {
  readonly id: LoopStyleId; readonly label: string; readonly needsSaveStore: boolean;
  readonly winCondition: string; readonly escalationCue: string;
}
export interface AudioStyleRecipe {
  readonly id: AudioStyleId; readonly label: string; readonly musicMood: MusicMoodId; readonly bpm: number;
  readonly timbre: MusicTimbreId; readonly sfxPalette: readonly SfxPresetId[]; readonly scaleHz: readonly number[];
}
export interface PhysicsModelRecipe { readonly id: PhysicsModelId; readonly label: string; readonly primitives: readonly string[]; }
export interface PlayerModeRecipe { readonly id: PlayerModeId; readonly label: string; readonly supportsMultiplayer: boolean; readonly botRole: string; }
export interface DifficultyCurveRecipe {
  readonly id: DifficultyCurveId; readonly label: string; readonly telegraphMinSec: number;
  readonly hurtboxScale: number; readonly allowUndo: boolean; readonly pacingNote: string;
}
export interface WorldGenRecipe {
  readonly id: WorldGenId; readonly label: string; readonly primitives: readonly string[]; readonly structureNote: string;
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
  'feudal-edo-japan': { id: 'feudal-edo-japan', label: 'Feudal Edo Japan', defaultArtStyle: 'ukiyo-woodblock', defaultAudioStyle: 'eastern-pentatonic', propVocabulary: ['castle-keep', 'shoji-screen', 'cedar-bridge', 'tea-house'], lightingCue: 'Crisp autumn gold filtering through cedar eaves and mist' },
  'ancient-egypt-desert': { id: 'ancient-egypt-desert', label: 'Ancient Egypt & Nile', defaultArtStyle: 'mosaic-byzantine', defaultAudioStyle: 'eastern-pentatonic', propVocabulary: ['obelisk', 'sandstone-pylon', 'scarab-altar', 'papyrus-barge'], lightingCue: 'Blazing desert zenith with lapis and gold temple inlays' },
  'mythic-olympus': { id: 'mythic-olympus', label: 'Mythic Mount Olympus', defaultArtStyle: 'hand-painted-parchment', defaultAudioStyle: 'orchestral-epic', propVocabulary: ['marble-colonnade', 'laurel-brazier', 'bronze-aegis', 'cloud-plinth'], lightingCue: 'Radiant Aegean sky light over warm veined marble' },
  'suburban-1990s-nostalgia': { id: 'suburban-1990s-nostalgia', label: '1990s Suburban Nostalgia', defaultArtStyle: 'risograph-duotone', defaultAudioStyle: 'funk-groove-bass', propVocabulary: ['skate-rail', 'corner-arcade', 'vhs-shelf', 'payphone'], lightingCue: 'Late-afternoon peach sky with warm sodium streetlight glow' },
  'alpine-mountain-peak': { id: 'alpine-mountain-peak', label: 'Alpine Mountain Peak', defaultArtStyle: 'gouache-storybook', defaultAudioStyle: 'celtic-tavern', propVocabulary: ['rope-bridge', 'stone-cairn', 'pine-ridge', 'cable-gondola'], lightingCue: 'Thin crisp summit sunlight with cobalt glacial shadow fills' },
  'floating-sky-islands': { id: 'floating-sky-islands', label: 'Floating Sky Islands', defaultArtStyle: 'cel-oceanic', defaultAudioStyle: 'orchestral-epic', propVocabulary: ['wind-mill', 'sky-dock', 'cloud-arch', 'aether-beacon'], lightingCue: 'Bright cerulean upper sky with soft cloud-deck rim bounce' },
  'biopunk-organic': { id: 'biopunk-organic', label: 'Biopunk Organic Hive', defaultArtStyle: 'bioluminescent-abyss', defaultAudioStyle: 'ambient-space-drone', propVocabulary: ['chitin-vat', 'nerve-conduit', 'spore-pod', 'amber-sac'], lightingCue: 'Subsurface chartreuse glow pulsing through wet chitin shadows' },
  'miniature-backyard-insects': { id: 'miniature-backyard-insects', label: 'Miniature Backyard Garden', defaultArtStyle: 'isometric-diorama', defaultAudioStyle: 'folk-acoustic', propVocabulary: ['acorn-cap', 'dew-drop', 'leaf-bridge', 'pebble-fort'], lightingCue: 'Dappled macro sunlight through towering grass blades' },
  'victorian-london-fog': { id: 'victorian-london-fog', label: 'Victorian London Fog', defaultArtStyle: 'noir-monochrome', defaultAudioStyle: 'baroque-harpsichord', propVocabulary: ['gas-lamp', 'hansom-cab', 'cobble-alley', 'clock-tower'], lightingCue: 'Amber gaslamp halos piercing thick pea-soup cobblestone fog' },
  'aztec-mesoamerican': { id: 'aztec-mesoamerican', label: 'Aztec & Mesoamerican', defaultArtStyle: 'terracotta-fresco', defaultAudioStyle: 'tribal-percussive', propVocabulary: ['step-pyramid', 'sun-calendar', 'jade-idol', 'obsidian-altar'], lightingCue: 'Sunlit carved limestone and jade inlays under humid jungle canopy' },
  'arabian-desert-bazaar': { id: 'arabian-desert-bazaar', label: 'Arabian Desert Bazaar', defaultArtStyle: 'mosaic-byzantine', defaultAudioStyle: 'desert-oud-percussion', propVocabulary: ['silk-canopy', 'brass-lantern', 'spice-cart', 'courtyard-fountain'], lightingCue: 'Dappled golden bazaar canopies with warm saffron lantern bounce' },
  'retro-1970s-space-age': { id: 'retro-1970s-space-age', label: '1970s Cassette Space Age', defaultArtStyle: 'cassette-futurism', defaultAudioStyle: 'synthwave-retro', propVocabulary: ['tape-reel', 'crt-console', 'orange-bulkhead', 'airlock-hatch'], lightingCue: 'Warm tungsten instrument consoles against brushed cream paneling' },
  'deep-cave-crystalline': { id: 'deep-cave-crystalline', label: 'Deep Crystalline Cavern', defaultArtStyle: 'bioluminescent-abyss', defaultAudioStyle: 'ambient-space-drone', propVocabulary: ['quartz-spire', 'geode-cluster', 'mine-rail', 'glowing-spore'], lightingCue: 'Refracted indigo crystal gleams piercing deep subterranean shadow' },
  'volcanic-forge-citadel': { id: 'volcanic-forge-citadel', label: 'Volcanic Forge Citadel', defaultArtStyle: 'obsidian-gold-lacquer', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['basalt-anvil', 'magma-sluice', 'iron-chain', 'smelter-gate'], lightingCue: 'Incandescent molten underlighting rimming dark obsidian masonry' },
  'haunted-mansion-estate': { id: 'haunted-mansion-estate', label: 'Haunted Mansion Estate', defaultArtStyle: 'linocut-woodcut', defaultAudioStyle: 'chamber-strings', propVocabulary: ['candelabra', 'grand-portrait', 'iron-banister', 'locked-parlor'], lightingCue: 'Silver lightning flashes across candlelit mahogany halls' },
  'cozy-train-express': { id: 'cozy-train-express', label: 'Cozy Alpine Train Express', defaultArtStyle: 'gouache-storybook', defaultAudioStyle: 'lofi-cozy', propVocabulary: ['dining-booth', 'luggage-rack', 'steam-whistle', 'ticket-punch'], lightingCue: 'Warm carriage sconces glowing against twilight countryside' },
  'zen-kyoto-garden': { id: 'zen-kyoto-garden', label: 'Zen Kyoto Garden', defaultArtStyle: 'minimal-zen-sand', defaultAudioStyle: 'zen-koto-chimes', propVocabulary: ['raked-gravel', 'moss-lantern', 'koi-bridge', 'bamboo-spout'], lightingCue: 'Cool misty morning diffusion over pale raked gravel and moss' },
  'roman-colosseum-arena': { id: 'roman-colosseum-arena', label: 'Roman Colosseum Arena', defaultArtStyle: 'marble-neoclassical', defaultAudioStyle: 'colosseum-brass-drums', propVocabulary: ['travertine-arch', 'arena-sand', 'laurel-standard', 'weapon-rack'], lightingCue: 'Sun-baked travertine arches or torchlit evening sand pit' },
  'retro-1980s-mall': { id: 'retro-1980s-mall', label: 'Retro 1980s Shopping Mall', defaultArtStyle: 'vaporwave-mallsoft', defaultAudioStyle: 'mallsoft-muzak', propVocabulary: ['neon-escalator', 'fountain-planter', 'arcade-kiosk', 'pastel-tile'], lightingCue: 'Soft fluorescent atrium haze with pastel cyan-magenta bounce' },
  'subterranean-mine-shaft': { id: 'subterranean-mine-shaft', label: 'Subterranean Mine Shaft', defaultArtStyle: 'steampunk-blueprint', defaultAudioStyle: 'industrial-percussive', propVocabulary: ['timber-brace', 'ore-cart', 'drill-rig', 'headlamp-beam'], lightingCue: 'Warm headlamp cones slicing deep mineral-veined slate shafts' },
  'safari-savanna-reserve': { id: 'safari-savanna-reserve', label: 'Safari Savanna Reserve', defaultArtStyle: 'gouache-storybook', defaultAudioStyle: 'tribal-percussive', propVocabulary: ['acacia-tree', 'watering-hole', 'jeep-trail', 'observation-blind'], lightingCue: 'Golden dust-laden savanna sunlight across tall ochre grasses' },
  'airspace-control-tower': { id: 'airspace-control-tower', label: 'Airspace Control Tower', defaultArtStyle: 'tactical-clean', defaultAudioStyle: 'minimal-foley', propVocabulary: ['runway-strip', 'radar-sweep', 'beacon-pylon', 'flight-strip'], lightingCue: 'Crisp twilight tower glass overlooking illuminated runway vectors' },
  'clockwork-observatory': { id: 'clockwork-observatory', label: 'Clockwork Celestial Observatory', defaultArtStyle: 'copperplate-etching', defaultAudioStyle: 'clockwork-music-box', propVocabulary: ['brass-orrery', 'prism-lens', 'pendulum-arch', 'star-chart'], lightingCue: 'Warm brass candlelight glinting off engraved celestial astrolabes' },
  'coral-lagoon-atoll': { id: 'coral-lagoon-atoll', label: 'Sunlit Coral Lagoon Atoll', defaultArtStyle: 'biolum-coral-reef', defaultAudioStyle: 'tropical-steel-pan', propVocabulary: ['staghorn-coral', 'tidal-arch', 'sea-anemone', 'buoy-bell'], lightingCue: 'Turquoise sunlit reef caustics shifting into bioluminescent twilight' },
  'mayan-jungle-temple': { id: 'mayan-jungle-temple', label: 'Mayan Jungle Temple', defaultArtStyle: 'mayan-jade-carving', defaultAudioStyle: 'marimba-jungle-pulse', propVocabulary: ['jade-stele', 'stepped-cenote', 'stone-glyph', 'canopy-vine'], lightingCue: 'Dappled emerald jungle shafts over moss-veined jade stonework' },
  'ancient-greece-aegean': { id: 'ancient-greece-aegean', label: 'Ancient Greece & Aegean', defaultArtStyle: 'greek-terracotta-vase', defaultAudioStyle: 'acoustic-tabletop', propVocabulary: ['amphora', 'trireme-prow', 'olive-grove', 'doric-column'], lightingCue: 'Warm Aegean sunset amber across terracotta pottery and limestone' },
  'nordic-fjord-longhouse': { id: 'nordic-fjord-longhouse', label: 'Nordic Fjord Longhouse', defaultArtStyle: 'nordic-runestone', defaultAudioStyle: 'celtic-tavern', propVocabulary: ['carved-runestone', 'longship-prow', 'hearth-brazier', 'pine-fjord'], lightingCue: 'Crisp fjord twilight blue warmed by hearth embers and frost mist' },
  'persian-palace-courtyard': { id: 'persian-palace-courtyard', label: 'Persian Palace Courtyard', defaultArtStyle: 'persian-miniature-gold', defaultAudioStyle: 'sitar-mystic-raga', propVocabulary: ['tiled-archway', 'reflecting-pool', 'cypress-tree', 'gilded-lantern'], lightingCue: 'Luminous lapis-and-gold courtyard daylight with cool fountain shade' },
  'busy-metro-hospital': { id: 'busy-metro-hospital', label: 'Busy Metro Hospital', defaultArtStyle: 'tactical-clean', defaultAudioStyle: 'minimal-foley', propVocabulary: ['triage-bay', 'vital-monitor', 'ambulance-dock', 'lab-cart'], lightingCue: 'Clean clinical ward lighting with high-contrast urgent alert beacons' },
  'harbor-ferry-archipelago': { id: 'harbor-ferry-archipelago', label: 'Harbor Ferry Archipelago', defaultArtStyle: 'cartographic-atlas', defaultAudioStyle: 'accordion-harbor-waltz', propVocabulary: ['timber-pier', 'lighthouse-buoy', 'ferry-ramp', 'tidal-channel'], lightingCue: 'Breezy coastal sunlight glinting across nautical chart channels' },
  'bamboo-mountain-dojo': { id: 'bamboo-mountain-dojo', label: 'Bamboo Mountain Dojo', defaultArtStyle: 'sumi-e-wash', defaultAudioStyle: 'shakuhachi-zen', propVocabulary: ['tatami-mat', 'bamboo-dummy', 'shoji-door', 'stone-lantern'], lightingCue: 'Cool emerald mist drifting through high mountain bamboo eaves' },
  'coral-reef-kingdom': { id: 'coral-reef-kingdom', label: 'Coral Reef Kingdom', defaultArtStyle: 'biolum-coral-reef', defaultAudioStyle: 'kalimba-lullaby', propVocabulary: ['coral-spire', 'pearl-gate', 'kelp-banner', 'anemone-shrine'], lightingCue: 'Sunlit turquoise caustic ribbons shimmering across coral palaces' },
  'neon-arcade-1980s': { id: 'neon-arcade-1980s', label: '1980s Neon Arcade Hall', defaultArtStyle: 'neon-arcade-carpet', defaultAudioStyle: 'acid-303-rave', propVocabulary: ['crt-cabinet', 'token-changer', 'neon-carpet', 'prize-counter'], lightingCue: 'Ultraviolet blacklight glow and glowing marquee beams over dark carpet' },
  'volcanic-obsidian-caldera': { id: 'volcanic-obsidian-caldera', label: 'Volcanic Obsidian Caldera', defaultArtStyle: 'obsidian-gold-lacquer', defaultAudioStyle: 'industrial-metal-riff', propVocabulary: ['basalt-pillar', 'lava-fissure', 'obsidian-bridge', 'ash-cairn'], lightingCue: 'Incandescent magma underglow rimming jagged obsidian cliffs' },
  'orbital-ring-megastructure': { id: 'orbital-ring-megastructure', label: 'Orbital Ring Megastructure', defaultArtStyle: 'orbital-hdr', defaultAudioStyle: 'celesta-musicbox', propVocabulary: ['halo-pylon', 'docking-arm', 'starlight-dome', 'maglev-ring'], lightingCue: 'Crisp starlight and curved horizon albedo sweeping the ring habitat' },
  'cozy-lighthouse-coast': { id: 'cozy-lighthouse-coast', label: 'Cozy Lighthouse Coast', defaultArtStyle: 'watercolor-storybook', defaultAudioStyle: 'accordion-harbor-waltz', propVocabulary: ['stone-lighthouse', 'fog-horn', 'driftwood-pier', 'tide-pool'], lightingCue: 'Warm rotating beacon beam slicing gentle coastal sea mist' },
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
  'heist-plan-execute': { id: 'heist-plan-execute', label: 'Heist Plan & Execute', needsSaveStore: true, winCondition: 'Scout security patrols, crack vault, and escape before lockdown', escalationCue: 'Alarm tier escalates guard patrols and laser grids after vault breach' },
  'mystery-case-deduction': { id: 'mystery-case-deduction', label: 'Mystery Case Deduction', needsSaveStore: true, winCondition: 'Inspect scenes, link corroborating clues, and accuse the culprit', escalationCue: 'Later cases weave red herrings, timelines, and multi-suspect alibis' },
  'draft-then-autobattle': { id: 'draft-then-autobattle', label: 'Draft & Auto-Battle', needsSaveStore: true, winCondition: 'Draft unit synergies between rounds to win 10-round gauntlet', escalationCue: 'Higher tiers unlock triple-merges, artifacts, and counter formations' },
  'procedural-expedition-map': { id: 'procedural-expedition-map', label: 'Procedural Expedition Map', needsSaveStore: true, winCondition: 'Chart supply-managed routes across uncharted zones to final landmark', escalationCue: 'Fuel/morale tension rises with weather hazards and ambush nodes' },
  'contract-gig-board': { id: 'contract-gig-board', label: 'Contract & Gig Board', needsSaveStore: true, winCondition: 'Accept tiered contracts, complete objectives, and upgrade gear at hub', escalationCue: 'Reputation unlocks hazard-modified high-payout elite contracts' },
  'courtroom-trial-arc': { id: 'courtroom-trial-arc', label: 'Courtroom Trial Cross-Exam', needsSaveStore: true, winCondition: 'Expose testimony contradictions and secure the final verdict', escalationCue: 'Cross-examination raises stakes with surprise witnesses and rebuttals' },
  'delivery-shift-rush': { id: 'delivery-shift-rush', label: 'Delivery Shift Rush', needsSaveStore: true, winCondition: 'Complete chained fare/package drops before shift clock expires', escalationCue: 'Combo streaks, rush-hour traffic, and VIP detours compound payout' },
  'breeding-generation-cycle': { id: 'breeding-generation-cycle', label: 'Breeding & Generation Cycle', needsSaveStore: true, winCondition: 'Raise, train, and fuse champion lineages across seasonal cups', escalationCue: 'Each generation inherits rare traits and unlocks higher league tiers' },
  'trade-route-arbitrage': { id: 'trade-route-arbitrage', label: 'Trade Route Arbitrage', needsSaveStore: true, winCondition: 'Buy low, haul across risky routes, and expand fleet wealth', escalationCue: 'Market shocks, pirate blockades, and cargo upgrades raise profit margins' },
  'sonar-hunt-evade': { id: 'sonar-hunt-evade', label: 'Sonar Hunt & Evade', needsSaveStore: true, winCondition: 'Track silent contacts by ping bearing, strike, or slip away unseen', escalationCue: 'Active pings reveal enemies while broadcasting your own bearing' },
  'time-loop-reset-knowledge': { id: 'time-loop-reset-knowledge', label: 'Time-Loop Knowledge Reset', needsSaveStore: true, winCondition: 'Carry learned codes, schedules, and rules across resets to break the loop', escalationCue: 'Loop clock ticks toward cataclysm while clue board unlocks deeper shortcuts' },
  'dig-upgrade-descend': { id: 'dig-upgrade-descend', label: 'Dig, Sell & Descend Deeper', needsSaveStore: true, winCondition: 'Mine valuable ore strata, upgrade drill/hull at surface, and reach the core', escalationCue: 'Deeper rock layers demand stronger drills, fuel management, and cave hazard reads' },
  'photo-album-expedition': { id: 'photo-album-expedition', label: 'Photo Album Expedition', needsSaveStore: true, winCondition: 'Frame rare wildlife poses and complete themed field-journal pages', escalationCue: 'New trails, lures, and zoom lenses unlock rare behavior photo windows' },
  'merge-tier-ascension': { id: 'merge-tier-ascension', label: 'Merge Tier Ascension', needsSaveStore: true, winCondition: 'Combine matching tiers on a tight board to synthesize apex evolutions', escalationCue: 'Higher-tier merges score exponentially while board space tightens' },
  'arena-gladiator-season': { id: 'arena-gladiator-season', label: 'Gladiator Arena Season', needsSaveStore: true, winCondition: 'Train fighters, manage ludus finances, and win the Grand Colosseum Cup', escalationCue: 'Crowd favor, injuries, and rival ludus champions escalate each match week' },
  'triage-shift-survival': { id: 'triage-shift-survival', label: 'Triage Shift Survival', needsSaveStore: true, winCondition: 'Stabilize incoming cases and keep ward capacity green through the shift', escalationCue: 'Multi-incident surges, specialist queues, and critical timers escalate each hour' },
  'forensics-lab-case': { id: 'forensics-lab-case', label: 'Forensics Lab Investigation', needsSaveStore: true, winCondition: 'Run lab assays, cross-match physical evidence, and close the case file', escalationCue: 'Later cases layer trace contaminants, false leads, and multi-lab tests' },
  'fold-par-blueprint': { id: 'fold-par-blueprint', label: 'Fold-Par Blueprint Pack', needsSaveStore: true, winCondition: 'Match target silhouette within crease-par moves across handcrafted sheets', escalationCue: 'Introduces locked creases, dual-color faces, and multi-step symmetry folds' },
  'dj-crowd-hype-set': { id: 'dj-crowd-hype-set', label: 'DJ Live Crowd-Hype Set', needsSaveStore: true, winCondition: 'Chain beatmatched transitions and scratch drops to sustain peak crowd hype', escalationCue: 'BPM shifts, genre requests, and encore drops raise mix precision stakes' },
  custom: { id: 'custom', label: 'Custom Progression Loop', needsSaveStore: false, winCondition: 'Custom win/gameover rules defined in DESIGN.md', escalationCue: 'Visible mechanical & visual evolution across 3 minutes' },
};

const makeAudio = (id: AudioStyleId, label: string): AudioStyleRecipe => ({ id, label, ...RUNTIME_AUDIO_STYLES[id] });
export const AUDIO_STYLE_RECIPES: Readonly<Record<AudioStyleId, AudioStyleRecipe>> = {
  'arcade-synth': makeAudio('arcade-synth', 'Arcade Synth'), 'chiptune-8bit': makeAudio('chiptune-8bit', '8-Bit Chiptune'), 'synthwave-retro': makeAudio('synthwave-retro', 'Synthwave Outrun'),
  'lofi-cozy': makeAudio('lofi-cozy', 'Cozy Lo-Fi'), 'acoustic-tabletop': makeAudio('acoustic-tabletop', 'Acoustic Tabletop'), 'dark-ambient': makeAudio('dark-ambient', 'Dark Ambient'),
  'orchestral-epic': makeAudio('orchestral-epic', 'Heroic Fantasy'), 'industrial-percussive': makeAudio('industrial-percussive', 'Industrial Mechanical'), 'minimal-foley': makeAudio('minimal-foley', 'Minimal Tactile Foley'),
  'silent-tactile': makeAudio('silent-tactile', 'No Music (Pure Tactile SFX)'), 'jazz-noir': makeAudio('jazz-noir', 'Jazz Noir Brush'), 'baroque-harpsichord': makeAudio('baroque-harpsichord', 'Baroque Harpsichord'),
  'folk-acoustic': makeAudio('folk-acoustic', 'Folk Acoustic Pluck'), 'eastern-pentatonic': makeAudio('eastern-pentatonic', 'Eastern Pentatonic'), 'tribal-percussive': makeAudio('tribal-percussive', 'Tribal Percussive'),
  'chiptune-16bit-fm': makeAudio('chiptune-16bit-fm', '16-Bit FM Synth'), 'synthwave-arp': makeAudio('synthwave-arp', 'Synthwave Arpeggiator'), 'cathedral-organ': makeAudio('cathedral-organ', 'Cathedral Pipe Organ'),
  'bossa-lounge': makeAudio('bossa-lounge', 'Bossa Electric Lounge'), 'celtic-tavern': makeAudio('celtic-tavern', 'Celtic Tavern Acoustic'), 'ambient-space-drone': makeAudio('ambient-space-drone', 'Ambient Space Pad'),
  'funk-groove-bass': makeAudio('funk-groove-bass', 'Funk Groove & Keys'), 'chamber-strings': makeAudio('chamber-strings', 'Chamber Strings Quartet'), 'desert-oud-percussion': makeAudio('desert-oud-percussion', 'Desert Oud & Hand Drums'),
  'surf-rock-twang': makeAudio('surf-rock-twang', 'Surf Rock Reverb Twang'), 'glitch-idm-breaks': makeAudio('glitch-idm-breaks', 'Glitch IDM & Breakbeats'), 'vaporwave-slowed': makeAudio('vaporwave-slowed', 'Vaporwave Slowed Lush'),
  'sonar-submerged-ping': makeAudio('sonar-submerged-ping', 'Submerged Sonar Ping'), 'zen-koto-chimes': makeAudio('zen-koto-chimes', 'Zen Koto & Temple Chimes'), 'colosseum-brass-drums': makeAudio('colosseum-brass-drums', 'Colosseum Brass & War Drums'),
  'tropical-steel-pan': makeAudio('tropical-steel-pan', 'Tropical Steel Pan Calypso'), 'dub-bass-echo': makeAudio('dub-bass-echo', 'Dub Sub-Bass & Echo'), 'mallsoft-muzak': makeAudio('mallsoft-muzak', 'Retro Mallsoft Muzak'),
  'clockwork-music-box': makeAudio('clockwork-music-box', 'Clockwork Music Box'), 'marimba-jungle-pulse': makeAudio('marimba-jungle-pulse', 'Marimba Jungle Pulse'), 'sitar-mystic-raga': makeAudio('sitar-mystic-raga', 'Sitar Mystic Raga'),
  'accordion-harbor-waltz': makeAudio('accordion-harbor-waltz', 'Accordion Harbor Waltz'), 'ethereal-choir-hymn': makeAudio('ethereal-choir-hymn', 'Ethereal Choir Hymn'), 'turntable-breakbeat': makeAudio('turntable-breakbeat', 'Turntable Breakbeat'),
  'shakuhachi-zen': makeAudio('shakuhachi-zen', 'Shakuhachi Bamboo Zen'), 'kalimba-lullaby': makeAudio('kalimba-lullaby', 'Kalimba Thumb Lullaby'), 'acid-303-rave': makeAudio('acid-303-rave', 'Acid 303 Bass Rave'),
  'celesta-musicbox': makeAudio('celesta-musicbox', 'Celesta Harp Musicbox'), 'industrial-metal-riff': makeAudio('industrial-metal-riff', 'Industrial Metal Riff'),
  custom: makeAudio('custom', 'Custom Soundscape'),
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
  'golf-putting-friction': { id: 'golf-putting-friction', label: 'Golf Slope & Rolling Friction', primitives: ['normalizeSafe2D', 'overlapCircleAABB2D', 'sweepAABB2D'] },
  'grapple-pendulum': { id: 'grapple-pendulum', label: 'Grapple Hook & Pendulum Arc', primitives: ['normalizeSafe2D', 'springStep', 'CharacterMover2D'] },
  'orbital-gravity-wells': { id: 'orbital-gravity-wells', label: 'Orbital N-Body Gravity Wells', primitives: ['normalizeSafe2D', 'overlapCircle2D', 'Pool'] },
  'buoyant-ship-sailing': { id: 'buoyant-ship-sailing', label: 'Naval Wind Tack & Wave Buoyancy', primitives: ['normalizeSafe2D', 'springStep', 'SpatialHash2D'] },
  'cloth-rope-verlet': { id: 'cloth-rope-verlet', label: 'Verlet Rope & Soft-Cloth Constraints', primitives: ['normalizeSafe2D', 'springStep', 'overlapCircle2D'] },
  'structural-truss-stress': { id: 'structural-truss-stress', label: 'Structural Truss & Load Stress', primitives: ['normalizeSafe2D', 'springStep', 'overlapCircle2D'] },
  'submarine-buoyancy-sonar': { id: 'submarine-buoyancy-sonar', label: 'Submarine Ballast & Sonar Ray', primitives: ['normalizeSafe2D', 'springStep', 'raycastTilemap2D'] },
  'rail-track-spline': { id: 'rail-track-spline', label: 'Railroad Track Spline & Switches', primitives: ['findPathGrid', 'createRegistry', 'SpatialHash2D'] },
  'momentum-parkour-wallrun': { id: 'momentum-parkour-wallrun', label: 'First-Person Momentum & Wallrun', primitives: ['normalizeSafe3D', 'raycastAABB3D', 'springStep'] },
  'liquid-alchemy-pour': { id: 'liquid-alchemy-pour', label: 'Liquid Pour & Reagent Mixing', primitives: ['springStep', 'overlapCircle2D', 'createFsm'] },
  'gravity-inversion-2d': { id: 'gravity-inversion-2d', label: '2D Gravity Inversion Flip', primitives: ['CharacterMover2D', 'Tilemap2D', 'sweepAABB2D'] },
  'optics-ray-reflection': { id: 'optics-ray-reflection', label: 'Optics Laser & Mirror Reflection', primitives: ['raycastTilemap2D', 'normalizeSafe2D', 'computeShadowcastFov2D'] },
  'ice-zero-friction-slide': { id: 'ice-zero-friction-slide', label: 'Zero-Friction Ice Sliding Grid', primitives: ['Tilemap2D', 'floodFill2D', 'createHistoryStack'] },
  'buoyant-balloon-wind': { id: 'buoyant-balloon-wind', label: 'Buoyant Balloon & Wind Currents', primitives: ['springStep', 'normalizeSafe2D', 'overlapCircle2D'] },
  'crowd-flow-field': { id: 'crowd-flow-field', label: 'Crowd Swarm Flow-Field Steering', primitives: ['dijkstraMap2D', 'flocking2D', 'SpatialHash2D'] },
  'domino-rigid-cascade': { id: 'domino-rigid-cascade', label: 'Domino Rigid-Body Cascade', primitives: ['overlapCircle2D', 'overlapAABB2D', 'SpatialHash2D'] },
  'arrow-wind-ballistics': { id: 'arrow-wind-ballistics', label: 'Arrow Gravity & Wind Ballistics', primitives: ['normalizeSafe2D', 'overlapCircle2D', 'createSpline2D'] },
  'origami-hinge-fold': { id: 'origami-hinge-fold', label: 'Origami Crease & Hinge Fold', primitives: ['createHistoryStack', 'createFsm', 'Tilemap2D'] },
  'ferry-wake-buoyancy': { id: 'ferry-wake-buoyancy', label: 'Ferry Wake & Harbor Buoyancy', primitives: ['normalizeSafe2D', 'springStep', 'SpatialHash2D'] },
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
  'one-vs-many-boss': { id: 'one-vs-many-boss', label: '1-vs-Many Asymmetric Boss', supportsMultiplayer: true, botRole: 'Coordinated hunter squad AI + P1 verification bot' },
  'asymmetric-coop-roles': { id: 'asymmetric-coop-roles', label: 'Asymmetric Role Co-op', supportsMultiplayer: true, botRole: 'Specialist partner AI covering complementary role + P1 bot' },
  'battle-royale-ffa': { id: 'battle-royale-ffa', label: 'Battle Royale Free-For-All', supportsMultiplayer: false, botRole: 'Multi-rival survival AI + P1 verification bot' },
  'coop-shared-screen-4p': { id: 'coop-shared-screen-4p', label: 'Local 4P Shared-Screen Co-op', supportsMultiplayer: true, botRole: '3 coordinated co-op companion AIs + automated P1 verification bot' },
  'turn-based-pbem-async': { id: 'turn-based-pbem-async', label: 'Async Turn-Based (PBEM)', supportsMultiplayer: true, botRole: 'Serialized turn-state AI opponent + deterministic P1 replay verifier' },
  'spectator-god-sim': { id: 'spectator-god-sim', label: 'Spectator / God-Sim Observer', supportsMultiplayer: false, botRole: 'Autonomous ecosystem/actor agents with camera/intervention botInput' },
  'coop-couch-2p-tether': { id: 'coop-couch-2p-tether', label: 'Local 2P Tethered Co-op', supportsMultiplayer: true, botRole: 'Tether-aware co-op partner AI + automated P1 verification bot' },
  'relay-tag-team': { id: 'relay-tag-team', label: 'Relay Tag-Team Swap', supportsMultiplayer: true, botRole: 'Tag-in specialist roster AI + automated lead verification bot' },
  'twitch-crowd-poll-sim': { id: 'twitch-crowd-poll-sim', label: 'Crowd Poll & Director Sim', supportsMultiplayer: false, botRole: 'Deterministic simulated audience vote events + P1 verification bot' },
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
  'rubber-band-arcade': { id: 'rubber-band-arcade', label: 'Rubber-Band Arcade', telegraphMinSec: 0.58, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Tight pack competition keeping races and duels photo-finish close' },
  'puzzle-hint-graduated': { id: 'puzzle-hint-graduated', label: 'Graduated Puzzle Hints', telegraphMinSec: 0.85, hurtboxScale: 0.8, allowUndo: true, pacingNote: 'Non-punitive nudge -> region highlight -> step reveal hint ladder' },
  'risk-reward-greed': { id: 'risk-reward-greed', label: 'Risk-Reward Greed Escalation', telegraphMinSec: 0.55, hurtboxScale: 0.76, allowUndo: false, pacingNote: 'Players choose when to push deeper for multipliers or bank safely' },
  'director-intensity-wave': { id: 'director-intensity-wave', label: 'AI Director Intensity Wave', telegraphMinSec: 0.58, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Builds tension crests and recovery valleys via deterministic director' },
  'roguelike-curse-pacts': { id: 'roguelike-curse-pacts', label: 'Roguelike Curse Pacts', telegraphMinSec: 0.55, hurtboxScale: 0.76, allowUndo: false, pacingNote: 'Opt-in risk curses traded for stronger relics or score multipliers' },
  'iron-puzzle-no-hints': { id: 'iron-puzzle-no-hints', label: 'Iron Puzzle (No Hints)', telegraphMinSec: 0.85, hurtboxScale: 0.8, allowUndo: true, pacingNote: 'Pure deductive mastery with clean rules and zero spoiler hints' },
  'knowledge-gated-metroidbrainia': { id: 'knowledge-gated-metroidbrainia', label: 'Knowledge-Gated Metroidbrainia', telegraphMinSec: 0.8, hurtboxScale: 0.8, allowUndo: true, pacingNote: 'Progression unlocked purely by player insights, ciphers, and observed rules' },
  'escalating-traffic-jam': { id: 'escalating-traffic-jam', label: 'Escalating Traffic-Jam Pressure', telegraphMinSec: 0.65, hurtboxScale: 0.78, allowUndo: false, pacingNote: 'Calm opening arrivals ramp into dense multi-vector routing bottlenecks' },
  'cozy-self-paced-goals': { id: 'cozy-self-paced-goals', label: 'Cozy Self-Paced Goals', telegraphMinSec: 0.85, hurtboxScale: 0.72, allowUndo: true, pacingNote: 'Gentle optional goals and discoveries driven entirely by player curiosity' },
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
  'island-archipelago': { id: 'island-archipelago', label: 'Sea Island Archipelago', primitives: ['createRng', 'SpatialHash2D', 'findPathGrid'], structureNote: 'Charted island chain with ports, currents, and sea-lane encounters' },
  'vertical-tower-floors': { id: 'vertical-tower-floors', label: 'Vertical Tower Ascent', primitives: ['createRng', 'createRegistry'], structureNote: 'Stacked floor climbs with rising hazards and landmark boss decks' },
  'solar-system-sectors': { id: 'solar-system-sectors', label: 'Solar System Sectors', primitives: ['createRng', 'createRegistry'], structureNote: 'Jump-linked orbital sectors with gravity wells, stations, and nebulae' },
  'infinite-chunk-biome': { id: 'infinite-chunk-biome', label: 'Infinite Seeded Biome Chunks', primitives: ['createRng', 'SpatialHash2D', 'Tilemap2D'], structureNote: 'Noise-driven infinite terrain streaming distinct resource biomes' },
  'cave-cellular-automata': { id: 'cave-cellular-automata', label: 'Cellular Automata Caverns', primitives: ['createRng', 'generateCellularCave', 'Tilemap2D'], structureNote: 'Organic carved cavern tunnels guaranteed connected from spawn to exit' },
  'railway-network-graph': { id: 'railway-network-graph', label: 'Railway Network Station Graph', primitives: ['createRng', 'findPathGrid', 'createRegistry'], structureNote: 'Interconnected depots, switch junctions, and resource freight lines' },
  'star-lane-trade-web': { id: 'star-lane-trade-web', label: 'Star-Lane Trade Network', primitives: ['createRng', 'createRegistry'], structureNote: 'Jump-gate trade web with regional supply/demand economies and hazards' },
  'dungeon-bsp-rooms': { id: 'dungeon-bsp-rooms', label: 'BSP Partitioned Dungeon', primitives: ['createRng', 'generateBspDungeon', 'findPathGrid'], structureNote: 'Binary-space-partitioned rooms linked by clean non-overlapping corridors' },
  'layered-dig-strata': { id: 'layered-dig-strata', label: 'Layered Excavation Strata', primitives: ['createRng', 'Tilemap2D'], structureNote: 'Vertical geological soil/relic strata getting denser and richer with depth' },
  'mineral-vein-strata': { id: 'mineral-vein-strata', label: 'Mineral Vein Ore Strata', primitives: ['createRng', 'Tilemap2D', 'floodFill2D'], structureNote: 'Seeded ore veins, gas pockets, and bedrock seams descending to the core' },
  'circuit-logic-board': { id: 'circuit-logic-board', label: 'Circuit & Pipe Logic Board', primitives: ['createRng', 'floodFill2D', 'Tilemap2D'], structureNote: 'Seeded solvable node-and-conduit routing boards with power gates' },
  'savanna-biome-zones': { id: 'savanna-biome-zones', label: 'Savanna Wildlife Biome Zones', primitives: ['createRng', 'SpatialHash2D', 'createRegistry'], structureNote: 'Interconnected watering holes, cliffs, and tall-grass wildlife habitats' },
  'airway-corridor-hubs': { id: 'airway-corridor-hubs', label: 'Airway Corridor & Runway Hubs', primitives: ['createRng', 'SpatialHash2D', 'createRegistry'], structureNote: 'Entry airways, holding patterns, weather cells, and color-coded runways' },
  custom: { id: 'custom', label: 'Custom World Structure', primitives: ['createRng'], structureNote: 'Custom world layout defined in src/content/' },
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

const GENRE_DEFAULT_SETTING: Readonly<Record<GenreId, SettingId>> = {
  'action-survivor': 'cyberpunk-metro', 'shmup-bullet-hell': 'sci-fi-space', 'brawler-beatemup': 'modern-urban', 'platformer-metroidvania': 'high-fantasy', 'endless-runner': 'modern-urban', 'puzzle-match-logic': 'cozy-pastoral', 'word-trivia': 'abstract-geometric', 'card-deckbuilder': 'high-fantasy',
  'board-tabletop': 'historical-ancient', 'tower-defense': 'steampunk-clockwork', 'tactical-srpg': 'high-fantasy', 'rts-4x': 'sci-fi-space', 'physics-contraption': 'steampunk-clockwork', 'city-base-builder': 'cozy-pastoral', 'tycoon-idle': 'cozy-pastoral', 'topdown-rpg-roguelike': 'high-fantasy',
  'visual-novel-narrative': 'mythic-eastern', 'racing-driving': 'cyberpunk-metro', 'flight-space-sim': 'sci-fi-space', 'fps-tps-shooter': 'post-apocalyptic', 'rhythm-music': 'cyberpunk-metro', 'sports-arcade': 'modern-urban', 'sandbox-creative': 'cozy-pastoral', 'horror-stealth': 'horror-eldritch',
  'fighting-duel': 'mythic-eastern', 'auto-battler': 'sci-fi-space', 'survival-crafting': 'post-apocalyptic', 'mystery-detective': 'noir-detective-1940s', 'arcade-pinball-breaker': 'cyberpunk-metro', 'factory-automation': 'steampunk-clockwork', 'farming-life-sim': 'solarpunk-botanical', 'cooking-time-mgmt': 'cozy-pastoral',
  'creature-collector': 'high-fantasy', 'escape-room-adventure': 'noir-detective-1940s', 'dungeon-crawler-fp': 'dark-medieval', 'rail-shooter': 'sci-fi-space', 'action-rpg-soulslike': 'dark-medieval', 'mech-vehicular-combat': 'post-apocalyptic', 'party-minigame': 'modern-urban', 'fishing-foraging-cozy': 'cozy-pastoral',
  'casino-dice-roguelike': 'noir-detective-1940s', 'turn-based-jrpg': 'high-fantasy', 'artillery-trajectory': 'western-frontier', 'sokoban-push-puzzle': 'steampunk-clockwork', 'falling-block-arcade': 'abstract-geometric', 'nonogram-logic': 'cozy-pastoral', 'mahjong-tile-match': 'feudal-edo-japan', 'golf-precision': 'cozy-pastoral',
  'typing-combat': 'cyberpunk-metro', 'shopkeeper-merchant': 'high-fantasy', 'colony-management': 'alpine-mountain-peak', 'naval-maritime-combat': 'pirate-maritime', 'skate-trick-arcade': 'suburban-1990s-nostalgia', 'hidden-object-seek': 'noir-detective-1940s', 'heist-caper-tactics': 'modern-urban', 'deck-tactics-grid': 'high-fantasy',
  'rhythm-runner': 'cyberpunk-metro', 'physics-bridge-builder': 'alpine-mountain-peak', 'submarine-sonar-sim': 'underwater-abyss', 'taxi-delivery-arcade': 'modern-urban', 'music-sandbox-sequencer': 'abstract-geometric', 'monster-ranch-breeder': 'cozy-pastoral', 'archeology-excavation': 'aztec-mesoamerican', 'sports-management-gm': 'modern-urban',
  'courtroom-debate-mystery': 'victorian-london-fog', 'hacking-netrunner-sim': 'cyberpunk-metro', 'train-railroad-tycoon': 'cozy-train-express', 'parkour-firstperson': 'modern-urban', 'alchemy-potion-craft': 'dark-medieval', 'tower-climb-roguelike': 'volcanic-forge-citadel', 'space-trading-freelancer': 'retro-1970s-space-age', 'mining-drill-dig': 'subterranean-mine-shaft',
  'gravity-flip-platformer': 'sci-fi-space', 'time-loop-puzzle': 'clockwork-observatory', 'merge-evolution-puzzle': 'cozy-pastoral', 'pipe-circuit-routing': 'steampunk-clockwork', 'delivery-courier-3d': 'modern-urban', 'air-traffic-control': 'airspace-control-tower', 'photography-safari': 'safari-savanna-reserve', 'language-cipher-decode': 'historical-ancient',
  'pet-tamagotchi-care': 'retro-1980s-mall', 'gladiator-arena-mgmt': 'roman-colosseum-arena', 'mech-garage-customizer': 'sci-fi-space', 'laser-mirror-optics': 'clockwork-observatory', 'ice-sliding-puzzle': 'arctic-expedition', 'balloon-physics-float': 'floating-sky-islands', 'crowd-swarm-commander': 'modern-urban', 'pinball-roguelike': 'retro-1980s-mall',
  'survivors-bullet-heaven-3d': 'dark-medieval', 'rhythm-tactics-dungeon': 'mayan-jungle-temple', 'deck-city-builder': 'persian-palace-courtyard', 'ferry-boat-harbor-sim': 'harbor-ferry-archipelago', 'hospital-clinic-tycoon': 'busy-metro-hospital', 'detective-forensics-lab': 'noir-detective-1940s', 'music-dj-turntable': 'modern-urban', 'domino-chain-physics': 'abstract-geometric',
  'origami-fold-puzzle': 'zen-kyoto-garden', 'archery-wind-range': 'ancient-greece-aegean', 'mech-tactical-squad': 'sci-fi-space', custom: 'custom',
};

const GENRE_DEFAULT_LOOP: Readonly<Record<GenreId, LoopStyleId>> = {
  'action-survivor': 'wave-survival', 'shmup-bullet-hell': 'stage-campaign', 'brawler-beatemup': 'stage-campaign', 'platformer-metroidvania': 'stage-campaign', 'endless-runner': 'endless-score-chase', 'puzzle-match-logic': 'puzzle-pack', 'word-trivia': 'daily-challenge', 'card-deckbuilder': 'roguelike-run',
  'board-tabletop': 'match-versus', 'tower-defense': 'wave-survival', 'tactical-srpg': 'stage-campaign', 'rts-4x': 'match-versus', 'physics-contraption': 'puzzle-pack', 'city-base-builder': 'open-sandbox', 'tycoon-idle': 'idle-prestige', 'topdown-rpg-roguelike': 'roguelike-run',
  'visual-novel-narrative': 'narrative-chapters', 'racing-driving': 'stage-campaign', 'flight-space-sim': 'wave-survival', 'fps-tps-shooter': 'wave-survival', 'rhythm-music': 'stage-campaign', 'sports-arcade': 'match-versus', 'sandbox-creative': 'open-sandbox', 'horror-stealth': 'stage-campaign',
  'fighting-duel': 'match-versus', 'auto-battler': 'roguelike-run', 'survival-crafting': 'open-sandbox', 'mystery-detective': 'narrative-chapters', 'arcade-pinball-breaker': 'endless-score-chase', 'factory-automation': 'open-sandbox', 'farming-life-sim': 'calendar-life-cycle', 'cooking-time-mgmt': 'stage-campaign',
  'creature-collector': 'stage-campaign', 'escape-room-adventure': 'puzzle-pack', 'dungeon-crawler-fp': 'roguelike-run', 'rail-shooter': 'stage-campaign', 'action-rpg-soulslike': 'boss-rush', 'mech-vehicular-combat': 'wave-survival', 'party-minigame': 'tournament-bracket', 'fishing-foraging-cozy': 'calendar-life-cycle',
  'casino-dice-roguelike': 'roguelike-run', 'turn-based-jrpg': 'stage-campaign', 'artillery-trajectory': 'match-versus', 'sokoban-push-puzzle': 'puzzle-pack', 'falling-block-arcade': 'endless-score-chase', 'nonogram-logic': 'puzzle-pack', 'mahjong-tile-match': 'puzzle-pack', 'golf-precision': 'stage-campaign',
  'typing-combat': 'wave-survival', 'shopkeeper-merchant': 'calendar-life-cycle', 'colony-management': 'open-sandbox', 'naval-maritime-combat': 'procedural-expedition-map', 'skate-trick-arcade': 'time-attack-trial', 'hidden-object-seek': 'mystery-case-deduction', 'heist-caper-tactics': 'heist-plan-execute', 'deck-tactics-grid': 'roguelike-run',
  'rhythm-runner': 'stage-campaign', 'physics-bridge-builder': 'puzzle-pack', 'submarine-sonar-sim': 'sonar-hunt-evade', 'taxi-delivery-arcade': 'delivery-shift-rush', 'music-sandbox-sequencer': 'open-sandbox', 'monster-ranch-breeder': 'breeding-generation-cycle', 'archeology-excavation': 'extraction-expedition', 'sports-management-gm': 'tournament-bracket',
  'courtroom-debate-mystery': 'courtroom-trial-arc', 'hacking-netrunner-sim': 'heist-plan-execute', 'train-railroad-tycoon': 'trade-route-arbitrage', 'parkour-firstperson': 'time-attack-trial', 'alchemy-potion-craft': 'calendar-life-cycle', 'tower-climb-roguelike': 'roguelike-run', 'space-trading-freelancer': 'trade-route-arbitrage', 'mining-drill-dig': 'dig-upgrade-descend',
  'gravity-flip-platformer': 'stage-campaign', 'time-loop-puzzle': 'time-loop-reset-knowledge', 'merge-evolution-puzzle': 'merge-tier-ascension', 'pipe-circuit-routing': 'puzzle-pack', 'delivery-courier-3d': 'delivery-shift-rush', 'air-traffic-control': 'endless-score-chase', 'photography-safari': 'photo-album-expedition', 'language-cipher-decode': 'mystery-case-deduction',
  'pet-tamagotchi-care': 'calendar-life-cycle', 'gladiator-arena-mgmt': 'arena-gladiator-season', 'mech-garage-customizer': 'contract-gig-board', 'laser-mirror-optics': 'puzzle-pack', 'ice-sliding-puzzle': 'puzzle-pack', 'balloon-physics-float': 'stage-campaign', 'crowd-swarm-commander': 'wave-survival', 'pinball-roguelike': 'roguelike-run',
  'survivors-bullet-heaven-3d': 'wave-survival', 'rhythm-tactics-dungeon': 'roguelike-run', 'deck-city-builder': 'roguelike-run', 'ferry-boat-harbor-sim': 'delivery-shift-rush', 'hospital-clinic-tycoon': 'triage-shift-survival', 'detective-forensics-lab': 'forensics-lab-case', 'music-dj-turntable': 'dj-crowd-hype-set', 'domino-chain-physics': 'puzzle-pack',
  'origami-fold-puzzle': 'fold-par-blueprint', 'archery-wind-range': 'stage-campaign', 'mech-tactical-squad': 'stage-campaign', custom: 'custom',
};

const ART_DEFAULT_AUDIO: Readonly<Record<ArtStyleId, AudioStyleId | undefined>> = {
  'neon-cyber': 'synthwave-retro', 'sunny-stylized': 'chiptune-8bit', 'retro-crt': 'chiptune-8bit', 'tactical-clean': 'arcade-synth', 'orbital-hdr': 'synthwave-retro', 'pixel-8bit': 'chiptune-8bit', 'pixel-16bit': 'chiptune-16bit-fm', 'hand-painted-parchment': 'acoustic-tabletop',
  'watercolor-storybook': 'lofi-cozy', 'ink-cel-manga': 'orchestral-epic', 'dark-gothic': 'dark-ambient', 'cozy-pastel': 'lofi-cozy', 'tabletop-wood': 'acoustic-tabletop', 'noir-monochrome': 'dark-ambient', 'synthwave-vapor': 'synthwave-retro', 'voxel-blocky': 'chiptune-8bit',
  'lowpoly-clay': 'lofi-cozy', 'sci-fi-industrial': 'industrial-percussive', 'isometric-diorama': 'acoustic-tabletop', 'minimalist-bauhaus': 'minimal-foley', 'ukiyo-woodblock': 'eastern-pentatonic', 'papercraft-origami': 'lofi-cozy', 'stained-glass': 'baroque-harpsichord', 'monochrome-1bit': 'minimal-foley',
  'retro-gb-4shade': 'chiptune-8bit', 'lowpoly-ps1': 'chiptune-16bit-fm', 'comic-halftone': 'arcade-synth', 'rubberhose-1930s': 'jazz-noir', 'sumi-e-wash': 'eastern-pentatonic', 'art-deco-gilded': 'jazz-noir', 'blueprint-schematic': 'minimal-foley', 'chalkboard-sketch': 'lofi-cozy',
  'bioluminescent-abyss': 'dark-ambient', 'botanical-herbarium': 'folk-acoustic', 'embroidered-textile': 'folk-acoustic', 'mosaic-byzantine': 'baroque-harpsichord', 'steampunk-brass': 'baroque-harpsichord', 'analog-vhs': 'synthwave-retro', 'y2k-liquid-chrome': 'synthwave-arp', 'risograph-duotone': 'lofi-cozy',
  'cel-oceanic': 'bossa-lounge', 'tarot-occult': 'cathedral-organ', 'paper-theater': 'baroque-harpsichord', 'brutalist-concrete': 'industrial-percussive', 'vector-wireframe': 'arcade-synth', 'gouache-storybook': 'celtic-tavern', 'kawaii-sticker': 'bossa-lounge', 'frosted-glass': 'ambient-space-drone',
  'isometric-pixel': 'chiptune-16bit-fm', 'linocut-woodcut': 'chamber-strings', 'pastel-chalk-soft': 'lofi-cozy', 'neon-noir-rain': 'jazz-noir', 'porcelain-delft': 'baroque-harpsichord', 'retro-ega-16': 'chiptune-8bit', 'terracotta-fresco': 'desert-oud-percussion', 'hologram-wire': 'glitch-idm-breaks',
  'alchemy-manuscript': 'baroque-harpsichord', 'cassette-futurism': 'vaporwave-slowed', 'solarpunk-ceramic': 'bossa-lounge', 'zine-collage': 'surf-rock-twang', 'pico-micro-pixel': 'chiptune-8bit', 'nordic-tapestry': 'celtic-tavern', 'amber-phosphor-crt': 'sonar-submerged-ping', 'obsidian-gold-lacquer': 'eastern-pentatonic',
  'isometric-bauhaus': 'minimal-foley', 'vaporwave-mallsoft': 'mallsoft-muzak', 'copperplate-etching': 'baroque-harpsichord', 'folk-paper-cutout': 'folk-acoustic', 'retro-cga-4color': 'chiptune-8bit', 'retro-amiga-copper': 'chiptune-16bit-fm', 'neon-synth-grid': 'synthwave-arp', 'pastel-crayon-sketch': 'lofi-cozy',
  'woodcut-grimoire': 'cathedral-organ', 'biolum-coral-reef': 'tropical-steel-pan', 'cel-comic-noir': 'jazz-noir', 'marble-neoclassical': 'chamber-strings', 'steampunk-blueprint': 'clockwork-music-box', 'ceramic-kintsugi': 'zen-koto-chimes', 'minimal-zen-sand': 'zen-koto-chimes', 'cartographic-atlas': 'accordion-harbor-waltz',
  'retro-c64-palette': 'chiptune-8bit', 'retro-dos-vga': 'chiptune-16bit-fm', 'claymation-felt-stop': 'folk-acoustic', 'cyber-hologram-ui': 'synthwave-arp', 'bauhaus-poster-bold': 'minimal-foley', 'chinese-gongbi-silk': 'eastern-pentatonic', 'persian-miniature-gold': 'sitar-mystic-raga', 'mayan-jade-carving': 'marimba-jungle-pulse',
  'art-nouveau-mucha': 'chamber-strings', 'noir-charcoal-sketch': 'jazz-noir', 'pop-art-screenprint': 'funk-groove-bass', 'chalk-pastel-twilight': 'lofi-cozy', 'neon-arcade-carpet': 'arcade-synth', 'greek-terracotta-vase': 'acoustic-tabletop', 'nordic-runestone': 'ethereal-choir-hymn', 'isometric-paper-craft': 'lofi-cozy',
  'biopunk-chitin-glow': 'dark-ambient', 'pastel-risograph-zine': 'bossa-lounge', 'monochrome-manga-tone': 'eastern-pentatonic', custom: undefined,
};

export function inferSettingForGenre(genre: GenreId): SettingId { return GENRE_DEFAULT_SETTING[genre]; }
export function inferLoopForGenre(genre: GenreId): LoopStyleId { return GENRE_DEFAULT_LOOP[genre]; }
export function inferAudioForArtAndSetting(art: ArtStyleId, setting: SettingId): AudioStyleId {
  return ART_DEFAULT_AUDIO[art] ?? SETTING_RECIPES[setting].defaultAudioStyle;
}

export function inferPhysicsForGenreAndPlay(genre: GenreId, play: PlayStyleId): PhysicsModelId {
  if (genre === 'domino-chain-physics') return 'domino-rigid-cascade';
  if (genre === 'archery-wind-range' || play === 'bow-draw-wind-aim') return 'arrow-wind-ballistics';
  if (genre === 'origami-fold-puzzle' || play === 'origami-crease-fold') return 'origami-hinge-fold';
  if (genre === 'ferry-boat-harbor-sim') return 'ferry-wake-buoyancy';
  if (genre === 'gravity-flip-platformer' || play === 'gravity-invert-switch') return 'gravity-inversion-2d';
  if (genre === 'laser-mirror-optics') return 'optics-ray-reflection';
  if (genre === 'ice-sliding-puzzle') return 'ice-zero-friction-slide';
  if (genre === 'balloon-physics-float') return 'buoyant-balloon-wind';
  if (genre === 'crowd-swarm-commander' || play === 'swarm-rally-beacon') return 'crowd-flow-field';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike') return 'card-rule-engine';
  if (genre === 'deck-tactics-grid' || genre === 'deck-city-builder' || genre === 'rhythm-tactics-dungeon' || play === 'deck-grid-placement' || play === 'beat-grid-step') return 'grid-discrete';
  if (genre === 'physics-bridge-builder') return 'structural-truss-stress';
  if (genre === 'submarine-sonar-sim' || play === 'sonar-instrument-panel') return 'submarine-buoyancy-sonar';
  if (genre === 'train-railroad-tycoon') return 'rail-track-spline';
  if (genre === 'parkour-firstperson') return 'momentum-parkour-wallrun';
  if (genre === 'alchemy-potion-craft' || play === 'alchemy-mixing-drag') return 'liquid-alchemy-pour';
  if (genre === 'flight-space-sim' || genre === 'space-trading-freelancer') return 'flight-6dof';
  if (genre === 'racing-driving' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'vehicle-drift';
  if (genre === 'factory-automation' || genre === 'pipe-circuit-routing' || play === 'tile-rotate-connect') return 'belt-graph-flow';
  if (genre === 'artillery-trajectory') return 'ballistic-trajectory';
  if (genre === 'arcade-pinball-breaker' || genre === 'pinball-roguelike') return 'pinball-elastic';
  if (genre === 'fishing-foraging-cozy') return 'fluid-buoyancy';
  if (genre === 'golf-precision') return 'golf-putting-friction';
  if (genre === 'naval-maritime-combat') return 'buoyant-ship-sailing';
  if (genre === 'skate-trick-arcade' || genre === 'rhythm-runner' || genre === 'mining-drill-dig') return 'platformer-gravity';
  if (genre === 'sokoban-push-puzzle' || genre === 'falling-block-arcade' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'colony-management' || genre === 'heist-caper-tactics' || genre === 'archeology-excavation' || genre === 'hacking-netrunner-sim' || genre === 'merge-evolution-puzzle' || play === 'merge-drag-stack') return 'grid-discrete';
  if (genre === 'fighting-duel' && play === 'fighting-command') return 'fighting-frame-data';
  if (genre === 'tactical-srpg' || genre === 'board-tabletop' || genre === 'mech-tactical-squad') return 'hex-tactical';
  if (genre === 'physics-contraption' || genre === 'sports-arcade') return 'rigid-bounce';
  if (genre === 'visual-novel-narrative' || genre === 'tycoon-idle' || genre === 'word-trivia' || genre === 'mystery-detective' || genre === 'escape-room-adventure' || genre === 'typing-combat' || genre === 'shopkeeper-merchant' || genre === 'hidden-object-seek' || genre === 'courtroom-debate-mystery' || genre === 'sports-management-gm' || genre === 'music-sandbox-sequencer' || genre === 'monster-ranch-breeder' || genre === 'language-cipher-decode' || genre === 'pet-tamagotchi-care' || genre === 'gladiator-arena-mgmt' || genre === 'mech-garage-customizer' || genre === 'hospital-clinic-tycoon' || genre === 'detective-forensics-lab' || genre === 'music-dj-turntable' || play === 'turntable-scratch-cue') return 'none';
  if (genre === 'air-traffic-control' || play === 'airspace-vector-draw' || genre === 'photography-safari' || play === 'camera-viewfinder-snap' || genre === 'time-loop-puzzle' || genre === 'survivors-bullet-heaven-3d') return 'topdown-steering';
  if (play === 'grapple-momentum') return 'grapple-pendulum';
  if (play === 'precision-platformer') return 'platformer-gravity';
  if (play === 'fighting-command') return 'fighting-frame-data';
  if (play === 'physics-slingshot') return 'ballistic-trajectory';
  if (play === 'grid-step-turn' || play === 'command-queue-program') return 'grid-discrete';
  if (play === 'turn-based' || play === 'dialogue-cross-examine') return 'turn-state-machine';
  if (play === 'pointer-tactile' || play === 'realtime-with-pause') return 'grid-discrete';
  if (play === 'twin-stick-aim' || play === 'stealth-line-of-sight') return 'topdown-steering';
  if (genre === 'custom') return 'custom';
  return 'arcade-kinematic';
}

export function inferPlayerModeForGenre(genre: GenreId, loop: LoopStyleId): PlayerModeId {
  if (genre === 'party-minigame') return 'local-versus-couch';
  if (genre === 'turn-based-jrpg' || genre === 'creature-collector' || genre === 'heist-caper-tactics' || genre === 'crowd-swarm-commander' || genre === 'mech-tactical-squad') return 'party-squad-ai';
  if (genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'board-tabletop' || genre === 'rts-4x' || genre === 'artillery-trajectory' || genre === 'sports-management-gm' || genre === 'gladiator-arena-mgmt') return 'vs-ai-duel';
  if (loop === 'time-attack-trial' || loop === 'daily-challenge' || genre === 'golf-precision' || genre === 'archery-wind-range' || genre === 'skate-trick-arcade' || genre === 'parkour-firstperson') return 'async-leaderboard';
  if (loop === 'endless-score-chase' || genre === 'falling-block-arcade' || genre === 'taxi-delivery-arcade' || genre === 'air-traffic-control' || genre === 'merge-evolution-puzzle' || genre === 'pinball-roguelike' || genre === 'music-dj-turntable') return 'solo-endless';
  if (genre === 'custom') return 'custom';
  return 'solo-campaign';
}

export function inferDifficultyForGenreAndLoop(genre: GenreId, loop: LoopStyleId): DifficultyCurveId {
  if (genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || loop === 'time-loop-reset-knowledge') return 'knowledge-gated-metroidbrainia';
  if (genre === 'air-traffic-control' || genre === 'delivery-courier-3d' || genre === 'hospital-clinic-tycoon' || loop === 'triage-shift-survival') return 'escalating-traffic-jam';
  if (genre === 'photography-safari' || genre === 'pet-tamagotchi-care' || loop === 'photo-album-expedition') return 'cozy-self-paced-goals';
  if (genre === 'sandbox-creative' || genre === 'visual-novel-narrative' || genre === 'tycoon-idle' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy' || genre === 'music-sandbox-sequencer' || genre === 'mech-garage-customizer') return 'sandbox-peaceful';
  if (genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'hidden-object-seek' || genre === 'courtroom-debate-mystery' || genre === 'pipe-circuit-routing' || genre === 'detective-forensics-lab' || loop === 'forensics-lab-case') return 'puzzle-hint-graduated';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'escape-room-adventure' || genre === 'sokoban-push-puzzle' || genre === 'golf-precision' || genre === 'physics-bridge-builder' || genre === 'laser-mirror-optics' || genre === 'ice-sliding-puzzle' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics' || loop === 'fold-par-blueprint') return 'fair-puzzle-par';
  if (genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'shopkeeper-merchant' || genre === 'colony-management' || genre === 'monster-ranch-breeder' || genre === 'alchemy-potion-craft' || genre === 'train-railroad-tycoon' || genre === 'merge-evolution-puzzle' || genre === 'ferry-boat-harbor-sim') return 'relaxed-cozy';
  if (genre === 'shmup-bullet-hell' || genre === 'fighting-duel' || genre === 'rhythm-music' || genre === 'rhythm-runner' || genre === 'rhythm-tactics-dungeon' || genre === 'music-dj-turntable' || genre === 'action-rpg-soulslike' || genre === 'parkour-firstperson' || genre === 'gravity-flip-platformer' || loop === 'dj-crowd-hype-set') return 'punishing-precision';
  if (genre === 'heist-caper-tactics' || genre === 'hacking-netrunner-sim' || genre === 'archeology-excavation' || genre === 'mining-drill-dig' || loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'sonar-hunt-evade' || loop === 'dig-upgrade-descend') return 'risk-reward-greed';
  if (genre === 'tower-climb-roguelike' || genre === 'deck-tactics-grid' || genre === 'pinball-roguelike' || genre === 'deck-city-builder') return 'roguelike-curse-pacts';
  if (loop === 'roguelike-run' && (genre === 'casino-dice-roguelike' || genre === 'auto-battler')) return 'ascension-tiered';
  if (loop === 'endless-score-chase' || loop === 'wave-survival' || loop === 'delivery-shift-rush' || loop === 'arena-gladiator-season' || genre === 'survivors-bullet-heaven-3d') return 'arcade-steep';
  if (genre === 'custom') return 'custom';
  return 'steady-ramp';
}

export function inferWorldGenForGenreAndLoop(genre: GenreId, loop: LoopStyleId): WorldGenId {
  if (genre === 'mining-drill-dig' || loop === 'dig-upgrade-descend') return 'mineral-vein-strata';
  if (genre === 'pipe-circuit-routing' || genre === 'laser-mirror-optics') return 'circuit-logic-board';
  if (genre === 'photography-safari' || loop === 'photo-album-expedition') return 'savanna-biome-zones';
  if (genre === 'air-traffic-control') return 'airway-corridor-hubs';
  if (genre === 'naval-maritime-combat' || genre === 'ferry-boat-harbor-sim') return 'island-archipelago';
  if (genre === 'tower-climb-roguelike') return 'vertical-tower-floors';
  if (genre === 'train-railroad-tycoon') return 'railway-network-graph';
  if (genre === 'space-trading-freelancer') return 'star-lane-trade-web';
  if (genre === 'archeology-excavation') return 'layered-dig-strata';
  if (genre === 'submarine-sonar-sim') return 'cave-cellular-automata';
  if (genre === 'rhythm-tactics-dungeon') return 'dungeon-bsp-rooms';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike' || genre === 'deck-tactics-grid' || genre === 'pinball-roguelike' || genre === 'deck-city-builder' || loop === 'procedural-expedition-map') return 'branching-nodes';
  if (genre === 'colony-management') return 'infinite-chunk-biome';
  if (genre === 'topdown-rpg-roguelike' || genre === 'dungeon-crawler-fp') return 'procedural-rooms';
  if (genre === 'creature-collector' || genre === 'turn-based-jrpg') return 'overworld-plus-encounters';
  if (genre === 'racing-driving' || genre === 'rail-shooter' || genre === 'rhythm-runner' || genre === 'parkour-firstperson') return 'procedural-track-spline';
  if (genre === 'puzzle-match-logic' || genre === 'word-trivia' || genre === 'board-tabletop' || genre === 'falling-block-arcade' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'hacking-netrunner-sim' || genre === 'merge-evolution-puzzle' || genre === 'ice-sliding-puzzle' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics') return 'board-seeded';
  if (genre === 'sandbox-creative' || genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'farming-life-sim' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'open-chunked';
  if (genre === 'action-survivor' || genre === 'survivors-bullet-heaven-3d' || genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'party-minigame' || genre === 'shopkeeper-merchant' || genre === 'typing-combat' || genre === 'alchemy-potion-craft' || genre === 'music-sandbox-sequencer' || genre === 'monster-ranch-breeder' || genre === 'pet-tamagotchi-care' || genre === 'gladiator-arena-mgmt' || genre === 'mech-garage-customizer' || genre === 'crowd-swarm-commander' || genre === 'hospital-clinic-tycoon' || genre === 'music-dj-turntable' || genre === 'archery-wind-range') return 'arena-single';
  if (loop === 'endless-score-chase') return 'procedural-endless';
  if (genre === 'custom') return 'custom';
  return 'authored-levels';
}

export * from './matrix-axes-ext.ts';
export * from './matrix-axes-adv.ts';
export * from './matrix-axes-ops.ts';
