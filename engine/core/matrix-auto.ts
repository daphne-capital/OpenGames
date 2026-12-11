/**
 * Deterministic "Surprise-Me" Random Matrix Roller (`rollRandomMatrix`).
 * Generates cohesive, warning-free 36-axis game blueprints with themed 2-word titles,
 * kebab-case slugs, and concise pitch hooks while preserving any caller-specified locks.
 * Pure TypeScript — zero DOM, Canvas, or Three.js dependencies.
 */

import { ART_STYLE_IDS, type ArtStyleId } from './art-recipes.ts';
import { GENRE_IDS, type GenreId } from './genre-catalog.ts';
import {
  ANIMATION_STYLE_IDS, FAIL_STATE_STYLE_IDS, LIGHTING_MOOD_IDS, PACING_IDS,
  SCORING_STRUCTURE_IDS, SETTING_IDS, TONE_IDS, VFX_DENSITY_IDS,
  type AnimationStyleId, type FailStateStyleId, type PacingId, type ScoringStructureId,
  type SettingId, type ToneId, type VfxDensityId,
} from './matrix-axes.ts';
import { composeGameBlueprint, type ComposedGameBlueprint, type GameMatrixInput } from './matrix.ts';
import { createRng } from './rng.ts';
import type { LightingMoodId } from './types.ts';

export interface AutoMatrixOptions {
  readonly seed?: number;
  readonly locks?: Partial<GameMatrixInput>;
}

export interface AutoMatrixRoll {
  readonly seed: number;
  readonly suggestedTitle: string;
  readonly suggestedSlug: string;
  readonly hookSummary: string;
  readonly input: GameMatrixInput;
  readonly blueprint: ComposedGameBlueprint;
}

type TitleVibe = 'cyber' | 'eastern' | 'nautical' | 'clockwork' | 'gothic' | 'ancient' | 'pastoral' | 'wild';

interface TitleWordBank {
  readonly adjectives: readonly string[];
  readonly nouns: readonly string[];
}

const DEFAULT_AUTO_SEED = 1337;
const MAX_COHESION_ATTEMPTS = 8;

function withoutCustom<T extends string>(ids: readonly T[]): readonly Exclude<T, 'custom'>[] {
  return ids.filter((id): id is Exclude<T, 'custom'> => id !== 'custom');
}

const GENRE_POOL: readonly GenreId[] = withoutCustom(GENRE_IDS);
const ART_POOL: readonly ArtStyleId[] = withoutCustom(ART_STYLE_IDS);
const SETTING_POOL: readonly SettingId[] = withoutCustom(SETTING_IDS);
const LIGHTING_POOL: readonly LightingMoodId[] = withoutCustom(LIGHTING_MOOD_IDS);
const TONE_POOL: readonly ToneId[] = withoutCustom(TONE_IDS);
const PACING_POOL: readonly PacingId[] = withoutCustom(PACING_IDS);
const FAIL_STATE_POOL: readonly FailStateStyleId[] = withoutCustom(FAIL_STATE_STYLE_IDS);
const VFX_POOL: readonly VfxDensityId[] = withoutCustom(VFX_DENSITY_IDS);
const SCORING_POOL: readonly ScoringStructureId[] = withoutCustom(SCORING_STRUCTURE_IDS);
const ANIM_POOL: readonly AnimationStyleId[] = withoutCustom(ANIMATION_STYLE_IDS);

const SETTING_VIBE_GROUPS: Readonly<Record<Exclude<TitleVibe, 'wild'>, ReadonlySet<SettingId>>> = {
  cyber: new Set<SettingId>(['sci-fi-space', 'cyberpunk-metro', 'retro-1970s-space-age', 'retro-1980s-mall', 'neon-arcade-1980s', 'orbital-ring-megastructure', 'airspace-control-tower']),
  eastern: new Set<SettingId>(['mythic-eastern', 'feudal-edo-japan', 'zen-kyoto-garden', 'bamboo-mountain-dojo']),
  nautical: new Set<SettingId>(['underwater-abyss', 'pirate-maritime', 'coral-lagoon-atoll', 'coral-reef-kingdom', 'harbor-ferry-archipelago', 'cozy-lighthouse-coast']),
  clockwork: new Set<SettingId>(['steampunk-clockwork', 'victorian-london-fog', 'clockwork-observatory', 'subterranean-mine-shaft']),
  gothic: new Set<SettingId>(['dark-medieval', 'horror-eldritch', 'haunted-mansion-estate', 'noir-detective-1940s', 'volcanic-forge-citadel', 'volcanic-obsidian-caldera', 'deep-cave-crystalline']),
  ancient: new Set<SettingId>(['historical-ancient', 'ancient-egypt-desert', 'mythic-olympus', 'aztec-mesoamerican', 'arabian-desert-bazaar', 'roman-colosseum-arena', 'mayan-jungle-temple', 'ancient-greece-aegean', 'nordic-fjord-longhouse', 'persian-palace-courtyard']),
  pastoral: new Set<SettingId>(['high-fantasy', 'cozy-pastoral', 'solarpunk-botanical', 'alpine-mountain-peak', 'floating-sky-islands', 'miniature-backyard-insects', 'cozy-train-express', 'safari-savanna-reserve']),
};

const ART_VIBE_RULES: readonly { readonly vibe: Exclude<TitleVibe, 'wild'>; readonly pattern: RegExp }[] = [
  { vibe: 'eastern', pattern: /sumi|ukiyo|manga|gongbi|kintsugi|zen-sand/ },
  { vibe: 'nautical', pattern: /oceanic|coral|abyss|cartographic/ },
  { vibe: 'clockwork', pattern: /steampunk|copperplate|blueprint|art-deco/ },
  { vibe: 'gothic', pattern: /gothic|noir|tarot|woodcut|grimoire|obsidian|stained-glass/ },
  { vibe: 'ancient', pattern: /mosaic|terracotta|marble|mayan|nordic|persian|greek|fresco/ },
  { vibe: 'cyber', pattern: /neon|synth|cyber|hologram|orbital|vapor|cassette|vector|crt|y2k/ },
  { vibe: 'pastoral', pattern: /cozy|pastel|watercolor|gouache|storybook|botanical|kawaii|papercraft|embroidered|claymation|diorama/ },
];

const TITLE_WORD_BANKS: Readonly<Record<TitleVibe, TitleWordBank>> = {
  cyber: { adjectives: ['Neon', 'Chrome', 'Prism', 'Solar', 'Astral', 'Hyper', 'Cobalt', 'Nova', 'Phosphor', 'Ion'], nouns: ['Ronin', 'Drifter', 'Relay', 'Signal', 'Circuit', 'Vanguard', 'Beacon', 'Vector', 'Pilot', 'Orbit'] },
  eastern: { adjectives: ['Jade', 'Vermilion', 'Misty', 'Crimson', 'Silk', 'Paper', 'Autumn', 'Silver', 'Bamboo', 'Gilded'], nouns: ['Lantern', 'Ronin', 'Crane', 'Shrine', 'Compass', 'Koi', 'Pagoda', 'Scroll', 'Tempest', 'Garden'] },
  nautical: { adjectives: ['Tidal', 'Coral', 'Brine', 'Abyssal', 'Azure', 'Sunken', 'Clockwork', 'Drifting', 'Pearl', 'Mist'], nouns: ['Compass', 'Reef', 'Harbor', 'Galleon', 'Tide', 'Beacon', 'Voyager', 'Atoll', 'Mariner', 'Siren'] },
  clockwork: { adjectives: ['Clockwork', 'Brass', 'Copper', 'Gilded', 'Aether', 'Velvet', 'Gaslamp', 'Iron', 'Amber', 'Cinder'], nouns: ['Orrery', 'Foundry', 'Airship', 'Pendulum', 'Vault', 'Engine', 'Cipher', 'Compass', 'Tower', 'Courier'] },
  gothic: { adjectives: ['Obsidian', 'Velvet', 'Ashen', 'Moonlit', 'Hollow', 'Crimson', 'Midnight', 'Gilded', 'Silent', 'Dusk'], nouns: ['Lantern', 'Relic', 'Citadel', 'Warden', 'Phantom', 'Alibi', 'Grimoire', 'Belfry', 'Vigil', 'Cinder'] },
  ancient: { adjectives: ['Saffron', 'Sunlit', 'Marble', 'Jade', 'Lapis', 'Golden', 'Runic', 'Ochre', 'Bronze', 'Sandstone'], nouns: ['Oracle', 'Temple', 'Obelisk', 'Odyssey', 'Colossus', 'Bazaar', 'Caravan', 'Triumph', 'Relic', 'Aegis'] },
  pastoral: { adjectives: ['Amber', 'Clover', 'Sunlit', 'Honey', 'Meadow', 'Mossy', 'Breezy', 'Velvet', 'Willow', 'Cloud'], nouns: ['Lantern', 'Express', 'Cottage', 'Orchard', 'Drift', 'Compass', 'Canopy', 'Voyage', 'Hearth', 'Fable'] },
  wild: { adjectives: ['Amber', 'Cinder', 'Frost', 'Cobalt', 'Velvet', 'Wild', 'Mirage', 'Copper', 'Prism', 'Echo'], nouns: ['Drifter', 'Frontier', 'Horizon', 'Summit', 'Atlas', 'Vanguard', 'Spark', 'Labyrinth', 'Nomad', 'Beacon'] },
};

function resolveTitleVibe(setting: SettingId, art: ArtStyleId): TitleVibe {
  for (const [vibe, settings] of Object.entries(SETTING_VIBE_GROUPS) as [Exclude<TitleVibe, 'wild'>, ReadonlySet<SettingId>][]) {
    if (settings.has(setting)) return vibe;
  }
  for (const rule of ART_VIBE_RULES) {
    if (rule.pattern.test(art)) return rule.vibe;
  }
  return 'wild';
}

function stripUndefinedLocks(locks?: Partial<GameMatrixInput>): GameMatrixInput {
  if (!locks) return {};
  const defined = Object.entries(locks).filter(([, value]) => value !== undefined);
  return Object.fromEntries(defined) as GameMatrixInput;
}

function toKebabSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function buildHookSummary(blueprint: ComposedGameBlueprint): string {
  const { genre, art, setting, lightingMood, pacing } = blueprint.recipes;
  return `A ${pacing.label.toLowerCase()} ${genre.label.toLowerCase()} set in ${setting.label} with ${art.label} visuals under ${lightingMood.label.toLowerCase()} lighting.`;
}

export function rollRandomMatrix(opts: AutoMatrixOptions = {}): AutoMatrixRoll {
  const seed = typeof opts.seed === 'number' && Number.isFinite(opts.seed)
    ? (Math.trunc(opts.seed) >>> 0)
    : DEFAULT_AUTO_SEED;
  const rng = createRng(seed);
  const locks = stripUndefinedLocks(opts.locks);

  let bestInput: GameMatrixInput = locks;
  let bestBlueprint: ComposedGameBlueprint | null = null;

  for (let attempt = 0; attempt < MAX_COHESION_ATTEMPTS; attempt++) {
    const candidate: GameMatrixInput = {
      ...locks,
      genre: locks.genre ?? rng.pick(GENRE_POOL),
      art: locks.art ?? rng.pick(ART_POOL),
      setting: locks.setting ?? rng.pick(SETTING_POOL),
      lightingMood: locks.lightingMood ?? rng.pick(LIGHTING_POOL),
      tone: locks.tone ?? rng.pick(TONE_POOL),
      pacing: locks.pacing ?? rng.pick(PACING_POOL),
      failStateStyle: locks.failStateStyle ?? rng.pick(FAIL_STATE_POOL),
      vfxDensity: locks.vfxDensity ?? rng.pick(VFX_POOL),
      scoringStructure: locks.scoringStructure ?? rng.pick(SCORING_POOL),
      animationStyle: locks.animationStyle ?? rng.pick(ANIM_POOL),
    };
    const blueprint = composeGameBlueprint(candidate);
    if (!bestBlueprint || blueprint.warnings.length < bestBlueprint.warnings.length) {
      bestInput = candidate;
      bestBlueprint = blueprint;
    }
    if (blueprint.warnings.length === 0) break;
  }

  const finalBlueprint = bestBlueprint ?? composeGameBlueprint(bestInput);
  const bank = TITLE_WORD_BANKS[resolveTitleVibe(finalBlueprint.setting, finalBlueprint.art)];
  const suggestedTitle = `${rng.pick(bank.adjectives)} ${rng.pick(bank.nouns)}`;
  const suggestedSlug = toKebabSlug(suggestedTitle);
  const hookSummary = buildHookSummary(finalBlueprint);

  return {
    seed,
    suggestedTitle,
    suggestedSlug,
    hookSummary,
    input: bestInput,
    blueprint: finalBlueprint,
  };
}
