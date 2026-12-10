/**
 * Extended Orthogonal Game Matrix Axes (Axes 13-20):
 * - Axis 13: HUD Chrome & Diegetic Style (`HUD_STYLE_IDS`, 19 styles)
 * - Axis 14: Emotional Tone & Narrative Voice (`TONE_IDS`, 15 tones)
 * - Axis 15: Lighting Mood & Atmosphere (`LIGHTING_MOOD_IDS`, 16 moods)
 * - Axis 16: Meta-Progression & Persistence (`META_PROGRESSION_IDS`, 13 metas)
 * - Axis 17: Pacing & Telegraph Rhythm (`PACING_IDS`, 10 pacings)
 * - Axis 18: Control Scheme & Ergonomics (`CONTROL_SCHEME_IDS`, 11 schemes)
 * - Axis 19: Color Palette Mood & Accessibility (`COLOR_PALETTE_MOOD_IDS`, 12 moods)
 * - Axis 20: Fail State & Recovery Style (`FAIL_STATE_STYLE_IDS`, 10 fail states)
 * Pure TypeScript data — zero DOM, Canvas, or Three.js dependencies.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { GenreId, PlayStyleId, ViewportOrientation } from './genre-catalog.ts';
import type { DifficultyCurveId, LoopStyleId, SettingId } from './matrix-axes.ts';
import {
  COLOR_PALETTE_MOOD_IDS,
  CONTROL_SCHEME_IDS,
  FAIL_STATE_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  PACING_IDS,
  RUNTIME_COLOR_PALETTE_MOODS,
  RUNTIME_CONTROL_SCHEMES,
  RUNTIME_FAIL_STATE_STYLES,
  RUNTIME_LIGHTING_MOODS,
  RUNTIME_META_DEFAULTS,
  RUNTIME_PACING,
  RUNTIME_TONE_SCALES,
  TONE_IDS,
  isColorPaletteMoodId,
  isControlSchemeId,
  isFailStateStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isPacingId,
  isToneId,
  type ColorPaletteMoodId,
  type ControlSchemeId,
  type FailStateStyleId,
  type HudStyleId,
  type PacingId,
  type RuntimeColorPaletteMood,
  type RuntimeControlScheme,
  type RuntimeFailStateStyle,
  type RuntimeLightingMood,
  type RuntimePacing,
  type ToneId,
} from './runtime-recipes.ts';
import type { LightingMoodId, MetaProgressionId } from './types.ts';

export {
  COLOR_PALETTE_MOOD_IDS,
  CONTROL_SCHEME_IDS,
  FAIL_STATE_STYLE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  PACING_IDS,
  TONE_IDS,
  isColorPaletteMoodId,
  isControlSchemeId,
  isFailStateStyleId,
  isHudStyleId,
  isLightingMoodId,
  isMetaProgressionId,
  isPacingId,
  isToneId,
  type ColorPaletteMoodId,
  type ControlSchemeId,
  type FailStateStyleId,
  type HudStyleId,
  type PacingId,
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
  custom: makeMetaRecipe('custom', 'Custom Meta-Progression', 'Bespoke cross-session persistence defined in DESIGN.md'),
};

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
  custom: makeFailStateRecipe('custom', 'Custom Fail State', 'Bespoke defeat and retry rules documented in DESIGN.md'),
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

export function inferHudStyleForArtAndGenre(art: ArtStyleId, genre: GenreId): HudStyleId {
  if (art === 'retro-crt' || art === 'analog-vhs' || art === 'blueprint-schematic' || genre === 'typing-combat') return 'crt-terminal';
  if (art === 'retro-gb-4shade') return 'retro-lcd-bezel';
  if (art === 'pixel-8bit' || art === 'pixel-16bit' || art === 'monochrome-1bit' || art === 'isometric-pixel') return 'pixel-frame';
  if (art === 'art-deco-gilded') return 'art-deco-marquee';
  if (art === 'frosted-glass') return 'glass-frosted-card';
  if (art === 'chalkboard-sketch' || art === 'gouache-storybook' || art === 'paper-theater') return 'hand-drawn-sketch';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s') return 'comic-speech';
  if (genre === 'mystery-detective' || genre === 'escape-room-adventure' || genre === 'hidden-object-seek') return 'typewriter-dossier';
  if (genre === 'sports-arcade' || genre === 'racing-driving' || genre === 'golf-precision' || genre === 'skate-trick-arcade') return 'broadcast-scoreboard';
  if (genre === 'turn-based-jrpg' || genre === 'dungeon-crawler-fp' || genre === 'creature-collector') return 'rpg-spellbook';
  if (art === 'hand-painted-parchment' || art === 'dark-gothic' || art === 'sumi-e-wash' || art === 'tarot-occult') return 'parchment-ribbon';
  if (art === 'watercolor-storybook' || art === 'cozy-pastel' || art === 'botanical-herbarium' || art === 'embroidered-textile' || art === 'kawaii-sticker') return 'storybook-banner';
  if (art === 'risograph-duotone' || art === 'cel-oceanic' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match') return 'minimal-floating-pips';
  if (art === 'minimalist-bauhaus' || art === 'noir-monochrome' || art === 'brutalist-concrete') return 'minimal-floating';
  if (art === 'orbital-hdr' || art === 'sci-fi-industrial' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || genre === 'flight-space-sim' || genre === 'fps-tps-shooter' || genre === 'mech-vehicular-combat') return 'cockpit-mfd';
  if (genre === 'tower-defense' || genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'board-tabletop' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'shopkeeper-merchant' || genre === 'heist-caper-tactics' || genre === 'naval-maritime-combat') return 'tactical-bezel';
  if (genre === 'custom') return 'custom';
  return 'arcade-marquee';
}

export function inferToneForSettingAndArt(setting: SettingId, art: ArtStyleId): ToneId {
  if (setting === 'horror-eldritch' || setting === 'dark-medieval' || setting === 'noir-detective-1940s' || art === 'dark-gothic' || art === 'noir-monochrome' || art === 'analog-vhs' || art === 'tarot-occult') return 'tense-suspense';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel' || art === 'watercolor-storybook' || art === 'embroidered-textile') return 'cozy-wholesome';
  if (setting === 'dreamcore-surreal') return 'surreal-dreamlike';
  if (setting === 'suburban-1990s-nostalgia' || art === 'risograph-duotone' || art === 'paper-theater') return 'bittersweet-nostalgic';
  if (setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'ancient-egypt-desert') return 'mythic-solemn';
  if (setting === 'post-apocalyptic' || setting === 'biopunk-organic' || art === 'tactical-clean' || art === 'sci-fi-industrial' || art === 'brutalist-concrete') return 'gritty-tactical';
  if (art === 'blueprint-schematic' || art === 'minimalist-bauhaus' || art === 'frosted-glass' || art === 'vector-wireframe') return 'cerebral-clinical';
  if (art === 'comic-halftone' || art === 'rubberhose-1930s') return 'campy-pulp';
  if (setting === 'high-fantasy' || setting === 'mythic-eastern' || setting === 'floating-sky-islands' || art === 'ink-cel-manga' || art === 'cel-oceanic') return 'heroic-epic';
  if (setting === 'underwater-abyss' || setting === 'arctic-expedition' || setting === 'alpine-mountain-peak' || art === 'sumi-e-wash') return 'melancholic-poetic';
  if (setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'voxel-blocky' || art === 'gouache-storybook' || art === 'kawaii-sticker') return 'whimsical-playful';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'arcade-kinetic';
}

export function inferLightingMoodForSettingAndArt(setting: SettingId, art: ArtStyleId): LightingMoodId {
  if (art === 'bioluminescent-abyss' || setting === 'underwater-abyss' || setting === 'biopunk-organic') return 'abyssal-biolum';
  if (art === 'cel-oceanic') return 'underwater-caustics';
  if (art === 'tarot-occult') return 'eclipse-crimson';
  if (setting === 'prehistoric-primal') return 'volcanic-ember';
  if (setting === 'arctic-expedition' || setting === 'alpine-mountain-peak') return 'aurora-polar';
  if (art === 'noir-monochrome' || art === 'monochrome-1bit' || setting === 'noir-detective-1940s') return 'noir-chiaroscuro';
  if (art === 'neon-cyber' || art === 'synthwave-vapor' || art === 'y2k-liquid-chrome' || art === 'vector-wireframe' || setting === 'cyberpunk-metro') return 'neon-night';
  if (art === 'dark-gothic' || art === 'steampunk-brass' || setting === 'dark-medieval') return 'candlelit-warm';
  if (art === 'minimalist-bauhaus' || art === 'blueprint-schematic' || art === 'chalkboard-sketch') return 'studio-flat';
  if (setting === 'western-frontier' || setting === 'post-apocalyptic' || setting === 'ancient-egypt-desert' || art === 'mosaic-byzantine') return 'harsh-desert';
  if (setting === 'cozy-pastoral' || setting === 'solarpunk-botanical' || art === 'cozy-pastel' || art === 'kawaii-sticker' || art === 'frosted-glass') return 'dawn-pastel';
  if (setting === 'horror-eldritch' || art === 'sumi-e-wash' || art === 'brutalist-concrete' || art === 'risograph-duotone') return 'overcast-mist';
  if (setting === 'sci-fi-space' || art === 'orbital-hdr') return 'moonlit-silver';
  if (setting === 'high-fantasy' || setting === 'pirate-maritime' || setting === 'floating-sky-islands' || setting === 'feudal-edo-japan' || setting === 'mythic-olympus' || setting === 'suburban-1990s-nostalgia' || setting === 'miniature-backyard-insects' || art === 'sunny-stylized' || art === 'lowpoly-clay' || art === 'gouache-storybook' || art === 'paper-theater') return 'golden-hour';
  if (setting === 'custom' && art === 'custom') return 'custom';
  return 'golden-hour';
}

export function inferMetaProgressionForGenreAndLoop(genre: GenreId, loop: LoopStyleId): MetaProgressionId {
  if (loop === 'idle-prestige' || genre === 'tycoon-idle') return 'prestige-reset';
  if (loop === 'daily-challenge' || genre === 'word-trivia') return 'daily-streak-calendar';
  if (genre === 'card-deckbuilder' || genre === 'casino-dice-roguelike') return 'deck-relic-collection';
  if (genre === 'city-base-builder' || genre === 'colony-management' || genre === 'shopkeeper-merchant') return 'town-hub-rebuild';
  if (loop === 'tournament-bracket' || genre === 'fighting-duel' || genre === 'sports-arcade') return 'season-ladder-elo';
  if (loop === 'narrative-chapters' || genre === 'visual-novel-narrative' || genre === 'mystery-detective') return 'branching-endings';
  if (genre === 'platformer-metroidvania' || genre === 'escape-room-adventure') return 'ability-gate-keys';
  if (genre === 'turn-based-jrpg' || genre === 'action-rpg-soulslike' || genre === 'tactical-srpg') return 'skill-tree-rpg';
  if (genre === 'creature-collector' || genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim') return 'unlock-codex';
  if (loop === 'roguelike-run' || loop === 'extraction-expedition' || loop === 'heist-plan-execute' || loop === 'procedural-expedition-map') return 'meta-currency-shop';
  if (loop === 'puzzle-pack' || loop === 'stage-campaign' || loop === 'time-attack-trial' || loop === 'mystery-case-deduction') return 'star-rating-mastery';
  if (loop === 'endless-score-chase' || loop === 'match-versus') return 'score-only';
  if (genre === 'custom') return 'custom';
  return 'meta-currency-shop';
}

export function inferPacingForGenreAndLoop(genre: GenreId, loop: LoopStyleId): PacingId {
  if (genre === 'rhythm-music') return 'rhythm-locked';
  if (genre === 'party-minigame') return 'micro-burst-5sec';
  if (genre === 'shmup-bullet-hell') return 'frantic-bullethell';
  if (genre === 'horror-stealth' || genre === 'heist-caper-tactics' || genre === 'survival-crafting' || loop === 'extraction-expedition' || loop === 'heist-plan-execute') return 'slow-burn-tension';
  if (genre === 'fishing-foraging-cozy' || genre === 'farming-life-sim' || genre === 'sandbox-creative' || genre === 'tycoon-idle' || genre === 'visual-novel-narrative' || genre === 'hidden-object-seek') return 'zen-meditative';
  if (genre === 'puzzle-match-logic' || genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'word-trivia' || genre === 'board-tabletop' || genre === 'card-deckbuilder' || genre === 'turn-based-jrpg' || genre === 'escape-room-adventure' || genre === 'mystery-detective') return 'contemplative-turn';
  if (genre === 'tactical-srpg' || genre === 'rts-4x' || genre === 'tower-defense' || genre === 'city-base-builder' || genre === 'factory-automation' || genre === 'colony-management' || genre === 'auto-battler' || genre === 'dungeon-crawler-fp' || genre === 'artillery-trajectory' || genre === 'golf-precision' || genre === 'naval-maritime-combat') return 'tactical-deliberate';
  if (genre === 'action-survivor' || genre === 'endless-runner' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'brawler-beatemup' || genre === 'fighting-duel' || genre === 'racing-driving' || genre === 'rail-shooter' || genre === 'skate-trick-arcade' || genre === 'sports-arcade' || genre === 'typing-combat' || loop === 'endless-score-chase' || loop === 'boss-rush' || loop === 'time-attack-trial') return 'brisk-arcade';
  if (genre === 'custom') return 'custom';
  return 'steady-adventure';
}

export function inferControlSchemeForPlay(play: PlayStyleId, _orientation?: ViewportOrientation): ControlSchemeId {
  if (play === 'typing-text') return 'typing-keyboard';
  if (play === 'one-button-timing') return 'one-hand-tap';
  if (play === 'drag-and-drop' || play === 'physics-slingshot' || play === 'draw-sketch-path') return 'pointer-drag-drop';
  if (play === 'swipe-flick-gesture') return 'touch-gesture-swipe';
  if (play === 'twin-stick-aim') return 'twin-stick-aim';
  if (play === 'pointer-tactile' || play === 'turn-based' || play === 'realtime-with-pause' || play === 'command-queue-program' || play === 'idle-incremental' || play === 'narrative-choice') return 'mouse-only-tactical';
  if (play === 'precision-platformer' || play === 'fighting-command' || play === 'rhythm-timing' || play === 'grid-step-turn') return 'keyboard-precision';
  if (play === 'vehicle-steering') return 'gamepad-first';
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
  if (difficulty === 'sandbox-peaceful' || genre === 'sandbox-creative' || genre === 'farming-life-sim' || genre === 'fishing-foraging-cozy' || genre === 'tycoon-idle' || genre === 'visual-novel-narrative') return 'no-fail-cozy';
  if (loop === 'extraction-expedition' || loop === 'heist-plan-execute') return 'extraction-lose-loot';
  if (loop === 'roguelike-run' || loop === 'procedural-expedition-map') return 'permadeath-run';
  if (genre === 'sokoban-push-puzzle' || genre === 'nonogram-logic' || genre === 'mahjong-tile-match' || genre === 'puzzle-match-logic' || genre === 'escape-room-adventure' || genre === 'mystery-detective' || genre === 'hidden-object-seek' || difficulty === 'fair-puzzle-par' || difficulty === 'puzzle-hint-graduated') return 'undo-turn-rewind';
  if (loop === 'time-attack-trial' || genre === 'cooking-time-mgmt' || genre === 'skate-trick-arcade' || genre === 'party-minigame') return 'time-over-score';
  if (loop === 'endless-score-chase' || genre === 'arcade-pinball-breaker' || genre === 'falling-block-arcade' || genre === 'shmup-bullet-hell' || genre === 'endless-runner') return 'lives-arcade';
  if (genre === 'action-rpg-soulslike' || genre === 'survival-crafting' || genre === 'colony-management') return 'hp-respawn-penalty';
  if (genre === 'custom') return 'custom';
  return 'checkpoint-retry';
}
