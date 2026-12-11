/**
 * Deterministic Natural-Language Prompt → 36-Axis Matrix Suggester (`suggestMatrixFromPrompt`).
 * Matches plain-English game concepts (e.g. "dark gothic turn-based hex card roguelike")
 * into structured `GameMatrixInput` fields without external APIs or randomness.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { CameraStyleId, GenreId, PlayStyleId, ViewportOrientation } from './genre-catalog.ts';
import type {
  AccessibilityPresetId, AiBehaviorId, AnimationStyleId, AudioStyleId, CameraJuiceId,
  ColorPaletteMoodId, CombatStyleId, ControlSchemeId, DifficultyCurveId, EconomyModelId,
  FailStateStyleId, HudStyleId, LoopStyleId, NarrativeDeliveryId, PacingId, PhysicsFeelId,
  PhysicsModelId, PlayerModeId, ProceduralAudioFoleyId, ProgressionCurveId, ScoringStructureId,
  SessionLengthId, SettingId, SoundMixId, ToneId, UiDensityId, VfxDensityId, WorldGenId, WorldScaleId,
} from './matrix-axes.ts';
import {
  ACCESSIBILITY_PRESET_RULES, ANIMATION_STYLE_RULES, ART_RULES_EXT, AUDIO_RULES_EXT,
  CAMERA_RULES_EXT, GENRE_RULES_EXT, HUD_RULES_EXT, LIGHTING_MOOD_RULES_EXT, LOOP_RULES_EXT,
  META_PROGRESSION_RULES_EXT, PHYSICS_RULES_EXT, PLAY_RULES_EXT, PROCEDURAL_AUDIO_FOLEY_RULES,
  PROGRESSION_CURVE_RULES, SCORING_STRUCTURE_RULES, SETTING_RULES_EXT, SOUND_MIX_RULES,
  TONE_RULES_EXT, UI_DENSITY_RULES, WORLD_SCALE_RULES,
} from './matrix-prompt-rules-ext.ts';
import { normalizePromptSemantics } from './matrix-prompt-i18n.ts';
import {
  ART_RULES, AUDIO_RULES, CAMERA_RULES, GENRE_RULES, LOOP_RULES,
  PHYSICS_RULES, PLAY_RULES, SETTING_RULES, type PromptRule,
} from './matrix-prompt-rules.ts';
import type { GameMatrixInput } from './matrix.ts';
import type { GameRenderMode, LightingMoodId, MetaProgressionId } from './types.ts';

function matchFirst<T extends string>(text: string, rules: readonly PromptRule<T>[]): T | undefined {
  for (const [re, id] of rules) {
    if (re.test(text)) return id;
  }
  return undefined;
}
function matchTwo<T extends string>(
  text: string,
  primary: readonly PromptRule<T>[],
  fallback: readonly PromptRule<T>[],
): T | undefined {
  return matchFirst(text, primary) ?? matchFirst(text, fallback);
}

const PLAYER_RULES: readonly PromptRule<PlayerModeId>[] = [
  [/\b(?:tethered[- ]?co[- ]?op|2p[- ]?tether|couch[- ]?2p[- ]?tether|rope[- ]?tether[- ]?co[- ]?op)\b/i, 'coop-couch-2p-tether'],
  [/\b(?:relay[- ]?tag[- ]?team|tag[- ]?team[- ]?relay|tag[- ]?team[- ]?swap)\b/i, 'relay-tag-team'],
  [/\b(?:twitch[- ]?crowd[- ]?poll|crowd[- ]?poll[- ]?sim|audience[- ]?poll[- ]?sim|chat[- ]?votes?)\b/i, 'twitch-crowd-poll-sim'],
  [/\b(?:4[- ]?player[- ]?co[- ]?op|4p[- ]?co[- ]?op|four[- ]?player[- ]?co[- ]?op|shared[- ]?screen[- ]?4p)\b/i, 'coop-shared-screen-4p'],
  [/\b(?:pbem|play[- ]?by[- ]?(?:email|mail)|async[- ]?turn[- ]?based|correspondence[- ]?match)\b/i, 'turn-based-pbem-async'],
  [/\b(?:spectator[- ]?sim|god[- ]?sim|zero[- ]?player|observer[- ]?sim)\b/i, 'spectator-god-sim'],
  [/\b(?:one[- ]?vs[- ]?many|1[- ]?vs[- ]?many|raid[- ]?boss|asymmetric boss)\b/i, 'one-vs-many-boss'],
  [/\b(?:asymmetric[- ]?co[- ]?op|dual[- ]?roles? co[- ]?op|different roles co[- ]?op)\b/i, 'asymmetric-coop-roles'],
  [/\b(?:battle[- ]?royale|last[- ]?standing|free[- ]?for[- ]?all|ffa)\b/i, 'battle-royale-ffa'],
  [/\b(?:split[- ]?screen)\b/i, 'local-split-screen'],
  [/\b(?:couch versus|party versus|4[- ]?player|local versus)\b/i, 'local-versus-couch'],
  [/\b(?:ai squad|party squad|companion ai)\b/i, 'party-squad-ai'],
  [/\b(?:hotseat|pass[- ]?and[- ]?play)\b/i, 'local-hotseat'],
  [/\b(?:co[- ]?op|2[- ]?player|local multiplayer)\b/i, 'local-coop-split'],
  [/\b(?:1v1|vs ai|duel)\b/i, 'vs-ai-duel'],
  [/\b(?:ghost|leaderboard|time[- ]?trial)\b/i, 'async-leaderboard'],
];

const DIFFICULTY_RULES: readonly PromptRule<DifficultyCurveId>[] = [
  [/\b(?:knowledge[- ]?gated|metroidbrainia(?!\s+board)|insight[- ]?gated)\b/i, 'knowledge-gated-metroidbrainia'],
  [/\b(?:escalating[- ]?traffic[- ]?jam|traffic[- ]?jam[- ]?curve|congestion[- ]?ramp)\b/i, 'escalating-traffic-jam'],
  [/\b(?:cozy[- ]?self[- ]?paced|self[- ]?paced[- ]?goals?|curiosity[- ]?paced)\b/i, 'cozy-self-paced-goals'],
  [/\b(?:director[- ]?intensity|intensity[- ]?wave|left[- ]?4[- ]?dead director)\b/i, 'director-intensity-wave'],
  [/\b(?:curse[- ]?pacts?|roguelike[- ]?curses?|pact[- ]?curses?)\b/i, 'roguelike-curse-pacts'],
  [/\b(?:iron[- ]?puzzle|no[- ]?hints? puzzle|zero[- ]?hints?)\b/i, 'iron-puzzle-no-hints'],
  [/\b(?:rubber[- ]?band|catch[- ]?up ai|mario kart scaling)\b/i, 'rubber-band-arcade'],
  [/\b(?:hint[- ]?system|graduated hints?|puzzle hints?)\b/i, 'puzzle-hint-graduated'],
  [/\b(?:risk[- ]?reward|push[- ]?your[- ]?luck|greed[- ]?meter)\b/i, 'risk-reward-greed'],
  [/\b(?:ascension|heat levels?|pact of punishment)\b/i, 'ascension-tiered'],
  [/\b(?:par moves?|puzzle par|fair puzzle)\b/i, 'fair-puzzle-par'],
  [/\b(?:cozy(?!\s+(?:no[- ]?fail|train|pastoral|self[- ]?paced))|relaxed|chill(?!\s+endless)|casual|zen(?!\s+(?:sand|kyoto|koto|morning|calligraphy)))\b/i, 'relaxed-cozy'],
  [/\b(?:hardcore(?!\s+ironman)|brutal|souls|punishing|precision|kaizo)\b/i, 'punishing-precision'],
  [/\b(?:adaptive(?!\s+director)|dynamic difficulty)\b/i, 'adaptive-dynamic'],
  [/\b(?:peaceful|creative sandbox)\b/i, 'sandbox-peaceful'],
  [/\b(?:steep|arcade difficulty|intense)\b/i, 'arcade-steep'],
];

const WORLDGEN_RULES: readonly PromptRule<WorldGenId>[] = [
  [/\b(?:mineral[- ]?vein[- ]?strata|ore[- ]?vein[- ]?strata|mining[- ]?strata)\b/i, 'mineral-vein-strata'],
  [/\b(?:circuit[- ]?logic[- ]?board|pipe[- ]?logic[- ]?board|conduit[- ]?board[- ]?gen)\b/i, 'circuit-logic-board'],
  [/\b(?:savanna[- ]?biome[- ]?zones?|wildlife[- ]?biome[- ]?zones?|safari[- ]?zones?)\b/i, 'savanna-biome-zones'],
  [/\b(?:airway[- ]?corridor[- ]?hubs?|runway[- ]?corridors?|airspace[- ]?hubs?)\b/i, 'airway-corridor-hubs'],
  [/\b(?:cellular[- ]?automata[- ]?cave|cellular[- ]?cave|carved[- ]?cavern gen)\b/i, 'cave-cellular-automata'],
  [/\b(?:railway[- ]?network|rail[- ]?station[- ]?graph|train[- ]?network[- ]?graph)\b/i, 'railway-network-graph'],
  [/\b(?:star[- ]?lane|trade[- ]?web|jump[- ]?gate[- ]?web)\b/i, 'star-lane-trade-web'],
  [/\b(?:bsp[- ]?dungeon|bsp[- ]?rooms?|binary[- ]?space[- ]?dungeon)\b/i, 'dungeon-bsp-rooms'],
  [/\b(?:layered[- ]?strata|dig[- ]?strata|geological[- ]?strata|excavation[- ]?layers?)\b/i, 'layered-dig-strata'],
  [/\b(?:archipelago|island[- ]?chain|islands? map)\b/i, 'island-archipelago'],
  [/\b(?:tower[- ]?floors?|climb[- ]?the[- ]?tower|vertical[- ]?tower)\b/i, 'vertical-tower-floors'],
  [/\b(?:solar[- ]?system|star[- ]?sectors?|galaxy[- ]?sectors?)\b/i, 'solar-system-sectors'],
  [/\b(?:infinite[- ]?biomes?|chunk[- ]?biome|endless biomes?)\b/i, 'infinite-chunk-biome'],
  [/\b(?:interconnected map|metroidvania map|ability[- ]?gated map)\b/i, 'metroidvania-interconnected'],
  [/\b(?:overworld|world map encounters)\b/i, 'overworld-plus-encounters'],
  [/\b(?:track spline|procedural track|procedural circuit|rail corridor)\b/i, 'procedural-track-spline'],
  [/\b(?:procedural dungeon|procedural rooms|roguelike rooms)\b/i, 'procedural-rooms'],
  [/\b(?:procedural endless|infinite terrain|endless(?!\s+chill))\b/i, 'procedural-endless'],
  [/\b(?:open[- ]?world|chunked|exploration)\b/i, 'open-chunked'],
  [/\b(?:branching map|node map|slay the spire)\b/i, 'branching-nodes'],
  [/\b(?:hand[- ]?crafted levels|authored levels)\b/i, 'authored-levels'],
];

const HUD_RULES: readonly PromptRule<HudStyleId>[] = [
  [/\b(?:camera[- ]?viewfinder[- ]?hud|viewfinder[- ]?hud|shutter[- ]?hud|lens[- ]?hud)\b/i, 'camera-viewfinder-hud'],
  [/\b(?:atc[- ]?radar[- ]?strip|flight[- ]?strip[- ]?hud|atc[- ]?hud|radar[- ]?strip[- ]?hud)\b/i, 'atc-radar-strip'],
  [/\b(?:zen[- ]?calligraphy[- ]?bar|calligraphy[- ]?hud|washi[- ]?hud|ink[- ]?seal[- ]?hud)\b/i, 'zen-calligraphy-bar'],
  [/\b(?:gladiator[- ]?banner|banner[- ]?crest[- ]?hud|colosseum[- ]?hud|arena[- ]?crest[- ]?hud)\b/i, 'gladiator-banner-crest'],
  [/\b(?:sonar[- ]?scope|sonar[- ]?dial|submarine[- ]?hud)\b/i, 'sonar-scope-dial'],
  [/\b(?:courtroom[- ]?hud|evidence[- ]?bar|witness[- ]?docket)\b/i, 'courtroom-evidence-bar'],
  [/\b(?:potion[- ]?shelf|apothecary[- ]?hud|vial[- ]?rack[- ]?hud)\b/i, 'potion-shelf-ribbon'],
  [/\b(?:railroad[- ]?timetable|train[- ]?timetable|split[- ]?flap[- ]?hud)\b/i, 'railroad-timetable'],
  [/\b(?:brutalist[- ]?monolith|monolith[- ]?bar|brutalist[- ]?hud)\b/i, 'brutalist-monolith-bar'],
  [/\b(?:floating[- ]?pips|pip[- ]?hud|minimal[- ]?pips)\b/i, 'minimal-floating-pips'],
  [/\b(?:art[- ]?deco[- ]?hud|deco[- ]?marquee|gilded[- ]?hud)\b/i, 'art-deco-marquee'],
  [/\b(?:hand[- ]?drawn[- ]?hud|sketch[- ]?ui|doodle[- ]?hud)\b/i, 'hand-drawn-sketch'],
  [/\b(?:frosted[- ]?glass[- ]?hud|glass[- ]?card[- ]?ui|glassmorphic hud)\b/i, 'glass-frosted-card'],
  [/\b(?:lcd[- ]?bezel|retro[- ]?lcd|handheld[- ]?bezel)\b/i, 'retro-lcd-bezel'],
  [/\b(?:typewriter|dossier hud|case file ui)\b/i, 'typewriter-dossier'],
  [/\b(?:comic hud|speech bubble hud|comic panel ui)\b/i, 'comic-speech'],
  [/\b(?:spellbook hud|rpg bar|party portraits ui)\b/i, 'rpg-spellbook'],
  [/\b(?:broadcast hud|scoreboard|scorebug|sports ticker)\b/i, 'broadcast-scoreboard'],
  [/\b(?:crt terminal|terminal hud|phosphor ui)\b/i, 'crt-terminal'],
  [/\b(?:diegetic|no hud|in[- ]?world ui)\b/i, 'diegetic-world'],
  [/\b(?:cockpit(?!\s+dashboard)|mfd|flight hud)\b/i, 'cockpit-mfd'],
  [/\b(?:parchment hud|scroll banner|ribbon hud)\b/i, 'parchment-ribbon'],
  [/\b(?:minimal hud|clean ui)\b/i, 'minimal-floating'],
];

const TONE_RULES: readonly PromptRule<ToneId>[] = [
  [/\b(?:serene[- ]?contemplative|serene[- ]?tone|tranquil[- ]?zen|mindful[- ]?serene)\b/i, 'serene-contemplative'],
  [/\b(?:triumphant[- ]?sporting|sporting[- ]?triumph|stadium[- ]?roar|championship[- ]?glory)\b/i, 'triumphant-sporting'],
  [/\b(?:eccentric[- ]?whimsy|offbeat[- ]?whimsy|eccentric[- ]?quirky|oddball[- ]?whimsy)\b/i, 'eccentric-whimsy'],
  [/\b(?:investigative[- ]?cerebral|investigative[- ]?tone|sleuth[- ]?cerebral|eureka[- ]?deduction)\b/i, 'investigative-cerebral'],
  [/\b(?:hard[- ]?boiled[- ]?cynical|cynical[- ]?noir|world[- ]?weary|jaded[- ]?detective)\b/i, 'hardboiled-cynical'],
  [/\b(?:cozy[- ]?pastoral|pastoral[- ]?warm(?:th)?|rustic[- ]?cozy)\b/i, 'cozy-pastoral-warm'],
  [/\b(?:slapstick|frantic[- ]?comedy|zany[- ]?chaos|cartoon[- ]?mayhem)\b/i, 'frantic-slapstick'],
  [/\b(?:occult[- ]?esoteric|esoteric[- ]?tone|arcane[- ]?cryptic|hermetic)\b/i, 'occult-esoteric'],
  [/\b(?:hopeful[- ]?solarpunk|optimistic[- ]?eco|utopian[- ]?hopeful)\b/i, 'hopeful-solarpunk'],
  [/\b(?:bittersweet|nostalgic|wistful|coming[- ]?of[- ]?age)\b/i, 'bittersweet-nostalgic'],
  [/\b(?:mythic[- ]?solemn|solemn|reverent|sacred tone)\b/i, 'mythic-solemn'],
  [/\b(?:mischievous|caper[- ]?tone|cheeky[- ]?heist|sly[- ]?caper)\b/i, 'mischievous-heist'],
  [/\b(?:surreal|dreamlike|uncanny|fever[- ]?dream tone)\b/i, 'surreal-dreamlike'],
  [/\b(?:satirical|absurd|parody|deadpan comedy)\b/i, 'satirical-absurd'],
  [/\b(?:cerebral|clinical|analytical|cold logic)\b/i, 'cerebral-clinical'],
  [/\b(?:campy|pulp|b[- ]?movie|flamboyant)\b/i, 'campy-pulp'],
  [/\b(?:melancholic|poetic|somber)\b/i, 'melancholic-poetic'],
  [/\b(?:whimsical|quirky|playful|silly)\b/i, 'whimsical-playful'],
  [/\b(?:cozy|wholesome|relaxing|heartwarming)\b/i, 'cozy-wholesome'],
  [/\b(?:tense|suspense|dread|creepy|eerie)\b/i, 'tense-suspense'],
  [/\b(?:gritty|hard[- ]?boiled|military)\b/i, 'gritty-tactical'],
  [/\b(?:heroic|epic|legendary|grand)\b/i, 'heroic-epic'],
];

const LIGHTING_MOOD_RULES: readonly PromptRule<LightingMoodId>[] = [
  [/\b(?:zen[- ]?morning[- ]?mist|morning[- ]?garden[- ]?mist|kyoto[- ]?mist)\b/i, 'zen-morning-mist'],
  [/\b(?:fluorescent[- ]?mall|mall[- ]?haze|fluorescent[- ]?haze)\b/i, 'fluorescent-mall-haze'],
  [/\b(?:torchlit[- ]?colosseum|colosseum[- ]?torch(?:es|lit)?|arena[- ]?torches?)\b/i, 'torchlit-colosseum'],
  [/\b(?:savanna[- ]?golden[- ]?dust|savanna[- ]?dust|golden[- ]?savanna[- ]?light)\b/i, 'savanna-golden-dust'],
  [/\b(?:foggy[- ]?gaslamp|gaslamp[- ]?fog|gaslight[- ]?mist)\b/i, 'foggy-gaslamp'],
  [/\b(?:neon[- ]?rain(?:[- ]?wet)?|wet[- ]?neon|rain[- ]?slick neon)\b/i, 'neon-rain-wet'],
  [/\b(?:sunlit[- ]?dust|dust[- ]?motes|sunbeams?[- ]?dust)\b/i, 'sunlit-dust-motes'],
  [/\b(?:biolum[- ]?cavern|indigo[- ]?cavern|crystal[- ]?biolum)\b/i, 'biolum-cavern-indigo'],
  [/\b(?:aurora|northern[- ]?lights|polar[- ]?glow)\b/i, 'aurora-polar'],
  [/\b(?:volcanic[- ]?ember|lava[- ]?glow|magma[- ]?light|ember[- ]?haze)\b/i, 'volcanic-ember'],
  [/\b(?:caustics|underwater[- ]?caustics|sunlit[- ]?reef|ocean[- ]?rays)\b/i, 'underwater-caustics'],
  [/\b(?:eclipse|blood[- ]?moon|crimson[- ]?eclipse|red[- ]?eclipse)\b/i, 'eclipse-crimson'],
  [/\b(?:golden[- ]?hour|sunset glow|warm sunset(?!\s+palette))\b/i, 'golden-hour'],
  [/\b(?:chiaroscuro|noir lighting|high[- ]?contrast shadow)\b/i, 'noir-chiaroscuro'],
  [/\b(?:overcast|foggy|misty|diffused light)\b/i, 'overcast-mist'],
  [/\b(?:neon[- ]?night|midnight neon|rainy night)\b/i, 'neon-night'],
  [/\b(?:candlelit|torchlit|hearthlight|lantern light)\b/i, 'candlelit-warm'],
  [/\b(?:harsh desert|scorching sun|blazing sun)\b/i, 'harsh-desert'],
  [/\b(?:abyssal biolum|underwater glow|deep glow)\b/i, 'abyssal-biolum'],
  [/\b(?:moonlit|moonlight|silver night)\b/i, 'moonlit-silver'],
  [/\b(?:electric storm|lightning storm|thunderstorm)\b/i, 'storm-electric'],
  [/\b(?:dawn pastel|soft sunrise|morning pastel)\b/i, 'dawn-pastel'],
  [/\b(?:studio flat|flat lighting|unlit studio)\b/i, 'studio-flat'],
];

const META_PROGRESSION_RULES: readonly PromptRule<MetaProgressionId>[] = [
  [/\b(?:photo[- ]?field[- ]?journal|photo[- ]?journal|field[- ]?journal[- ]?album|wildlife[- ]?album)\b/i, 'photo-field-journal'],
  [/\b(?:knowledge[- ]?clue[- ]?board|clue[- ]?board[- ]?meta|metroidbrainia[- ]?board|deduction[- ]?log)\b/i, 'knowledge-clue-board'],
  [/\b(?:gladiator[- ]?hall[- ]?of[- ]?fame|hall[- ]?of[- ]?fame|arena[- ]?renown[- ]?hall)\b/i, 'gladiator-hall-of-fame'],
  [/\b(?:blueprint[- ]?tech[- ]?tree|tech[- ]?tree|research[- ]?blueprints?|chassis[- ]?tech[- ]?tree)\b/i, 'blueprint-tech-tree'],
  [/\b(?:museum[- ]?gallery|artifact[- ]?gallery|exhibit[- ]?wings?|museum[- ]?wings?)\b/i, 'museum-artifact-gallery'],
  [/\b(?:recipe[- ]?grimoire|grimoire[- ]?book|alchemy[- ]?grimoire|brew[- ]?book)\b/i, 'recipe-grimoire-book'],
  [/\b(?:fleet[- ]?hangar|garage[- ]?hangar|ship[- ]?hangar|vehicle[- ]?garage)\b/i, 'fleet-garage-hangar'],
  [/\b(?:daily[- ]?streak|calendar[- ]?streak|streak[- ]?tracker)\b/i, 'daily-streak-calendar'],
  [/\b(?:town[- ]?hub|rebuild[- ]?town|village[- ]?hub|hub[- ]?upgrades?)\b/i, 'town-hub-rebuild'],
  [/\b(?:deck[- ]?collection|relic[- ]?collection|card[- ]?unlocks?)\b/i, 'deck-relic-collection'],
  [/\b(?:elo[- ]?ladder|ranked[- ]?ladder|season[- ]?ladder|ranked[- ]?divisions?)\b/i, 'season-ladder-elo'],
  [/\b(?:skill[- ]?tree|talent tree|xp leveling|level up)\b/i, 'skill-tree-rpg'],
  [/\b(?:ability[- ]?gate|key relics|unlock abilities|metroidvania upgrades)\b/i, 'ability-gate-keys'],
  [/\b(?:branching endings|multiple endings|story routes)\b/i, 'branching-endings'],
  [/\b(?:prestige reset|rebirth|ascend reset)\b/i, 'prestige-reset'],
  [/\b(?:codex(?!\s+lore)|bestiary|compendium|collection log)\b/i, 'unlock-codex'],
  [/\b(?:star[- ]?rating|3[- ]?star|gold medals?|par rating)\b/i, 'star-rating-mastery'],
  [/\b(?:meta[- ]?shop|upgrade shop|meta currency|permanent upgrades)\b/i, 'meta-currency-shop'],
  [/\b(?:score[- ]?only|pure arcade|no meta)\b/i, 'score-only'],
];

const PACING_RULES: readonly PromptRule<PacingId>[] = [
  [/\b(?:escalating[- ]?crescendo|crescendo[- ]?pace|rising[- ]?crescendo)\b/i, 'escalating-crescendo'],
  [/\b(?:turn[- ]?timed[- ]?blitz|shot[- ]?clock[- ]?turn|blitz[- ]?turns?|timed[- ]?turns?)\b/i, 'turn-timed-blitz'],
  [/\b(?:zen[- ]?meditative|meditative|unhurried|zen[- ]?pace)\b/i, 'zen-meditative'],
  [/\b(?:contemplative|thinky|turn[- ]?paced)\b/i, 'contemplative-turn'],
  [/\b(?:tactical[- ]?deliberate|deliberate[- ]?pace|methodical)\b/i, 'tactical-deliberate'],
  [/\b(?:frantic(?!\s+(?:comedy|slapstick))|bullet[- ]?hell[- ]?pace|hyper[- ]?fast)\b/i, 'frantic-bullethell'],
  [/\b(?:5[- ]?sec(?:ond)?|micro[- ]?burst|microgame[- ]?pace)\b/i, 'micro-burst-5sec'],
  [/\b(?:slow[- ]?burn|creeping[- ]?tension|stalking[- ]?pace)\b/i, 'slow-burn-tension'],
  [/\b(?:rhythm[- ]?locked|beat[- ]?locked|on[- ]?the[- ]?beat)\b/i, 'rhythm-locked'],
  [/\b(?:brisk[- ]?arcade|snappy[- ]?arcade|fast[- ]?arcade)\b/i, 'brisk-arcade'],
  [/\b(?:steady[- ]?adventure|adventure[- ]?pace)\b/i, 'steady-adventure'],
];

const CONTROL_SCHEME_RULES: readonly PromptRule<ControlSchemeId>[] = [
  [/\b(?:radial[- ]?wheel|weapon[- ]?wheel|pie[- ]?menu controls?)\b/i, 'radial-wheel-menu'],
  [/\b(?:macro[- ]?hotkeys?|voice[- ]?controls?|command[- ]?hotkeys?)\b/i, 'voice-or-macro-hotkeys'],
  [/\b(?:one[- ]?switch|switch[- ]?accessible|single[- ]?switch)\b/i, 'accessibility-one-switch'],
  [/\b(?:one[- ]?hand(?:ed)?|thumb[- ]?only|one[- ]?tap)\b/i, 'one-hand-tap'],
  [/\b(?:mouse[- ]?only|click[- ]?only|point[- ]?and[- ]?click controls?)\b/i, 'mouse-only-tactical'],
  [/\b(?:typing[- ]?controls?|typing[- ]?keyboard|type[- ]?commands?)\b/i, 'typing-keyboard'],
  [/\b(?:swipe[- ]?controls?|touch[- ]?gesture|flick[- ]?to[- ]?move)\b/i, 'touch-gesture-swipe'],
  [/\b(?:gamepad[- ]?first|controller[- ]?first|dualshock|xbox controller)\b/i, 'gamepad-first'],
  [/\b(?:keyboard[- ]?precision|arrow[- ]?keys? precision|d[- ]?pad precision)\b/i, 'keyboard-precision'],
  [/\b(?:twin[- ]?stick controls?|dual[- ]?stick controls?)\b/i, 'twin-stick-aim'],
  [/\b(?:drag[- ]?and[- ]?drop controls?|pointer[- ]?drag)\b/i, 'pointer-drag-drop'],
  [/\b(?:universal[- ]?hybrid|all[- ]?inputs)\b/i, 'universal-hybrid'],
];

const COLOR_PALETTE_MOOD_RULES: readonly PromptRule<ColorPaletteMoodId>[] = [
  [/\b(?:deuteranopia[- ]?safe|red[- ]?green[- ]?colorblind)\b/i, 'colorblind-deuteranopia-safe'],
  [/\b(?:cyber[- ]?amber[- ]?terminal|amber[- ]?terminal palette)\b/i, 'cyber-amber-terminal'],
  [/\b(?:botanical[- ]?sage|sage[- ]?and[- ]?cream|sage[- ]?cream palette)\b/i, 'botanical-sage-cream'],
  [/\b(?:okabe[- ]?ito|colorblind[- ]?safe|color[- ]?blind[- ]?friendly)\b/i, 'colorblind-okabe-ito'],
  [/\b(?:high[- ]?contrast(?!\s+shadow)|wcag[- ]?contrast|accessible contrast)\b/i, 'high-contrast-accessible'],
  [/\b(?:warm[- ]?sunset palette|sunset[- ]?analogous)\b/i, 'warm-sunset-analogous'],
  [/\b(?:cool[- ]?nordic|nordic[- ]?palette|nord[- ]?palette)\b/i, 'cool-nordic-triad'],
  [/\b(?:acid[- ]?cyber|acid[- ]?palette|neon[- ]?complementary)\b/i, 'acid-cyber-complementary'],
  [/\b(?:sepia[- ]?archival|sepia[- ]?palette|archival[- ]?tone)\b/i, 'sepia-archival'],
  [/\b(?:pastel[- ]?macaron|macaron[- ]?palette)\b/i, 'pastel-macaron'],
  [/\b(?:monochrome[- ]?accent|sin[- ]?city palette|single[- ]?accent monochrome)\b/i, 'monochrome-accent'],
  [/\b(?:jewel[- ]?rich|jewel[- ]?tones?|gemstone palette)\b/i, 'jewel-rich'],
  [/\b(?:earth[- ]?terracotta|terracotta[- ]?palette|earthy[- ]?palette)\b/i, 'earth-terracotta'],
];

const FAIL_STATE_RULES: readonly PromptRule<FailStateStyleId>[] = [
  [/\b(?:bankruptcy|debt[- ]?bailout|insolvency[- ]?fail)\b/i, 'bankruptcy-debt-bailout'],
  [/\b(?:narrative[- ]?consequence|story[- ]?consequence|branch[- ]?consequence)\b/i, 'narrative-branch-consequence'],
  [/\b(?:ironman|save[- ]?wipe|hardcore[- ]?ironman)\b/i, 'ironman-hardcore'],
  [/\b(?:permadeath|perma[- ]?death|one[- ]?life run)\b/i, 'permadeath-run'],
  [/\b(?:undo[- ]?rewind|turn[- ]?rewind|unlimited undo|rewind[- ]?moves?)\b/i, 'undo-turn-rewind'],
  [/\b(?:no[- ]?fail|zero[- ]?fail|can'?t lose|cozy[- ]?no[- ]?fail)\b/i, 'no-fail-cozy'],
  [/\b(?:lose[- ]?loot|drop[- ]?loot on death|extraction[- ]?penalty)\b/i, 'extraction-lose-loot'],
  [/\b(?:3[- ]?lives|arcade[- ]?lives|extra[- ]?lives|lives[- ]?system)\b/i, 'lives-arcade'],
  [/\b(?:time[- ]?over|timer[- ]?score|beat[- ]?the[- ]?clock)\b/i, 'time-over-score'],
  [/\b(?:respawn[- ]?penalty|corpse[- ]?run|hp[- ]?respawn)\b/i, 'hp-respawn-penalty'],
  [/\b(?:checkpoint[- ]?retry|instant[- ]?retry|checkpoints?)\b/i, 'checkpoint-retry'],
];

const COMBAT_STYLE_RULES: readonly PromptRule<CombatStyleId>[] = [
  [/\b(?:non[- ]?violent|pacifist|zero[- ]?combat|no[- ]?combat)\b/i, 'non-violent-puzzle'],
  [/\b(?:melee[- ]?combo|parry[- ]?combat|sword[- ]?parry|close[- ]?quarters combo)\b/i, 'melee-combo-parry'],
  [/\b(?:ranged[- ]?combat|projectile[- ]?combat|gunplay|ballistic combat)\b/i, 'projectile-ranged'],
  [/\b(?:tactical[- ]?grid[- ]?combat|turn[- ]?tactical|grid[- ]?combat)\b/i, 'turn-tactical-grid'],
  [/\b(?:card[- ]?synergy|deck[- ]?combo|combo[- ]?cards?)\b/i, 'card-synergy-combo'],
  [/\b(?:stealth[- ]?takedown|silent[- ]?takedown|ambush[- ]?stealth|assassination)\b/i, 'stealth-takedown'],
  [/\b(?:knockback[- ]?combat|ring[- ]?out|sumo[- ]?knockback|collision[- ]?knockback)\b/i, 'physics-collision-knockback'],
  [/\b(?:automated[- ]?turrets?|tower[- ]?combat|auto[- ]?turret)\b/i, 'tower-automated'],
  [/\b(?:trade[- ]?outbid|economic[- ]?combat|auction[- ]?bidding|market[- ]?warfare)\b/i, 'economy-trade-outbid'],
  [/\b(?:dodge[- ]?graze|graze[- ]?survival|bullet[- ]?graze)\b/i, 'dodge-graze-survival'],
];

const AI_BEHAVIOR_RULES: readonly PromptRule<AiBehaviorId>[] = [
  [/\b(?:swarm[- ]?flocking|boids?[- ]?ai|flocking[- ]?swarm)\b/i, 'swarm-flocking'],
  [/\b(?:tactical[- ]?flanking|flanking[- ]?ai|squad[- ]?flank)\b/i, 'tactical-flanking'],
  [/\b(?:stealth[- ]?patrol|guard[- ]?alert[- ]?ai|patrol[- ]?vision[- ]?ai)\b/i, 'stealth-patrol-alert'],
  [/\b(?:adaptive[- ]?director|ai[- ]?director|intensity[- ]?director)\b/i, 'adaptive-director'],
  [/\b(?:utility[- ]?ai|colony[- ]?needs[- ]?ai|autonomous[- ]?colonists?)\b/i, 'utility-colony-needs'],
  [/\b(?:card[- ]?heuristic|minimax[- ]?ai|board[- ]?heuristic[- ]?bot)\b/i, 'card-heuristic-bot'],
  [/\b(?:spline[- ]?rival|racing[- ]?rival[- ]?ai|traffic[- ]?spline[- ]?ai)\b/i, 'racing-spline-rival'],
  [/\b(?:boss[- ]?phase[- ]?ai|multi[- ]?phase[- ]?boss[- ]?ai|scripted[- ]?boss)\b/i, 'boss-phase-scripted'],
  [/\b(?:ambient[- ]?wildlife|passive[- ]?critters?|wandering[- ]?wildlife)\b/i, 'passive-ambient-wildlife'],
  [/\b(?:choreographed[- ]?patterns?|pattern[- ]?ai|predictable[- ]?loops?)\b/i, 'pattern-choreographed'],
];

const VFX_DENSITY_RULES: readonly PromptRule<VfxDensityId>[] = [
  [/\b(?:reduced[- ]?vfx|reduced[- ]?motion[- ]?vfx|flash[- ]?safe[- ]?vfx|low[- ]?stimulation[- ]?vfx)\b/i, 'reduced-accessibility'],
  [/\b(?:minimal[- ]?vfx|clean[- ]?vfx|subtle[- ]?particles?)\b/i, 'minimal-clean'],
  [/\b(?:crisp[- ]?tactile[- ]?vfx|tactile[- ]?vfx|grounded[- ]?particles?)\b/i, 'crisp-tactile'],
  [/\b(?:juicy[- ]?arcade[- ]?vfx|juicy[- ]?vfx|explosive[- ]?particles?|heavy[- ]?juice)\b/i, 'juicy-arcade'],
  [/\b(?:cinematic[- ]?vfx|atmospheric[- ]?vfx|ambient[- ]?embers?)\b/i, 'cinematic-atmospheric'],
  [/\b(?:pixel[- ]?burst[- ]?vfx|retro[- ]?pixel[- ]?vfx|pixel[- ]?particles?)\b/i, 'retro-pixel-burst'],
  [/\b(?:ink[- ]?vfx|calligraphic[- ]?vfx|brush[- ]?slash[- ]?vfx)\b/i, 'ink-calligraphic'],
];

const SESSION_LENGTH_RULES: readonly PromptRule<SessionLengthId>[] = [
  [/\b(?:2[- ]?min(?:ute)?|micro[- ]?session|two[- ]?minute)\b/i, 'micro-2min'],
  [/\b(?:5[- ]?min(?:ute)?|coffee[- ]?break|five[- ]?minute)\b/i, 'coffee-break-5min'],
  [/\b(?:10[- ]?min(?:ute)?|ten[- ]?minute|arcade[- ]?10min)\b/i, 'arcade-10min'],
  [/\b(?:25[- ]?min(?:ute)?|roguelike[- ]?25min|half[- ]?hour run)\b/i, 'roguelike-25min'],
  [/\b(?:episodic[- ]?campaign|multi[- ]?hour campaign|campaign[- ]?episodic)\b/i, 'campaign-episodic'],
  [/\b(?:endless[- ]?chill|chill[- ]?endless|relaxed[- ]?endless)\b/i, 'endless-chill'],
  [/\b(?:daily[- ]?one[- ]?shot|one[- ]?shot[- ]?daily|single[- ]?daily run)\b/i, 'daily-one-shot'],
];

const ECONOMY_MODEL_RULES: readonly PromptRule<EconomyModelId>[] = [
  [/\b(?:supply[- ]?and[- ]?demand|market[- ]?economy|commodity[- ]?market|supply[- ]?demand)\b/i, 'market-supply-demand'],
  [/\b(?:deck[- ]?mana[- ]?curve|mana[- ]?curve[- ]?economy|mana[- ]?economy)\b/i, 'deck-mana-curve'],
  [/\b(?:ammo[- ]?scarcity|scarce[- ]?ammo|ration[- ]?scarcity|limited[- ]?ammo[- ]?economy)\b/i, 'ammo-scarcity-survival'],
  [/\b(?:action[- ]?points?[- ]?economy|energy[- ]?action[- ]?points?|ap[- ]?budget)\b/i, 'energy-action-points'],
  [/\b(?:multi[- ]?resource|resource[- ]?gathering[- ]?economy|gather[- ]?and[- ]?refine)\b/i, 'multi-resource-gather'],
  [/\b(?:gacha[- ]?loot|loot[- ]?drop[- ]?economy|rarity[- ]?(?:gacha|loot[- ]?drops?)|loot[- ]?drops?|relic[- ]?drops?)\b/i, 'gacha-loot-drops'],
  [/\b(?:single[- ]?gold[- ]?shop|gold[- ]?shop[- ]?economy|coin[- ]?shop)\b/i, 'single-gold-shop'],
  [/\b(?:score[- ]?multiplier[- ]?chain|multiplier[- ]?chain|combo[- ]?multiplier[- ]?economy)\b/i, 'score-multiplier-chain'],
  [/\b(?:no[- ]?economy|pure[- ]?skill[- ]?economy|zero[- ]?currency)\b/i, 'none-pure-skill'],
];

const NARRATIVE_DELIVERY_RULES: readonly PromptRule<NarrativeDeliveryId>[] = [
  [/\b(?:branching[- ]?choice[- ]?tree|dialogue[- ]?choice[- ]?tree|branching[- ]?dialogue[- ]?tree)\b/i, 'branching-choice-tree'],
  [/\b(?:visual[- ]?novel[- ]?portraits?|character[- ]?portraits?(?:[- ]?dialogue)?|vn[- ]?portraits?)\b/i, 'visual-novel-portraits'],
  [/\b(?:radio[- ]?codec|codec[- ]?comms?|cockpit[- ]?radio[- ]?comms?)\b/i, 'radio-codec-comms'],
  [/\b(?:procedural[- ]?chronicle|chronicle[- ]?log|history[- ]?chronicle)\b/i, 'procedural-chronicle-log'],
  [/\b(?:codex[- ]?lore|lore[- ]?entries|discoverable[- ]?lore|field[- ]?lore[- ]?notes?)\b/i, 'codex-lore-entries'],
  [/\b(?:bark[- ]?bubbles?|floating[- ]?barks?|speech[- ]?bubbles?(?:[- ]?dialogue)?)\b/i, 'bark-floating-bubbles'],
  [/\b(?:environmental[- ]?storytelling|environmental[- ]?props[- ]?narrative|wordless[- ]?narrative)\b/i, 'environmental-props'],
  [/\b(?:no[- ]?narrative|pure[- ]?arcade[- ]?narrative|zero[- ]?story[- ]?text)\b/i, 'none-pure-arcade'],
];

const PHYSICS_FEEL_RULES: readonly PromptRule<PhysicsFeelId>[] = [
  [/\b(?:snappy[- ]?instant|instant[- ]?snappy[- ]?feel|tight[- ]?snappy[- ]?controls?)\b/i, 'snappy-instant'],
  [/\b(?:weighty[- ]?momentum|heavy[- ]?momentum[- ]?feel|grounded[- ]?inertia)\b/i, 'weighty-momentum'],
  [/\b(?:floaty[- ]?low[- ]?gravity|low[- ]?gravity[- ]?feel|floaty[- ]?jumps?)\b/i, 'floaty-low-gravity'],
  [/\b(?:drifty[- ]?ice|ice[- ]?arc[- ]?feel|slippery[- ]?drifty[- ]?feel)\b/i, 'drifty-ice-arc'],
  [/\b(?:tank[- ]?heavy[- ]?turn|tank[- ]?controls?[- ]?feel|heavy[- ]?hull[- ]?turn)\b/i, 'tank-heavy-turn'],
  [/\b(?:elastic[- ]?bouncy|bouncy[- ]?rubbery[- ]?feel|springy[- ]?rebound[- ]?feel)\b/i, 'elastic-bouncy'],
  [/\b(?:grid[- ]?step[- ]?crisp|crisp[- ]?grid[- ]?feel|tile[- ]?locked[- ]?feel)\b/i, 'grid-step-crisp'],
  [/\b(?:tactile[- ]?board[- ]?snap|board[- ]?snap[- ]?feel|magnetic[- ]?tile[- ]?snap)\b/i, 'tactile-board-snap'],
];

const CAMERA_JUICE_RULES: readonly PromptRule<CameraJuiceId>[] = [
  [/\b(?:motion[- ]?safe[- ]?reduced|motion[- ]?safe[- ]?camera|zero[- ]?screen[- ]?shake|reduced[- ]?motion[- ]?camera)\b/i, 'motion-safe-reduced'],
  [/\b(?:punched[- ]?impact[- ]?shake|heavy[- ]?screen[- ]?shake|impact[- ]?camera[- ]?shake)\b/i, 'punched-impact-shake'],
  [/\b(?:cinematic[- ]?dolly[- ]?zoom|dolly[- ]?zoom[- ]?camera|dramatic[- ]?zoom[- ]?cam)\b/i, 'cinematic-dolly-zoom'],
  [/\b(?:dynamic[- ]?lookahead|velocity[- ]?lookahead[- ]?cam|lookahead[- ]?camera)\b/i, 'dynamic-lookahead'],
  [/\b(?:tactical[- ]?pan[- ]?zoom|pan[- ]?and[- ]?zoom[- ]?camera|battlefield[- ]?pan[- ]?zoom)\b/i, 'tactical-pan-zoom'],
  [/\b(?:gentle[- ]?follow|smooth[- ]?follow[- ]?camera|calm[- ]?follow[- ]?cam)\b/i, 'gentle-follow'],
  [/\b(?:locked[- ]?static|static[- ]?camera|fixed[- ]?static[- ]?cam)\b/i, 'locked-static'],
];

/** Deterministically infer matching 36-axis matrix inputs from a free-text prompt. */
export function suggestMatrixFromPrompt(prompt: string): GameMatrixInput {
  const raw = String(prompt || '').trim();
  if (!raw) return {};
  const text = normalizePromptSemantics(raw);
  const mode: GameRenderMode | undefined = /\b3d\b/i.test(text)
    ? '3d'
    : /\bcanvas2d\b/i.test(text)
      ? 'canvas2d'
      : /\b2d\b/i.test(text)
        ? '2d'
        : undefined;
  const orientation: ViewportOrientation | undefined = /\b(?:portrait|vertical(?!\s+(?:tower|roguelike))|mobile[- ]?first)\b/i.test(text)
    ? 'portrait'
    : /\b(?:landscape|widescreen)\b/i.test(text)
      ? 'landscape'
      : undefined;

  const out: {
    art?: ArtStyleId; genre?: GenreId; play?: PlayStyleId; camera?: CameraStyleId;
    mode?: GameRenderMode; orientation?: ViewportOrientation;
    setting?: SettingId; loop?: LoopStyleId; audio?: AudioStyleId;
    physics?: PhysicsModelId; players?: PlayerModeId;
    difficulty?: DifficultyCurveId; worldGen?: WorldGenId;
    hudStyle?: HudStyleId; tone?: ToneId;
    lightingMood?: LightingMoodId; metaProgression?: MetaProgressionId;
    pacing?: PacingId; controlScheme?: ControlSchemeId;
    colorPaletteMood?: ColorPaletteMoodId; failStateStyle?: FailStateStyleId;
    combatStyle?: CombatStyleId; aiBehavior?: AiBehaviorId;
    vfxDensity?: VfxDensityId; sessionLength?: SessionLengthId;
    economyModel?: EconomyModelId; narrativeDelivery?: NarrativeDeliveryId;
    physicsFeel?: PhysicsFeelId; cameraJuice?: CameraJuiceId;
    progressionCurve?: ProgressionCurveId; worldScale?: WorldScaleId;
    soundMix?: SoundMixId; uiDensity?: UiDensityId;
    accessibilityPreset?: AccessibilityPresetId; proceduralAudioFoley?: ProceduralAudioFoleyId;
    animationStyle?: AnimationStyleId; scoringStructure?: ScoringStructureId;
  } = {};

  const art = matchTwo(text, ART_RULES_EXT, ART_RULES); if (art) out.art = art;
  const genre = matchTwo(text, GENRE_RULES_EXT, GENRE_RULES); if (genre) out.genre = genre;
  const play = matchTwo(text, PLAY_RULES_EXT, PLAY_RULES); if (play) out.play = play;
  const camera = matchTwo(text, CAMERA_RULES_EXT, CAMERA_RULES); if (camera) out.camera = camera;
  if (mode) out.mode = mode;
  if (orientation) out.orientation = orientation;
  const setting = matchTwo(text, SETTING_RULES_EXT, SETTING_RULES); if (setting) out.setting = setting;
  const loop = matchTwo(text, LOOP_RULES_EXT, LOOP_RULES); if (loop) out.loop = loop;
  const audio = matchTwo(text, AUDIO_RULES_EXT, AUDIO_RULES); if (audio) out.audio = audio;
  const physics = matchTwo(text, PHYSICS_RULES_EXT, PHYSICS_RULES); if (physics) out.physics = physics;
  const players = matchFirst(text, PLAYER_RULES); if (players) out.players = players;
  const difficulty = matchFirst(text, DIFFICULTY_RULES); if (difficulty) out.difficulty = difficulty;
  const worldGen = matchFirst(text, WORLDGEN_RULES); if (worldGen) out.worldGen = worldGen;
  const hudStyle = matchTwo(text, HUD_RULES_EXT, HUD_RULES); if (hudStyle) out.hudStyle = hudStyle;
  const tone = matchTwo(text, TONE_RULES_EXT, TONE_RULES); if (tone) out.tone = tone;
  const lightingMood = matchTwo(text, LIGHTING_MOOD_RULES_EXT, LIGHTING_MOOD_RULES); if (lightingMood) out.lightingMood = lightingMood;
  const metaProgression = matchTwo(text, META_PROGRESSION_RULES_EXT, META_PROGRESSION_RULES); if (metaProgression) out.metaProgression = metaProgression;
  const pacing = matchFirst(text, PACING_RULES); if (pacing) out.pacing = pacing;
  const controlScheme = matchFirst(text, CONTROL_SCHEME_RULES); if (controlScheme) out.controlScheme = controlScheme;
  const colorPaletteMood = matchFirst(text, COLOR_PALETTE_MOOD_RULES); if (colorPaletteMood) out.colorPaletteMood = colorPaletteMood;
  const failStateStyle = matchFirst(text, FAIL_STATE_RULES); if (failStateStyle) out.failStateStyle = failStateStyle;
  const combatStyle = matchFirst(text, COMBAT_STYLE_RULES); if (combatStyle) out.combatStyle = combatStyle;
  const aiBehavior = matchFirst(text, AI_BEHAVIOR_RULES); if (aiBehavior) out.aiBehavior = aiBehavior;
  const vfxDensity = matchFirst(text, VFX_DENSITY_RULES); if (vfxDensity) out.vfxDensity = vfxDensity;
  const sessionLength = matchFirst(text, SESSION_LENGTH_RULES); if (sessionLength) out.sessionLength = sessionLength;
  const economyModel = matchFirst(text, ECONOMY_MODEL_RULES); if (economyModel) out.economyModel = economyModel;
  const narrativeDelivery = matchFirst(text, NARRATIVE_DELIVERY_RULES); if (narrativeDelivery) out.narrativeDelivery = narrativeDelivery;
  const physicsFeel = matchFirst(text, PHYSICS_FEEL_RULES); if (physicsFeel) out.physicsFeel = physicsFeel;
  const cameraJuice = matchFirst(text, CAMERA_JUICE_RULES); if (cameraJuice) out.cameraJuice = cameraJuice;
  const progressionCurve = matchFirst(text, PROGRESSION_CURVE_RULES); if (progressionCurve) out.progressionCurve = progressionCurve;
  const worldScale = matchFirst(text, WORLD_SCALE_RULES); if (worldScale) out.worldScale = worldScale;
  const soundMix = matchFirst(text, SOUND_MIX_RULES); if (soundMix) out.soundMix = soundMix;
  const uiDensity = matchFirst(text, UI_DENSITY_RULES); if (uiDensity) out.uiDensity = uiDensity;
  const accessibilityPreset = matchFirst(text, ACCESSIBILITY_PRESET_RULES); if (accessibilityPreset) out.accessibilityPreset = accessibilityPreset;
  const proceduralAudioFoley = matchFirst(text, PROCEDURAL_AUDIO_FOLEY_RULES); if (proceduralAudioFoley) out.proceduralAudioFoley = proceduralAudioFoley;
  const animationStyle = matchFirst(text, ANIMATION_STYLE_RULES); if (animationStyle) out.animationStyle = animationStyle;
  const scoringStructure = matchFirst(text, SCORING_STRUCTURE_RULES); if (scoringStructure) out.scoringStructure = scoringStructure;
  return out;
}
