/**
 * Extended Orthogonal Game Matrix Axes (Axes 13-16; Axes 17-24 in `matrix-axes-adv.ts`, Axes 25-36 in `matrix-axes-ops.ts`):
 * - Axis 13: HUD Chrome & Diegetic Style (`HUD_STYLE_IDS`, 36 styles)
 * - Axis 14: Emotional Tone & Narrative Voice (`TONE_IDS`, 28 tones)
 * - Axis 15: Lighting Mood & Atmosphere (`LIGHTING_MOOD_IDS`, 32 moods)
 * - Axis 16: Meta-Progression & Persistence (`META_PROGRESSION_IDS`, 28 metas)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId } from './genre-catalog.ts';
import type { LoopStyleId, SettingId } from './matrix-axes.ts';
import {
  HUD_STYLE_IDS, LIGHTING_MOOD_IDS, META_PROGRESSION_IDS,
  RUNTIME_LIGHTING_MOODS, RUNTIME_META_DEFAULTS, RUNTIME_TONE_SCALES, TONE_IDS,
  isHudStyleId, isLightingMoodId, isMetaProgressionId, isToneId,
  type HudStyleId, type RuntimeLightingMood, type ToneId,
} from './runtime-recipes.ts';
import type { LightingMoodId, MetaProgressionId } from './types.ts';

export {
  HUD_STYLE_IDS, LIGHTING_MOOD_IDS, META_PROGRESSION_IDS, TONE_IDS,
  isHudStyleId, isLightingMoodId, isMetaProgressionId, isToneId,
  type HudStyleId, type ToneId,
};

export interface HudStyleRecipe {
  readonly id: HudStyleId; readonly label: string; readonly layoutCue: string; readonly borderTreatment: string;
}
export interface ToneRecipe {
  readonly id: ToneId; readonly label: string; readonly juiceScale: number; readonly copyVoice: string;
}
export interface LightingMoodRecipe extends RuntimeLightingMood {
  readonly id: LightingMoodId; readonly label: string;
}
export interface MetaProgressionRecipe {
  readonly id: MetaProgressionId; readonly label: string; readonly persistKeys: readonly string[];
  readonly hudBadgeFormat: string; readonly usesSaveStore: boolean; readonly replayHook: string;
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
  'art-nouveau-filigree': { id: 'art-nouveau-filigree', label: 'Art Nouveau Filigree Frame', layoutCue: 'Flowing whiplash botanical corner arches with gilded serif counters', borderTreatment: 'Organic gilt-brass tendril curves over cream enamel cards' },
  'medical-triage-chart': { id: 'medical-triage-chart', label: 'Medical Triage Chart', layoutCue: 'Color-coded acuity queue, vitals strip, and ward capacity gauge', borderTreatment: 'Crisp clinical clipboard framing with high-contrast status bands' },
  'dj-mixer-deck': { id: 'dj-mixer-deck', label: 'DJ Mixer & Turntable Deck', layoutCue: 'Dual BPM pitch sliders, crossfader rail, and crowd-hype VU meter', borderTreatment: 'Brushed anodized console plate with glowing LED level segments' },
  'carved-stone-tablet': { id: 'carved-stone-tablet', label: 'Carved Stone & Jade Tablet', layoutCue: 'Chiseled glyph cartouches, relic medallions, and stepped stone meters', borderTreatment: 'Beveled jade or runestone relief slabs with inlaid mineral trim' },
  'bamboo-scroll-strip': { id: 'bamboo-scroll-strip', label: 'Bamboo Scroll Strip', layoutCue: 'Vertical bamboo-slat header strip with crimson hanko rank seals', borderTreatment: 'Bound woven bamboo rail over pale washi parchment cards' },
  'hologram-glass-arc': { id: 'hologram-glass-arc', label: 'Hologram Glass Arc', layoutCue: 'Curved translucent holo-arcs framing reticle telemetry and shields', borderTreatment: 'Prismatic luminous cyan/violet glass rim with subtle scan ticks' },
  'newspaper-broadsheet': { id: 'newspaper-broadsheet', label: 'Newspaper Broadsheet', layoutCue: 'Columnar newsprint masthead, printed headlines, and ink score boxes', borderTreatment: 'Crisp double-rule broadsheet borders on warm newsprint stock' },
  'arcade-neon-bezel': { id: 'arcade-neon-bezel', label: 'Arcade Neon Bezel', layoutCue: 'Cabinet-framed 1UP/HI-SCORE marquee, credit lamps, and glowing lives', borderTreatment: 'Saturated neon tube trim hugging dark matte arcade cabinet bezel' },
  custom: { id: 'custom', label: 'Custom World-Themed HUD', layoutCue: 'Bespoke mountHud tailored to the game fiction', borderTreatment: 'Matched to meta.artStyle CSS variables' },
};

const makeToneRecipe = (id: ToneId, label: string, copyVoice: string): ToneRecipe => ({ id, label, juiceScale: RUNTIME_TONE_SCALES[id], copyVoice });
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
  'reverent-ceremonial': makeToneRecipe('reverent-ceremonial', 'Reverent & Ceremonial', 'Measured ritual cadence, carved inscriptions, and sacred resonance'),
  'playful-tactile': makeToneRecipe('playful-tactile', 'Playful & Tactile', 'Crisp physical clicks, bouncy toybox delight, and satisfying snaps'),
  'clinical-urgent': makeToneRecipe('clinical-urgent', 'Clinical & Urgent', 'Terse diagnostic readouts, calm triage discipline, and high-stakes clarity'),
  'swagger-street-style': makeToneRecipe('swagger-street-style', 'Swagger & Street Style', 'Confident rhythm callouts, stylish drop hype, and kinetic flair'),
  custom: makeToneRecipe('custom', 'Custom Narrative Tone', 'Bespoke voice and feedback pacing defined in DESIGN.md'),
};

const makeLightingRecipe = (id: LightingMoodId, label: string): LightingMoodRecipe => ({ id, label, ...RUNTIME_LIGHTING_MOODS[id] });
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
  'jade-canopy-dapple': makeLightingRecipe('jade-canopy-dapple', 'Jade Jungle Canopy Dapple'),
  'aegean-sunset-amber': makeLightingRecipe('aegean-sunset-amber', 'Aegean Sunset Amber'),
  'nordic-fjord-twilight': makeLightingRecipe('nordic-fjord-twilight', 'Nordic Fjord Twilight'),
  'club-strobe-magenta': makeLightingRecipe('club-strobe-magenta', 'Club Strobe Magenta'),
  'bamboo-emerald-mist': makeLightingRecipe('bamboo-emerald-mist', 'Bamboo Emerald Mist'),
  'lighthouse-beacon-fog': makeLightingRecipe('lighthouse-beacon-fog', 'Lighthouse Beacon Fog'),
  'arcade-blacklight-uv': makeLightingRecipe('arcade-blacklight-uv', 'Arcade Blacklight UV'),
  'celestial-starlight': makeLightingRecipe('celestial-starlight', 'Celestial Starlight'),
  custom: makeLightingRecipe('custom', 'Custom Lighting Mood'),
};

const makeMetaRecipe = (id: MetaProgressionId, label: string, replayHook: string): MetaProgressionRecipe => ({ id, label, ...RUNTIME_META_DEFAULTS[id], replayHook });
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
  'clinic-wing-expansion': makeMetaRecipe('clinic-wing-expansion', 'Clinic Wing Expansion', 'Reinvest shift grants into specialized hospital wings and diagnostic gear'),
  'forensic-case-archive': makeMetaRecipe('forensic-case-archive', 'Forensic Case Archive', 'Build a solved-case dossier cabinet unlocking harder lab clearances'),
  'record-crate-vinyls': makeMetaRecipe('record-crate-vinyls', 'Record Crate & Vinyls', 'Collect rare stems, vinyl pressings, and club venues across headline sets'),
  'temple-relic-pantheon': makeMetaRecipe('temple-relic-pantheon', 'Temple Relic Pantheon', 'Enshrine recovered jade/runic relics to awaken pantheon blessings'),
  'dojo-belt-mastery': makeMetaRecipe('dojo-belt-mastery', 'Dojo Belt & Kata Mastery', 'Earn colored martial belts and master disciplined kata trials across ranks'),
  'lighthouse-logbook': makeMetaRecipe('lighthouse-logbook', 'Lighthouse Keeper Logbook', 'Record passing vessels, coastal storms, and harbor discoveries across nights'),
  'arcade-cabinet-trophies': makeMetaRecipe('arcade-cabinet-trophies', 'Arcade Cabinet Trophies', 'Claim cabinet high-score initials, golden tokens, and showcase shelf trophies'),
  'constellation-star-chart': makeMetaRecipe('constellation-star-chart', 'Constellation Star Chart', 'Chart newly discovered stars and link celestial constellations across voyages'),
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
  if (genre === 'hospital-clinic-tycoon') return 'medical-triage-chart';
  if (genre === 'music-dj-turntable') return 'dj-mixer-deck';
  if (art === 'art-nouveau-mucha' || art === 'persian-miniature-gold') return 'art-nouveau-filigree';
  if (art === 'mayan-jade-carving' || art === 'nordic-runestone' || art === 'greek-terracotta-vase') return 'carved-stone-tablet';
  if (genre === 'photography-safari') return 'camera-viewfinder-hud';
  if (genre === 'air-traffic-control') return 'atc-radar-strip';
  if (genre === 'gladiator-arena-mgmt') return 'gladiator-banner-crest';
  if (art === 'minimal-zen-sand' || art === 'ceramic-kintsugi' || art === 'chinese-gongbi-silk') return 'zen-calligraphy-bar';
  if (genre === 'submarine-sonar-sim') return 'sonar-scope-dial';
  if (genre === 'courtroom-debate-mystery') return 'courtroom-evidence-bar';
  if (genre === 'alchemy-potion-craft') return 'potion-shelf-ribbon';
  if (genre === 'train-railroad-tycoon') return 'railroad-timetable';
  if (art === 'retro-crt' || art === 'analog-vhs' || art === 'blueprint-schematic' || art === 'steampunk-blueprint' || art === 'amber-phosphor-crt' || art === 'hologram-wire' || art === 'neon-synth-grid' || art === 'cyber-hologram-ui' || genre === 'typing-combat' || genre === 'hacking-netrunner-sim') return 'crt-terminal';
  if (art === 'retro-gb-4shade' || genre === 'pet-tamagotchi-care') return 'retro-lcd-bezel';
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'monochrome-1bit' || art === 'isometric-pixel' || art === 'retro-ega-16' || art === 'pico-micro-pixel' || art === 'retro-cga-4color' || art === 'retro-amiga-copper' || art === 'retro-c64-palette' || art === 'retro-dos-vga') return 'pixel-frame';
  if (art === 'art-deco-gilded' || art === 'obsidian-gold-lacquer' || art === 'marble-neoclassical') return 'art-deco-marquee';
  if (art === 'frosted-glass' || art === 'vaporwave-mallsoft') return 'glass-frosted-card';
  if (art === 'brutalist-concrete' || art === 'bauhaus-poster-bold') return 'brutalist-monolith-bar';
  if (art === 'chalkboard-sketch' || art === 'gouache-storybook' || art === 'paper-theater' || art === 'pastel-chalk-soft' || art === 'pastel-crayon-sketch' || art === 'folk-paper-cutout' || art === 'zine-collage' || art === 'noir-charcoal-sketch' || art === 'chalk-pastel-twilight' || art === 'isometric-paper-craft') return 'hand-drawn-sketch';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s' || art === 'cel-comic-noir' || art === 'pop-art-screenprint' || art === 'monochrome-manga-tone') return 'comic-speech';
  if (genre === 'mystery-detective' || genre === 'detective-forensics-lab' || genre === 'escape-room-adventure' || genre === 'hidden-object-seek' || genre === 'time-loop-puzzle' || genre === 'language-cipher-decode') return 'typewriter-dossier';
  if (genre === 'sports-arcade' || genre === 'racing-driving' || genre === 'golf-precision' || genre === 'archery-wind-range' || genre === 'skate-trick-arcade' || genre === 'sports-management-gm' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d') return 'broadcast-scoreboard';
  if (genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'creature-collector' || genre === 'monster-ranch-breeder' || genre === 'rhythm-tactics-dungeon') return 'rpg-spellbook';
  if (art === 'hand-painted-parchment' || art === 'dark-gothic' || art === 'sumi-e-wash' || art === 'tarot-occult' || art === 'alchemy-manuscript' || art === 'linocut-woodcut' || art === 'nordic-tapestry' || art === 'copperplate-etching' || art === 'woodcut-grimoire' || art === 'cartographic-atlas') return 'parchment-ribbon';
  if (art === 'watercolor-storybook' || art === 'cozy-pastel' || art === 'botanical-herbarium' || art === 'embroidered-textile' || art === 'kawaii-sticker' || art === 'porcelain-delft' || art === 'solarpunk-ceramic' || art === 'biolum-coral-reef' || art === 'claymation-felt-stop') return 'storybook-banner';
  if (art === 'risograph-duotone' || art === 'pastel-risograph-zine' || art === 'cel-oceanic' || art === 'terracotta-fresco' || art === 'isometric-bauhaus' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'music-sandbox-sequencer' || genre === 'merge-evolution-puzzle' || genre === 'ice-sliding-puzzle' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics') return 'minimal-floating-pips';
  if (art === 'minimalist-bauhaus' || art === 'noir-monochrome') return 'minimal-floating';
  if (art === 'orbital-hdr' || art === 'sci-fi-industrial' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || art === 'cassette-futurism' || art === 'neon-noir-rain' || art === 'biopunk-chitin-glow' || genre === 'flight-space-sim' || genre === 'fps-tps-shooter' || genre === 'mech-vehicular-combat' || genre === 'mech-garage-customizer' || genre === 'mech-tactical-squad' || genre === 'space-trading-freelancer' || genre === 'mining-drill-dig' || genre === 'survivors-bullet-heaven-3d') return 'cockpit-mfd';
  if (genre === 'tower-defense' || genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'board-tabletop' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'shopkeeper-merchant' || genre === 'heist-caper-tactics' || genre === 'naval-maritime-combat' || genre === 'ferry-boat-harbor-sim' || genre === 'deck-tactics-grid' || genre === 'deck-city-builder' || genre === 'archeology-excavation' || genre === 'physics-bridge-builder' || genre === 'pipe-circuit-routing' || genre === 'laser-mirror-optics' || genre === 'crowd-swarm-commander') return 'tactical-bezel';
  if (genre === 'custom') return 'custom';
  return 'arcade-marquee';
}

export function inferToneForSettingAndArt(setting: SettingId, art: ArtStyleId): ToneId {
  if (setting === 'busy-metro-hospital') return 'clinical-urgent';
  if (setting === 'mayan-jungle-temple' || setting === 'nordic-fjord-longhouse' || setting === 'persian-palace-courtyard' || art === 'mayan-jade-carving' || art === 'nordic-runestone' || art === 'persian-miniature-gold' || art === 'chinese-gongbi-silk') return 'reverent-ceremonial';
  if (art === 'claymation-felt-stop' || art === 'isometric-paper-craft') return 'playful-tactile';
  if (art === 'pop-art-screenprint' || art === 'neon-arcade-carpet' || setting === 'neon-arcade-1980s') return 'swagger-street-style';
  if (setting === 'zen-kyoto-garden' || setting === 'bamboo-mountain-dojo' || art === 'minimal-zen-sand' || art === 'ceramic-kintsugi') return 'serene-contemplative';
  if (setting === 'roman-colosseum-arena') return 'triumphant-sporting';
  if (setting === 'clockwork-observatory' || art === 'copperplate-etching' || art === 'steampunk-blueprint' || art === 'cartographic-atlas') return 'investigative-cerebral';
  if (art === 'folk-paper-cutout' || art === 'pastel-crayon-sketch' || art === 'pastel-risograph-zine') return 'eccentric-whimsy';
  if (art === 'neon-noir-rain' || art === 'cel-comic-noir' || art === 'noir-charcoal-sketch') return 'hardboiled-cynical';
  if (art === 'alchemy-manuscript' || art === 'woodcut-grimoire') return 'occult-esoteric';
  if (art === 'solarpunk-ceramic') return 'hopeful-solarpunk';
  if (setting === 'victorian-london-fog' || setting === 'haunted-mansion-estate' || setting === 'horror-eldritch' || setting === 'dark-medieval' || setting === 'noir-detective-1940s' || art === 'dark-gothic' || art === 'noir-monochrome' || art === 'analog-vhs' || art === 'tarot-occult' || art === 'linocut-woodcut' || art === 'biopunk-chitin-glow') return 'tense-suspense';
  if (setting === 'cozy-train-express' || setting === 'harbor-ferry-archipelago' || setting === 'cozy-lighthouse-coast') return 'cozy-pastoral-warm';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || setting === 'coral-lagoon-atoll' || setting === 'coral-reef-kingdom' || art === 'cozy-pastel' || art === 'watercolor-storybook' || art === 'embroidered-textile' || art === 'pastel-chalk-soft' || art === 'porcelain-delft' || art === 'biolum-coral-reef' || art === 'art-nouveau-mucha') return 'cozy-wholesome';
  if (setting === 'dreamcore-surreal' || art === 'chalk-pastel-twilight') return 'surreal-dreamlike';
  if (setting === 'suburban-1990s-nostalgia' || setting === 'retro-1970s-space-age' || setting === 'retro-1980s-mall' || art === 'risograph-duotone' || art === 'paper-theater' || art === 'cassette-futurism' || art === 'vaporwave-mallsoft' || art === 'retro-c64-palette' || art === 'retro-dos-vga') return 'bittersweet-nostalgic';
  if (setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'ancient-greece-aegean' || setting === 'ancient-egypt-desert' || setting === 'aztec-mesoamerican' || setting === 'volcanic-forge-citadel' || setting === 'volcanic-obsidian-caldera' || art === 'terracotta-fresco' || art === 'greek-terracotta-vase' || art === 'nordic-tapestry' || art === 'obsidian-gold-lacquer' || art === 'marble-neoclassical') return 'mythic-solemn';
  if (setting === 'post-apocalyptic' || setting === 'biopunk-organic' || setting === 'subterranean-mine-shaft' || setting === 'airspace-control-tower' || art === 'tactical-clean' || art === 'sci-fi-industrial' || art === 'brutalist-concrete' || art === 'amber-phosphor-crt' || art === 'cyber-hologram-ui') return 'gritty-tactical';
  if (art === 'blueprint-schematic' || art === 'minimalist-bauhaus' || art === 'isometric-bauhaus' || art === 'bauhaus-poster-bold' || art === 'frosted-glass' || art === 'vector-wireframe' || art === 'hologram-wire') return 'cerebral-clinical';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s' || art === 'zine-collage') return 'campy-pulp';
  if (setting === 'high-fantasy' || setting === 'mythic-eastern' || setting === 'floating-sky-islands' || setting === 'arabian-desert-bazaar' || setting === 'safari-savanna-reserve' || setting === 'orbital-ring-megastructure' || art === 'ink-cel-manga' || art === 'cel-oceanic' || art === 'monochrome-manga-tone') return 'heroic-epic';
  if (setting === 'underwater-abyss' || setting === 'arctic-expedition' || setting === 'alpine-mountain-peak' || setting === 'deep-cave-crystalline' || art === 'sumi-e-wash') return 'melancholic-poetic';
  if (setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'voxel-blocky' || art === 'gouache-storybook' || art === 'kawaii-sticker' || art === 'pico-micro-pixel') return 'whimsical-playful';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'arcade-kinetic';
}

export function inferLightingMoodForSettingAndArt(setting: SettingId, art: ArtStyleId): LightingMoodId {
  if (setting === 'bamboo-mountain-dojo') return 'bamboo-emerald-mist';
  if (setting === 'cozy-lighthouse-coast') return 'lighthouse-beacon-fog';
  if (setting === 'neon-arcade-1980s') return 'arcade-blacklight-uv';
  if (setting === 'orbital-ring-megastructure') return 'celestial-starlight';
  if (setting === 'mayan-jungle-temple' || art === 'mayan-jade-carving') return 'jade-canopy-dapple';
  if (setting === 'ancient-greece-aegean' || art === 'greek-terracotta-vase') return 'aegean-sunset-amber';
  if (setting === 'nordic-fjord-longhouse' || art === 'nordic-runestone') return 'nordic-fjord-twilight';
  if (art === 'neon-arcade-carpet') return 'club-strobe-magenta';
  if (setting === 'zen-kyoto-garden' || art === 'minimal-zen-sand' || art === 'chinese-gongbi-silk') return 'zen-morning-mist';
  if (setting === 'retro-1980s-mall' || art === 'vaporwave-mallsoft') return 'fluorescent-mall-haze';
  if (setting === 'roman-colosseum-arena') return 'torchlit-colosseum';
  if (setting === 'safari-savanna-reserve') return 'savanna-golden-dust';
  if (setting === 'victorian-london-fog') return 'foggy-gaslamp';
  if (art === 'neon-noir-rain') return 'neon-rain-wet';
  if (setting === 'deep-cave-crystalline' || setting === 'subterranean-mine-shaft') return 'biolum-cavern-indigo';
  if (art === 'alchemy-manuscript' || art === 'terracotta-fresco' || art === 'copperplate-etching' || art === 'persian-miniature-gold' || art === 'art-nouveau-mucha' || setting === 'cozy-train-express' || setting === 'clockwork-observatory' || setting === 'persian-palace-courtyard') return 'sunlit-dust-motes';
  if (art === 'bioluminescent-abyss' || art === 'biopunk-chitin-glow' || setting === 'underwater-abyss' || setting === 'biopunk-organic') return 'abyssal-biolum';
  if (art === 'cel-oceanic' || art === 'biolum-coral-reef' || setting === 'coral-lagoon-atoll' || setting === 'coral-reef-kingdom') return 'underwater-caustics';
  if (art === 'tarot-occult' || art === 'obsidian-gold-lacquer' || art === 'woodcut-grimoire') return 'eclipse-crimson';
  if (setting === 'prehistoric-primal' || setting === 'volcanic-forge-citadel' || setting === 'volcanic-obsidian-caldera') return 'volcanic-ember';
  if (setting === 'arctic-expedition' || setting === 'alpine-mountain-peak' || art === 'nordic-tapestry') return 'aurora-polar';
  if (art === 'noir-monochrome' || art === 'monochrome-1bit' || art === 'linocut-woodcut' || art === 'cel-comic-noir' || art === 'noir-charcoal-sketch' || art === 'monochrome-manga-tone' || setting === 'noir-detective-1940s' || setting === 'haunted-mansion-estate') return 'noir-chiaroscuro';
  if (art === 'neon-cyber' || art === 'synthwave-vapor' || art === 'neon-synth-grid' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || art === 'hologram-wire' || art === 'cyber-hologram-ui' || art === 'amber-phosphor-crt' || art === 'retro-cga-4color' || art === 'retro-amiga-copper' || art === 'retro-c64-palette' || art === 'retro-dos-vga' || setting === 'cyberpunk-metro') return 'neon-night';
  if (art === 'dark-gothic' || art === 'steampunk-brass' || art === 'ceramic-kintsugi' || setting === 'dark-medieval') return 'candlelit-warm';
  if (art === 'minimalist-bauhaus' || art === 'isometric-bauhaus' || art === 'bauhaus-poster-bold' || art === 'blueprint-schematic' || art === 'steampunk-blueprint' || art === 'chalkboard-sketch' || art === 'porcelain-delft' || art === 'zine-collage' || art === 'marble-neoclassical' || art === 'pop-art-screenprint' || art === 'cartographic-atlas' || setting === 'airspace-control-tower' || setting === 'busy-metro-hospital') return 'studio-flat';
  if (setting === 'western-frontier' || setting === 'post-apocalyptic' || setting === 'ancient-egypt-desert' || setting === 'arabian-desert-bazaar' || setting === 'aztec-mesoamerican' || art === 'mosaic-byzantine') return 'harsh-desert';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel' || art === 'kawaii-sticker' || art === 'frosted-glass' || art === 'pastel-chalk-soft' || art === 'pastel-crayon-sketch' || art === 'folk-paper-cutout' || art === 'solarpunk-ceramic' || art === 'chalk-pastel-twilight' || art === 'pastel-risograph-zine' || art === 'isometric-paper-craft') return 'dawn-pastel';
  if (setting === 'horror-eldritch' || art === 'sumi-e-wash' || art === 'brutalist-concrete' || art === 'risograph-duotone') return 'overcast-mist';
  if (setting === 'sci-fi-space' || setting === 'retro-1970s-space-age' || art === 'orbital-hdr' || art === 'cassette-futurism') return 'moonlit-silver';
  if (setting === 'high-fantasy' || setting === 'pirate-maritime' || setting === 'harbor-ferry-archipelago' || setting === 'floating-sky-islands' || setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'suburban-1990s-nostalgia' || setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'gouache-storybook' || art === 'paper-theater' || art === 'claymation-felt-stop') return 'golden-hour';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'golden-hour';
}

export function inferMetaProgressionForGenreAndLoop(genre: GenreId, loop: LoopStyleId): MetaProgressionId {
  if (genre === 'hospital-clinic-tycoon' || loop === 'triage-shift-survival') return 'clinic-wing-expansion';
  if (genre === 'detective-forensics-lab' || loop === 'forensics-lab-case') return 'forensic-case-archive';
  if (genre === 'music-dj-turntable' || loop === 'dj-crowd-hype-set') return 'record-crate-vinyls';
  if (genre === 'rhythm-tactics-dungeon') return 'temple-relic-pantheon';
  if (genre === 'photography-safari' || loop === 'photo-album-expedition') return 'photo-field-journal';
  if (genre === 'time-loop-puzzle' || genre === 'language-cipher-decode' || loop === 'time-loop-reset-knowledge') return 'knowledge-clue-board';
  if (genre === 'gladiator-arena-mgmt' || loop === 'arena-gladiator-season') return 'gladiator-hall-of-fame';
  if (genre === 'mining-drill-dig' || genre === 'mech-garage-customizer' || genre === 'mech-tactical-squad' || loop === 'dig-upgrade-descend') return 'blueprint-tech-tree';
  if (genre === 'archeology-excavation') return 'museum-artifact-gallery';
  if (genre === 'alchemy-potion-craft') return 'recipe-grimoire-book';
  if (genre === 'train-railroad-tycoon' || genre === 'space-trading-freelancer' || genre === 'submarine-sonar-sim' || genre === 'taxi-delivery-arcade' || genre === 'delivery-courier-3d' || genre === 'ferry-boat-harbor-sim') return 'fleet-garage-hangar';
  if (loop === 'idle-prestige' || genre === 'tycoon-idle') return 'prestige-reset';
  if (loop === 'daily-challenge' || genre === 'word-trivia') return 'daily-streak-calendar';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike' || genre === 'deck-tactics-grid' || genre === 'deck-city-builder' || genre === 'tower-climb-roguelike' || genre === 'pinball-roguelike') return 'deck-relic-collection';
  if (genre === 'city-base-builder' || genre === 'colony-management' || genre === 'shopkeeper-merchant') return 'town-hub-rebuild';
  if (loop === 'tournament-bracket' || genre === 'fighting-duel' || genre === 'sports-arcade' || genre === 'sports-management-gm') return 'season-ladder-elo';
  if (loop === 'narrative-chapters' || loop === 'courtroom-trial-arc' || genre === 'visual-novel-narrative' || genre === 'mystery-detective' || genre === 'courtroom-debate-mystery') return 'branching-endings';
  if (genre === 'platformer-metroidvania' || genre === 'escape-room-adventure') return 'ability-gate-keys';
  if (genre === 'turn-based-jrpg' || genre === 'action-rpg-soulslike' || genre === 'tactical-srpg') return 'skill-tree-rpg';
  if (genre === 'creature-collector' || genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim' || genre === 'monster-ranch-breeder' || genre === 'pet-tamagotchi-care' || genre === 'merge-evolution-puzzle') return 'unlock-codex';
  if (loop === 'roguelike-run' || loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'procedural-expedition-map' || genre === 'survivors-bullet-heaven-3d') return 'meta-currency-shop';
  if (loop === 'puzzle-pack' || loop === 'stage-campaign' || loop === 'time-attack-trial' || loop === 'mystery-case-deduction' || loop === 'fold-par-blueprint' || genre === 'origami-fold-puzzle' || genre === 'domino-chain-physics' || genre === 'archery-wind-range') return 'star-rating-mastery';
  if (loop === 'endless-score-chase' || loop === 'match-versus') return 'score-only';
  if (genre === 'custom') return 'custom';
  return 'meta-currency-shop';
}
