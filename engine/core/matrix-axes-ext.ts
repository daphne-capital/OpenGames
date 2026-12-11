/**
 * Extended Orthogonal Game Matrix Axes (Axes 13-16; Axes 17-28 live in `matrix-axes-adv.ts`):
 * - Axis 13: HUD Chrome & Diegetic Style (`HUD_STYLE_IDS`, 28 styles)
 * - Axis 14: Emotional Tone & Narrative Voice (`TONE_IDS`, 24 tones)
 * - Axis 15: Lighting Mood & Atmosphere (`LIGHTING_MOOD_IDS`, 24 moods)
 * - Axis 16: Meta-Progression & Persistence (`META_PROGRESSION_IDS`, 20 metas)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId } from './genre-catalog.ts';
import type { LoopStyleId, SettingId } from './matrix-axes.ts';
import {
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_TONE_SCALES,
  TONE_IDS,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isToneId,
  type HudStyleId,
  type RuntimeLightingMood,
  type ToneId,
} from './runtime-recipes.ts';
import type { LightingMoodId, MetaProgressionId } from './types.ts';

export {
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  TONE_IDS,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isToneId,
  type HudStyleId,
  type ToneId,
};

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
  'minimal-floating-pips': { id: 'minimal-floating-pips', label: 'Minimal Floating Pips', layoutCue: 'Compact iconographic pips and counter pills hugging viewport corners', borderTreatment: 'Ultra-light translucent pill chips with crisp contrast dots' },
  'art-deco-marquee': { id: 'art-deco-marquee', label: 'Art Deco Gilded Marquee', layoutCue: 'Symmetrical top fanfare crest with brass-framed score and multiplier', borderTreatment: 'Stepped gold-leaf geometric corners on obsidian enamel' },
  'hand-drawn-sketch': { id: 'hand-drawn-sketch', label: 'Hand-Drawn Sketch Margin', layoutCue: 'Graphite margin tallies, hand-inked heart icons, and paper tape notes', borderTreatment: 'Organic double-sketched ink strokes on textured paper card' },
  'glass-frosted-card': { id: 'glass-frosted-card', label: 'Frosted Glass Cards', layoutCue: 'Floating translucent metric tiles with soft specular top-edge sheen', borderTreatment: '1px luminous rim stroke over subtle frosted backdrop blur' },
  'retro-lcd-bezel': { id: 'retro-lcd-bezel', label: 'Handheld LCD Bezel', layoutCue: 'Dot-matrix segmented status bar with battery/stage indicator LEDs', borderTreatment: 'Recessed matte olive/slate handheld bezel with 4-shade LCD cells' },
  'sonar-scope-dial': { id: 'sonar-scope-dial', label: 'Sonar Scope Dial', layoutCue: 'Circular sweep bearing ring, depth/pressure gauge, and ping telemetry strip', borderTreatment: 'Phosphor-etched circular reticle bezel with radial degree ticks' },
  'courtroom-evidence-bar': { id: 'courtroom-evidence-bar', label: 'Courtroom Evidence Bar', layoutCue: 'Bottom testimony ribbon, witness credibility meter, and exhibit drawer', borderTreatment: 'Gilded gavel-framed docket strip with crisp brass tabs' },
  'potion-shelf-ribbon': { id: 'potion-shelf-ribbon', label: 'Apothecary Potion Shelf', layoutCue: 'Labeled vial rack, cauldron heat gauge, and parchment order slips', borderTreatment: 'Carved oak shelf rail with wax-sealed reagent badges' },
  'railroad-timetable': { id: 'railroad-timetable', label: 'Railroad Timetable Board', layoutCue: 'Split-flap schedule strip, locomotive budget counter, and route signal lights', borderTreatment: 'Enamel station-board framing with brass rivets and tabular clocks' },
  'brutalist-monolith-bar': { id: 'brutalist-monolith-bar', label: 'Brutalist Monolith Bar', layoutCue: 'Heavy typographic slabs, razor-sharp telemetry blocks, and high-contrast bars', borderTreatment: 'Zero-radius solid concrete slab borders with stark geometric dividers' },
  'camera-viewfinder-hud': { id: 'camera-viewfinder-hud', label: 'Camera Viewfinder HUD', layoutCue: 'Corner crop brackets, focal-zoom telemetry, film counter, and shutter indicator', borderTreatment: 'Crisp optical reticle framing with unobtrusive hairline exposure readouts' },
  'atc-radar-strip': { id: 'atc-radar-strip', label: 'ATC Flight-Strip Radar Bar', layoutCue: 'Side flight-strip queue, altitude/heading tags, and runway clearance indicators', borderTreatment: 'Phosphor-green radar bezel with crisp tabular callsign tags' },
  'zen-calligraphy-bar': { id: 'zen-calligraphy-bar', label: 'Zen Calligraphy Ribbon', layoutCue: 'Minimal brush-stroked ink seals, calm vertical spacers, and subtle paper balance', borderTreatment: 'Washi paper strip bordered by fine sumi-ink rules and vermilion chop stamp' },
  'gladiator-banner-crest': { id: 'gladiator-banner-crest', label: 'Gladiator Banner & Crest', layoutCue: 'Top crimson standards, crowd-favor laurel gauge, and bronze match-round plates', borderTreatment: 'Engraved Roman bronze plaques accented with imperial crimson ribbon trim' },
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
  'bittersweet-nostalgic': makeToneRecipe('bittersweet-nostalgic', 'Bittersweet & Nostalgic', 'Warm memory-tinted captions with gentle lingering resonance'),
  'mythic-solemn': makeToneRecipe('mythic-solemn', 'Mythic & Solemn', 'Ceremonial inscriptions, deliberate weight, and stately gravity'),
  'mischievous-heist': makeToneRecipe('mischievous-heist', 'Mischievous Caper', 'Sly jazz-age quips, crisp vault snaps, and playful swagger'),
  'surreal-dreamlike': makeToneRecipe('surreal-dreamlike', 'Surreal & Dreamlike', 'Uncanny hushed whispers, soft transitions, and floating reverie'),
  'hardboiled-cynical': makeToneRecipe('hardboiled-cynical', 'Hardboiled & Cynical', 'Dry world-weary noir monologues and stark matter-of-fact feedback'),
  'cozy-pastoral-warm': makeToneRecipe('cozy-pastoral-warm', 'Cozy Pastoral Warmth', 'Sunlit rural hospitality, gentle acoustic flourishes, and unhurried charm'),
  'frantic-slapstick': makeToneRecipe('frantic-slapstick', 'Frantic Slapstick Chaos', 'Boisterous cartoon chaos, rubbery bounce cues, and escalating comic gags'),
  'occult-esoteric': makeToneRecipe('occult-esoteric', 'Occult & Esoteric', 'Cryptic alchemical inscriptions, hushed arcane resonance, and mythic awe'),
  'hopeful-solarpunk': makeToneRecipe('hopeful-solarpunk', 'Hopeful Solarpunk', 'Optimistic craft stewardship, sunlit community wins, and bright tactile chimes'),
  'serene-contemplative': makeToneRecipe('serene-contemplative', 'Serene & Contemplative', 'Quiet mindful cadence, tranquil stillness, and minimal unhurried copy'),
  'triumphant-sporting': makeToneRecipe('triumphant-sporting', 'Triumphant Sporting', 'Roaring crowd energy, crisp announcer callouts, and championship fanfare'),
  'eccentric-whimsy': makeToneRecipe('eccentric-whimsy', 'Eccentric & Offbeat Whimsy', 'Playfully oddball charm, surprising visual gags, and charmingly weird flair'),
  'investigative-cerebral': makeToneRecipe('investigative-cerebral', 'Investigative & Cerebral', 'Methodical clue-linking breakthroughs, crisp deductions, and eureka beats'),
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
  'aurora-polar': makeLightingRecipe('aurora-polar', 'Polar Aurora Shimmer'),
  'volcanic-ember': makeLightingRecipe('volcanic-ember', 'Volcanic Ember Glow'),
  'underwater-caustics': makeLightingRecipe('underwater-caustics', 'Sunlit Reef Caustics'),
  'eclipse-crimson': makeLightingRecipe('eclipse-crimson', 'Crimson Solar Eclipse'),
  'foggy-gaslamp': makeLightingRecipe('foggy-gaslamp', 'Foggy Gaslamp Alley'),
  'neon-rain-wet': makeLightingRecipe('neon-rain-wet', 'Wet Neon Rain Reflections'),
  'sunlit-dust-motes': makeLightingRecipe('sunlit-dust-motes', 'Sunlit Dust Motes'),
  'biolum-cavern-indigo': makeLightingRecipe('biolum-cavern-indigo', 'Bioluminescent Indigo Cavern'),
  'zen-morning-mist': makeLightingRecipe('zen-morning-mist', 'Zen Morning Garden Mist'),
  'fluorescent-mall-haze': makeLightingRecipe('fluorescent-mall-haze', 'Fluorescent 1980s Mall Haze'),
  'torchlit-colosseum': makeLightingRecipe('torchlit-colosseum', 'Torchlit Colosseum Night'),
  'savanna-golden-dust': makeLightingRecipe('savanna-golden-dust', 'Savanna Golden Dust Haze'),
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
  'daily-streak-calendar': makeMetaRecipe('daily-streak-calendar', 'Daily Streak Calendar', 'Complete deterministic daily boards to maintain calendar streak medals'),
  'town-hub-rebuild': makeMetaRecipe('town-hub-rebuild', 'Town Hub Reconstruction', 'Invest expedition salvage into persistent hub buildings and vendors'),
  'deck-relic-collection': makeMetaRecipe('deck-relic-collection', 'Deck & Relic Collection', 'Unlock synergy cards, relics, and ascension modifiers across runs'),
  'season-ladder-elo': makeMetaRecipe('season-ladder-elo', 'Seasonal Elo Ladder', 'Climb ranked match divisions and track season win streaks vs rivals'),
  'museum-artifact-gallery': makeMetaRecipe('museum-artifact-gallery', 'Museum Artifact Gallery', 'Curate excavated relics across themed museum wings and rare collections'),
  'recipe-grimoire-book': makeMetaRecipe('recipe-grimoire-book', 'Alchemy Recipe Grimoire', 'Discover, record, and master reagent combinations in an illustrated tome'),
  'fleet-garage-hangar': makeMetaRecipe('fleet-garage-hangar', 'Fleet Garage & Hangar', 'Acquire, refit, and customize ships, trains, or chassis between runs'),
  'photo-field-journal': makeMetaRecipe('photo-field-journal', 'Photo Field Journal', 'Fill curated wildlife album pages with gold-rated poses and rare sightings'),
  'knowledge-clue-board': makeMetaRecipe('knowledge-clue-board', 'Knowledge Clue Board', 'Retain decoded rules, passwords, and timeline deductions across resets'),
  'gladiator-hall-of-fame': makeMetaRecipe('gladiator-hall-of-fame', 'Gladiator Hall of Fame', 'Immortalize champion gladiators, trophies, and renown across arena seasons'),
  'blueprint-tech-tree': makeMetaRecipe('blueprint-tech-tree', 'Blueprint Tech Tree', 'Research modular parts, drill upgrades, and engineering blueprints between runs'),
  custom: makeMetaRecipe('custom', 'Custom Meta-Progression', 'Bespoke cross-session persistence defined in DESIGN.md'),
};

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

export function inferHudStyleForArtAndGenre(art: ArtStyleId, genre: GenreId): HudStyleId {
  if (genre === 'photography-safari') return 'camera-viewfinder-hud';
  if (genre === 'air-traffic-control') return 'atc-radar-strip';
  if (genre === 'gladiator-arena-mgmt') return 'gladiator-banner-crest';
  if (art === 'minimal-zen-sand' || art === 'ceramic-kintsugi') return 'zen-calligraphy-bar';
  if (genre === 'submarine-sonar-sim') return 'sonar-scope-dial';
  if (genre === 'courtroom-debate-mystery') return 'courtroom-evidence-bar';
  if (genre === 'alchemy-potion-craft') return 'potion-shelf-ribbon';
  if (genre === 'train-railroad-tycoon') return 'railroad-timetable';
  if (art === 'retro-crt' || art === 'analog-vhs' || art === 'blueprint-schematic' || art === 'steampunk-blueprint' || art === 'amber-phosphor-crt' || art === 'hologram-wire' || art === 'neon-synth-grid' || genre === 'typing-combat' || genre === 'hacking-netrunner-sim') return 'crt-terminal';
  if (art === 'retro-gb-4shade' || genre === 'pet-tamagotchi-care') return 'retro-lcd-bezel';
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'monochrome-1bit' || art === 'isometric-pixel' || art === 'retro-ega-16' || art === 'pico-micro-pixel' || art === 'retro-cga-4color' || art === 'retro-amiga-copper') return 'pixel-frame';
  if (art === 'art-deco-gilded' || art === 'obsidian-gold-lacquer' || art === 'marble-neoclassical') return 'art-deco-marquee';
  if (art === 'frosted-glass' || art === 'vaporwave-mallsoft') return 'glass-frosted-card';
  if (art === 'brutalist-concrete') return 'brutalist-monolith-bar';
  if (art === 'chalkboard-sketch' || art === 'gouache-storybook' || art === 'paper-theater' || art === 'pastel-chalk-soft' || art === 'pastel-crayon-sketch' || art === 'folk-paper-cutout' || art === 'zine-collage') return 'hand-drawn-sketch';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s' || art === 'cel-comic-noir') return 'comic-speech';
  if (genre === 'mystery-detective' || genre === 'escape-room-adventure' || genre === 'hidden-object-seek' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode') return 'typewriter-dossier';
  if (genre === 'sports-arcade' || genre === 'racing-driving' || genre === 'golf-precision' || genre === 'skate-trick-arcade' || genre === 'sports-management-gm' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'broadcast-scoreboard';
  if (genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'creature-collector' || genre === 'monster-ranch-breeder') return 'rpg-spellbook';
  if (art === 'hand-painted-parchment' || art === 'dark-gothic' || art === 'sumi-e-wash' || art === 'tarot-occult' || art === 'alchemy-manuscript' || art === 'linocut-woodcut' || art === 'nordic-tapestry' || art === 'copperplate-etching' || art === 'woodcut-grimoire') return 'parchment-ribbon';
  if (art === 'watercolor-storybook' || art === 'cozy-pastel' || art === 'botanical-herbarium' || art === 'embroidered-textile' || art === 'kawaii-sticker' || art === 'porcelain-delft' || art === 'solarpunk-ceramic' || art === 'biolum-coral-reef') return 'storybook-banner';
  if (art === 'risograph-duotone' || art === 'cel-oceanic' || art === 'terracotta-fresco' || art === 'isometric-bauhaus' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'music-sandbox-sequencer' || genre === 'merge-evolution-puzzle' || genre === 'ice-sliding-puzzle') return 'minimal-floating-pips';
  if (art === 'minimalist-bauhaus' || art === 'noir-monochrome') return 'minimal-floating';
  if (art === 'orbital-hdr' || art === 'sci-fi-industrial' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || art === 'cassette-futurism' || art === 'neon-noir-rain' || genre === 'flight-space-sim' || genre === 'fps-tps-shooter' || genre === 'mech-vehicular-combat' || genre === 'mech-garage-customizer' || genre === 'space-trading-freelancer' || genre === 'mining-drill-dig') return 'cockpit-mfd';
  if (genre === 'tower-defense' || genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'board-tabletop' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'shopkeeper-merchant' || genre === 'heist-caper-tactics' || genre === 'naval-maritime-combat' || genre === 'deck-tactics-grid' || genre === 'archeology-excavation' || genre === 'physics-bridge-builder' || genre === 'pipe-circuit-routing' || genre === 'laser-mirror-optics' || genre === 'crowd-swarm-commander') return 'tactical-bezel';
  if (genre === 'custom') return 'custom';
  return 'arcade-marquee';
}

export function inferToneForSettingAndArt(setting: SettingId, art: ArtStyleId): ToneId {
  if (setting === 'zen-kyoto-garden' || art === 'minimal-zen-sand' || art === 'ceramic-kintsugi') return 'serene-contemplative';
  if (setting === 'roman-colosseum-arena') return 'triumphant-sporting';
  if (setting === 'clockwork-observatory' || art === 'copperplate-etching' || art === 'steampunk-blueprint') return 'investigative-cerebral';
  if (art === 'folk-paper-cutout' || art === 'pastel-crayon-sketch') return 'eccentric-whimsy';
  if (art === 'neon-noir-rain' || art === 'cel-comic-noir') return 'hardboiled-cynical';
  if (art === 'alchemy-manuscript' || art === 'woodcut-grimoire') return 'occult-esoteric';
  if (art === 'solarpunk-ceramic') return 'hopeful-solarpunk';
  if (setting === 'victorian-london-fog' || setting === 'haunted-mansion-estate' || setting === 'horror-eldritch' || setting === 'dark-medieval' || setting === 'noir-detective-1940s' || art === 'dark-gothic' || art === 'noir-monochrome' || art === 'analog-vhs' || art === 'tarot-occult' || art === 'linocut-woodcut') return 'tense-suspense';
  if (setting === 'cozy-train-express') return 'cozy-pastoral-warm';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || setting === 'coral-lagoon-atoll' || art === 'cozy-pastel' || art === 'watercolor-storybook' || art === 'embroidered-textile' || art === 'pastel-chalk-soft' || art === 'porcelain-delft' || art === 'biolum-coral-reef') return 'cozy-wholesome';
  if (setting === 'dreamcore-surreal') return 'surreal-dreamlike';
  if (setting === 'suburban-1990s-nostalgia' || setting === 'retro-1970s-space-age' || setting === 'retro-1980s-mall' || art === 'risograph-duotone' || art === 'paper-theater' || art === 'cassette-futurism' || art === 'vaporwave-mallsoft') return 'bittersweet-nostalgic';
  if (setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'ancient-egypt-desert' || setting === 'aztec-mesoamerican' || setting === 'volcanic-forge-citadel' || art === 'terracotta-fresco' || art === 'nordic-tapestry' || art === 'obsidian-gold-lacquer' || art === 'marble-neoclassical') return 'mythic-solemn';
  if (setting === 'post-apocalyptic' || setting === 'biopunk-organic' || setting === 'subterranean-mine-shaft' || setting === 'airspace-control-tower' || art === 'tactical-clean' || art === 'sci-fi-industrial' || art === 'brutalist-concrete' || art === 'amber-phosphor-crt') return 'gritty-tactical';
  if (art === 'blueprint-schematic' || art === 'minimalist-bauhaus' || art === 'isometric-bauhaus' || art === 'frosted-glass' || art === 'vector-wireframe' || art === 'hologram-wire') return 'cerebral-clinical';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s' || art === 'zine-collage') return 'campy-pulp';
  if (setting === 'high-fantasy' || setting === 'mythic-eastern' || setting === 'floating-sky-islands' || setting === 'arabian-desert-bazaar' || setting === 'safari-savanna-reserve' || art === 'ink-cel-manga' || art === 'cel-oceanic') return 'heroic-epic';
  if (setting === 'underwater-abyss' || setting === 'arctic-expedition' || setting === 'alpine-mountain-peak' || setting === 'deep-cave-crystalline' || art === 'sumi-e-wash') return 'melancholic-poetic';
  if (setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'voxel-blocky' || art === 'gouache-storybook' || art === 'kawaii-sticker' || art === 'pico-micro-pixel') return 'whimsical-playful';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'arcade-kinetic';
}

export function inferLightingMoodForSettingAndArt(setting: SettingId, art: ArtStyleId): LightingMoodId {
  if (setting === 'zen-kyoto-garden' || art === 'minimal-zen-sand') return 'zen-morning-mist';
  if (setting === 'retro-1980s-mall' || art === 'vaporwave-mallsoft') return 'fluorescent-mall-haze';
  if (setting === 'roman-colosseum-arena') return 'torchlit-colosseum';
  if (setting === 'safari-savanna-reserve') return 'savanna-golden-dust';
  if (setting === 'victorian-london-fog') return 'foggy-gaslamp';
  if (art === 'neon-noir-rain') return 'neon-rain-wet';
  if (setting === 'deep-cave-crystalline' || setting === 'subterranean-mine-shaft') return 'biolum-cavern-indigo';
  if (art === 'alchemy-manuscript' || art === 'terracotta-fresco' || art === 'copperplate-etching' || setting === 'cozy-train-express' || setting === 'clockwork-observatory') return 'sunlit-dust-motes';
  if (art === 'bioluminescent-abyss' || setting === 'underwater-abyss' || setting === 'biopunk-organic') return 'abyssal-biolum';
  if (art === 'cel-oceanic' || art === 'biolum-coral-reef' || setting === 'coral-lagoon-atoll') return 'underwater-caustics';
  if (art === 'tarot-occult' || art === 'obsidian-gold-lacquer' || art === 'woodcut-grimoire') return 'eclipse-crimson';
  if (setting === 'prehistoric-primal' || setting === 'volcanic-forge-citadel') return 'volcanic-ember';
  if (setting === 'arctic-expedition' || setting === 'alpine-mountain-peak' || art === 'nordic-tapestry') return 'aurora-polar';
  if (art === 'noir-monochrome' || art === 'monochrome-1bit' || art === 'linocut-woodcut' || art === 'cel-comic-noir' || setting === 'noir-detective-1940s' || setting === 'haunted-mansion-estate') return 'noir-chiaroscuro';
  if (art === 'neon-cyber' || art === 'synthwave-vapor' || art === 'neon-synth-grid' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || art === 'hologram-wire' || art === 'amber-phosphor-crt' || art === 'retro-cga-4color' || art === 'retro-amiga-copper' || setting === 'cyberpunk-metro') return 'neon-night';
  if (art === 'dark-gothic' || art === 'steampunk-brass' || art === 'ceramic-kintsugi' || setting === 'dark-medieval') return 'candlelit-warm';
  if (art === 'minimalist-bauhaus' || art === 'isometric-bauhaus' || art === 'blueprint-schematic' || art === 'steampunk-blueprint' || art === 'chalkboard-sketch' || art === 'porcelain-delft' || art === 'zine-collage' || art === 'marble-neoclassical' || setting === 'airspace-control-tower') return 'studio-flat';
  if (setting === 'western-frontier' || setting === 'post-apocalyptic' || setting === 'ancient-egypt-desert' || setting === 'arabian-desert-bazaar' || setting === 'aztec-mesoamerican' || art === 'mosaic-byzantine') return 'harsh-desert';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel' || art === 'kawaii-sticker' || art === 'frosted-glass' || art === 'pastel-chalk-soft' || art === 'pastel-crayon-sketch' || art === 'folk-paper-cutout' || art === 'solarpunk-ceramic') return 'dawn-pastel';
  if (setting === 'horror-eldritch' || art === 'sumi-e-wash' || art === 'brutalist-concrete' || art === 'risograph-duotone') return 'overcast-mist';
  if (setting === 'sci-fi-space' || setting === 'retro-1970s-space-age' || art === 'orbital-hdr' || art === 'cassette-futurism') return 'moonlit-silver';
  if (setting === 'high-fantasy' || setting === 'pirate-maritime' || setting === 'floating-sky-islands' || setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'suburban-1990s-nostalgia' || setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'gouache-storybook' || art === 'paper-theater') return 'golden-hour';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'golden-hour';
}

export function inferMetaProgressionForGenreAndLoop(genre: GenreId, loop: LoopStyleId): MetaProgressionId {
  if (genre === 'photography-safari' || loop === 'photo-album-expedition') return 'photo-field-journal';
  if (genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || loop === 'time-loop-reset-knowledge') return 'knowledge-clue-board';
  if (genre === 'gladiator-arena-mgmt' || loop === 'arena-gladiator-season') return 'gladiator-hall-of-fame';
  if (genre === 'mining-drill-dig' || genre === 'mech-garage-customizer' || loop === 'dig-upgrade-descend') return 'blueprint-tech-tree';
  if (genre === 'archeology-excavation') return 'museum-artifact-gallery';
  if (genre === 'alchemy-potion-craft') return 'recipe-grimoire-book';
  if (genre === 'train-railroad-tycoon' || genre === 'space-trading-freelancer' || genre === 'submarine-sonar-sim' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'fleet-garage-hangar';
  if (loop === 'idle-prestige' || genre === 'tycoon-idle') return 'prestige-reset';
  if (loop === 'daily-challenge' || genre === 'word-trivia') return 'daily-streak-calendar';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike' || genre === 'deck-tactics-grid' || genre === 'tower-climb-roguelike') return 'deck-relic-collection';
  if (genre === 'city-base-builder' || genre === 'colony-management' || genre === 'shopkeeper-merchant') return 'town-hub-rebuild';
  if (loop === 'tournament-bracket' || genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'sports-management-gm') return 'season-ladder-elo';
  if (loop === 'narrative-chapters' || loop === 'courtroom-trial-arc' || genre === 'visual-novel-narrative' || genre === 'mystery-detective' || genre === 'courtroom-debate-mystery') return 'branching-endings';
  if (genre === 'platformer-metroidvania' || genre === 'escape-room-adventure') return 'ability-gate-keys';
  if (genre === 'turn-based-jrpg' || genre === 'action-rpg-soulslike' || genre === 'tactical-srpg') return 'skill-tree-rpg';
  if (genre === 'creature-collector' || genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim' || genre === 'monster-ranch-breeder' || genre === 'pet-tamagotchi-care' || genre === 'merge-evolution-puzzle') return 'unlock-codex';
  if (loop === 'roguelike-run' || loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'procedural-expedition-map') return 'meta-currency-shop';
  if (loop === 'puzzle-pack' || loop === 'stage-campaign' || loop === 'time-attack-trial' || loop === 'mystery-case-deduction') return 'star-rating-mastery';
  if (loop === 'endless-score-chase' || loop === 'match-versus') return 'score-only';
  if (genre === 'custom') return 'custom';
  return 'meta-currency-shop';
}
