/**
 * Extended Deterministic Prompt-to-Matrix Regex Rule Tables (`matrix-prompt-rules-ext.ts`).
 * Holds Phase 3 art/genre/play/camera/setting/loop/audio/physics/HUD/tone/lighting/meta rules
 * plus Axes 29-36 (`progressionCurve`, `worldScale`, `soundMix`, `uiDensity`, `accessibilityPreset`,
 * `proceduralAudioFoley`, `animationStyle`, `scoringStructure`) so EVERY prompt file remains
 * strictly < 520 LOC. Prepended before base rules for collision-free precedence.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { CameraStyleId, GenreId, PlayStyleId } from './genre-catalog.ts';
import type {
  AccessibilityPresetId, AnimationStyleId, AudioStyleId, HudStyleId, LoopStyleId, PhysicsModelId,
  ProceduralAudioFoleyId, ProgressionCurveId, ScoringStructureId, SettingId, SoundMixId, ToneId,
  UiDensityId, WorldScaleId,
} from './matrix-axes.ts';
import type { PromptRule } from './matrix-prompt-rules.ts';
import type { LightingMoodId, MetaProgressionId } from './types.ts';

export const ART_RULES_EXT: readonly PromptRule<ArtStyleId>[] = [
  [/\b(?:cartographic[- ]?atlas|nautical[- ]?atlas|vintage[- ]?cartography|engraved[- ]?map[- ]?atlas)\b/i, 'cartographic-atlas'],
  [/\b(?:c64|commodore[- ]?64|retro[- ]?c64(?:[- ]?palette)?|c64[- ]?16[- ]?color)\b/i, 'retro-c64-palette'],
  [/\b(?:dos[- ]?vga|retro[- ]?dos(?:[- ]?vga)?|vga[- ]?256|mode[- ]?13h|90s[- ]?dos[- ]?vga)\b/i, 'retro-dos-vga'],
  [/\b(?:claymation(?:[- ]?felt)?(?:[- ]?stop)?|stop[- ]?motion[- ]?clay|felt[- ]?stop[- ]?motion|plasticine[- ]?stop[- ]?motion)\b/i, 'claymation-felt-stop'],
  [/\b(?:cyber[- ]?hologram(?:[- ]?ui)?|hologram[- ]?ui|holo[- ]?ui[- ]?art|diegetic[- ]?hologram)\b/i, 'cyber-hologram-ui'],
  [/\b(?:bauhaus[- ]?poster(?:[- ]?bold)?|bold[- ]?bauhaus[- ]?poster|constructivist[- ]?poster)\b/i, 'bauhaus-poster-bold'],
  [/\b(?:gongbi|chinese[- ]?gongbi(?:[- ]?silk)?|silk[- ]?scroll[- ]?painting|ming[- ]?silk[- ]?art)\b/i, 'chinese-gongbi-silk'],
  [/\b(?:persian[- ]?miniature(?:[- ]?gold)?|illuminated[- ]?persian|persian[- ]?gold[- ]?miniature)\b/i, 'persian-miniature-gold'],
  [/\b(?:mayan[- ]?jade(?:[- ]?carving)?|jade[- ]?carving|carved[- ]?jade[- ]?relief)\b/i, 'mayan-jade-carving'],
  [/\b(?:art[- ]?nouveau(?!\s+(?:filigree|hud|ui))|mucha|jugendstil|belle[- ]?epoque[- ]?poster)\b/i, 'art-nouveau-mucha'],
  [/\b(?:noir[- ]?charcoal(?:[- ]?sketch)?|charcoal[- ]?sketch|charcoal[- ]?noir|graphite[- ]?charcoal)\b/i, 'noir-charcoal-sketch'],
  [/\b(?:pop[- ]?art[- ]?screenprint|screenprint[- ]?pop[- ]?art|warhol[- ]?screenprint|silkscreen[- ]?pop[- ]?art)\b/i, 'pop-art-screenprint'],
  [/\b(?:chalk[- ]?pastel[- ]?twilight|twilight[- ]?chalk[- ]?pastel|twilight[- ]?pastel[- ]?chalk)\b/i, 'chalk-pastel-twilight'],
  [/\b(?:neon[- ]?arcade[- ]?carpet|arcade[- ]?carpet|bowling[- ]?alley[- ]?carpet|blacklight[- ]?carpet)\b/i, 'neon-arcade-carpet'],
  [/\b(?:greek[- ]?terracotta(?:[- ]?vase)?|black[- ]?figure[- ]?vase|red[- ]?figure[- ]?pottery|aegean[- ]?amphora[- ]?art)\b/i, 'greek-terracotta-vase'],
  [/\b(?:nordic[- ]?runestone|carved[- ]?runestone|viking[- ]?runestone|futhark[- ]?stone)\b/i, 'nordic-runestone'],
  [/\b(?:isometric[- ]?paper[- ]?craft|iso[- ]?paper[- ]?craft|paper[- ]?craft[- ]?diorama)\b/i, 'isometric-paper-craft'],
  [/\b(?:biopunk[- ]?chitin(?:[- ]?glow)?|chitin[- ]?glow|organic[- ]?chitin[- ]?art)\b/i, 'biopunk-chitin-glow'],
  [/\b(?:pastel[- ]?risograph(?:[- ]?zine)?|risograph[- ]?zine|pastel[- ]?riso[- ]?zine)\b/i, 'pastel-risograph-zine'],
  [/\b(?:monochrome[- ]?manga(?:[- ]?tone)?|screentone[- ]?manga|manga[- ]?screentone|bw[- ]?manga[- ]?tone)\b/i, 'monochrome-manga-tone'],
];

export const GENRE_RULES_EXT: readonly PromptRule<GenreId>[] = [
  [/\b(?:pinball[- ]?roguelike|roguelike[- ]?pinball|peggle[- ]?roguelike|ballionaire)\b/i, 'pinball-roguelike'],
  [/\b(?:survivors?[- ]?bullet[- ]?heaven[- ]?3d|3d[- ]?bullet[- ]?heaven|bullet[- ]?heaven[- ]?3d|3d[- ]?survivors?|megabonk)\b/i, 'survivors-bullet-heaven-3d'],
  [/\b(?:rhythm[- ]?tactics(?:[- ]?dungeon)?|necrodancer|crypt[- ]?of[- ]?the[- ]?necrodancer|beat[- ]?dungeon[- ]?crawler)\b/i, 'rhythm-tactics-dungeon'],
  [/\b(?:deck[- ]?city[- ]?builder|card[- ]?city[- ]?builder|deckbuilding[- ]?city[- ]?builder|kingdoms[- ]?and[- ]?cards)\b/i, 'deck-city-builder'],
  [/\b(?:ferry[- ]?boat(?:[- ]?harbor)?[- ]?sim|harbor[- ]?ferry[- ]?sim|ferry[- ]?captain|tugboat[- ]?harbor[- ]?sim)\b/i, 'ferry-boat-harbor-sim'],
  [/\b(?:hospital[- ]?(?:clinic[- ]?)?tycoon|clinic[- ]?tycoon|two[- ]?point[- ]?hospital|medical[- ]?triage[- ]?sim|er[- ]?triage[- ]?tycoon)\b/i, 'hospital-clinic-tycoon'],
  [/\b(?:detective[- ]?forensics(?:[- ]?lab)?|forensics[- ]?lab|crime[- ]?lab[- ]?sim|forensic[- ]?analysis[- ]?game)\b/i, 'detective-forensics-lab'],
  [/\b(?:music[- ]?dj(?:[- ]?turntable)?|dj[- ]?turntable|dj[- ]?hero|turntable[- ]?scratch[- ]?game|vinyl[- ]?dj[- ]?sim)\b/i, 'music-dj-turntable'],
  [/\b(?:domino[- ]?chain(?:[- ]?physics)?|domino[- ]?topple|rube[- ]?goldberg[- ]?domino|domino[- ]?cascade)\b/i, 'domino-chain-physics'],
  [/\b(?:origami[- ]?(?:fold[- ]?)?puzzle|paper[- ]?folding[- ]?(?:origami[- ]?)?puzzle|origami[- ]?fold|fold[- ]?blueprint[- ]?puzzle|crease[- ]?fold[- ]?puzzle)\b/i, 'origami-fold-puzzle'],
  [/\b(?:archery[- ]?(?:wind[- ]?)?range|archery[- ]?wind|bow[- ]?target[- ]?range|wind[- ]?archery|target[- ]?archery[- ]?sim)\b/i, 'archery-wind-range'],
  [/\b(?:mech[- ]?tactical[- ]?squad|into[- ]?the[- ]?breach|tactical[- ]?mech[- ]?squad|mecha[- ]?squad[- ]?tactics|front[- ]?mission)\b/i, 'mech-tactical-squad'],
];

export const PLAY_RULES_EXT: readonly PromptRule<PlayStyleId>[] = [
  [/\b(?:beat[- ]?grid[- ]?step|step[- ]?on[- ]?the[- ]?beat|rhythm[- ]?grid[- ]?step)\b/i, 'beat-grid-step'],
  [/\b(?:origami[- ]?crease[- ]?fold|crease[- ]?fold[- ]?controls?|fold[- ]?along[- ]?crease)\b/i, 'origami-crease-fold'],
  [/\b(?:turntable[- ]?scratch[- ]?cue|scratch[- ]?cue|crossfader[- ]?scratch)\b/i, 'turntable-scratch-cue'],
  [/\b(?:bow[- ]?draw[- ]?wind[- ]?aim|draw[- ]?and[- ]?release[- ]?bow|wind[- ]?compensated[- ]?bow)\b/i, 'bow-draw-wind-aim'],
];

export const CAMERA_RULES_EXT: readonly PromptRule<CameraStyleId>[] = [
  [/\b(?:isometric[- ]?rotatable(?:[- ]?4dir)?|rotatable[- ]?isometric|4[- ]?dir[- ]?iso(?:metric)?)\b/i, 'isometric-rotatable-4dir'],
  [/\b(?:first[- ]?person[- ]?cockpit(?:[- ]?3d)?|3d[- ]?cockpit[- ]?cam|cockpit[- ]?3d[- ]?camera)\b/i, 'first-person-cockpit-3d'],
  [/\b(?:macro[- ]?tabletop(?:[- ]?closeup)?|tabletop[- ]?closeup|macro[- ]?desk[- ]?cam)\b/i, 'macro-tabletop-closeup'],
  [/\b(?:multi[- ]?lane[- ]?perspective|3d[- ]?lane[- ]?highway|perspective[- ]?lanes?[- ]?cam)\b/i, 'multi-lane-perspective'],
];

export const SETTING_RULES_EXT: readonly PromptRule<SettingId>[] = [
  [/\b(?:mayan[- ]?jungle(?:[- ]?temple)?|mayan[- ]?temple|chichen[- ]?itza|yucatan[- ]?temple)\b/i, 'mayan-jungle-temple'],
  [/\b(?:ancient[- ]?greece(?:[- ]?aegean)?|aegean[- ]?greece|aegean[- ]?islands?|hellenic[- ]?aegean)\b/i, 'ancient-greece-aegean'],
  [/\b(?:nordic[- ]?fjord(?:[- ]?longhouse)?|fjord[- ]?longhouse|viking[- ]?longhouse|norse[- ]?fjord)\b/i, 'nordic-fjord-longhouse'],
  [/\b(?:persian[- ]?palace(?:[- ]?courtyard)?|persian[- ]?courtyard|isfahan[- ]?palace)\b/i, 'persian-palace-courtyard'],
  [/\b(?:busy[- ]?metro[- ]?hospital|metro[- ]?hospital|emergency[- ]?ward[- ]?hospital|city[- ]?hospital)\b/i, 'busy-metro-hospital'],
  [/\b(?:harbor[- ]?ferry[- ]?archipelago|ferry[- ]?archipelago|coastal[- ]?ferry[- ]?harbor)\b/i, 'harbor-ferry-archipelago'],
  [/\b(?:bamboo[- ]?mountain[- ]?dojo|mountain[- ]?bamboo[- ]?dojo|bamboo[- ]?dojo)\b/i, 'bamboo-mountain-dojo'],
  [/\b(?:coral[- ]?reef[- ]?kingdom|undersea[- ]?coral[- ]?kingdom|reef[- ]?kingdom)\b/i, 'coral-reef-kingdom'],
  [/\b(?:neon[- ]?arcade[- ]?1980s|1980s[- ]?neon[- ]?arcade|80s[- ]?arcade[- ]?hall|retro[- ]?arcade[- ]?hall)\b/i, 'neon-arcade-1980s'],
  [/\b(?:volcanic[- ]?obsidian[- ]?caldera|obsidian[- ]?caldera|volcanic[- ]?caldera)\b/i, 'volcanic-obsidian-caldera'],
  [/\b(?:orbital[- ]?ring[- ]?megastructure|ringworld[- ]?megastructure|orbital[- ]?ring[- ]?station)\b/i, 'orbital-ring-megastructure'],
  [/\b(?:cozy[- ]?lighthouse[- ]?coast|lighthouse[- ]?coast|coastal[- ]?lighthouse[- ]?keeper)\b/i, 'cozy-lighthouse-coast'],
];

export const LOOP_RULES_EXT: readonly PromptRule<LoopStyleId>[] = [
  [/\b(?:triage[- ]?shift(?:[- ]?survival)?|er[- ]?shift[- ]?survival|ward[- ]?shift[- ]?loop)\b/i, 'triage-shift-survival'],
  [/\b(?:forensics[- ]?lab[- ]?case|forensic[- ]?case[- ]?loop|lab[- ]?case[- ]?file)\b/i, 'forensics-lab-case'],
  [/\b(?:fold[- ]?par[- ]?blueprint|crease[- ]?par[- ]?pack|blueprint[- ]?fold[- ]?loop)\b/i, 'fold-par-blueprint'],
  [/\b(?:dj[- ]?crowd[- ]?hype(?:[- ]?set)?|crowd[- ]?hype[- ]?set|headline[- ]?dj[- ]?set)\b/i, 'dj-crowd-hype-set'],
];

export const AUDIO_RULES_EXT: readonly PromptRule<AudioStyleId>[] = [
  [/\b(?:marimba[- ]?jungle(?:[- ]?pulse)?|jungle[- ]?marimba|wooden[- ]?marimba[- ]?pulse)\b/i, 'marimba-jungle-pulse'],
  [/\b(?:sitar[- ]?mystic(?:[- ]?raga)?|mystic[- ]?sitar|sitar[- ]?raga|sitar[- ]?drone)\b/i, 'sitar-mystic-raga'],
  [/\b(?:accordion[- ]?harbor(?:[- ]?waltz)?|harbor[- ]?accordion|sea[- ]?waltz[- ]?accordion)\b/i, 'accordion-harbor-waltz'],
  [/\b(?:ethereal[- ]?choir(?:[- ]?hymn)?|choir[- ]?hymn|sacred[- ]?choir[- ]?pad)\b/i, 'ethereal-choir-hymn'],
  [/\b(?:turntable[- ]?breakbeat|breakbeat[- ]?scratch|dj[- ]?breakbeat)\b/i, 'turntable-breakbeat'],
  [/\b(?:shakuhachi[- ]?zen|zen[- ]?shakuhachi|shakuhachi[- ]?flute[- ]?zen)\b/i, 'shakuhachi-zen'],
  [/\b(?:kalimba[- ]?lullaby|thumb[- ]?piano[- ]?lullaby|kalimba[- ]?thumb)\b/i, 'kalimba-lullaby'],
  [/\b(?:acid[- ]?303(?:[- ]?rave|[- ]?bass)?|tb[- ]?303[- ]?acid|303[- ]?rave)\b/i, 'acid-303-rave'],
  [/\b(?:celesta[- ]?music[- ]?box|harp[- ]?celesta|celesta[- ]?chimes?)\b/i, 'celesta-musicbox'],
  [/\b(?:industrial[- ]?metal[- ]?riff|djent[- ]?industrial[- ]?riff|industrial[- ]?metal[- ]?soundtrack)\b/i, 'industrial-metal-riff'],
];

export const PHYSICS_RULES_EXT: readonly PromptRule<PhysicsModelId>[] = [
  [/\b(?:domino[- ]?rigid[- ]?cascade|domino[- ]?topple[- ]?physics|rigid[- ]?domino[- ]?cascade)\b/i, 'domino-rigid-cascade'],
  [/\b(?:arrow[- ]?wind[- ]?ballistics|wind[- ]?arrow[- ]?physics|archery[- ]?ballistics)\b/i, 'arrow-wind-ballistics'],
  [/\b(?:origami[- ]?hinge[- ]?fold|paper[- ]?hinge[- ]?physics|crease[- ]?hinge[- ]?fold)\b/i, 'origami-hinge-fold'],
  [/\b(?:ferry[- ]?wake[- ]?buoyancy|harbor[- ]?wake[- ]?physics|ferry[- ]?buoyancy)\b/i, 'ferry-wake-buoyancy'],
];

export const HUD_RULES_EXT: readonly PromptRule<HudStyleId>[] = [
  [/\b(?:art[- ]?nouveau[- ]?filigree|filigree[- ]?hud|nouveau[- ]?hud)\b/i, 'art-nouveau-filigree'],
  [/\b(?:medical[- ]?triage[- ]?chart|triage[- ]?chart[- ]?hud|hospital[- ]?vitals[- ]?hud)\b/i, 'medical-triage-chart'],
  [/\b(?:dj[- ]?mixer[- ]?deck|mixer[- ]?deck[- ]?hud|vu[- ]?meter[- ]?hud)\b/i, 'dj-mixer-deck'],
  [/\b(?:carved[- ]?stone[- ]?tablet|stone[- ]?tablet[- ]?hud|jade[- ]?tablet[- ]?hud)\b/i, 'carved-stone-tablet'],
  [/\b(?:bamboo[- ]?scroll[- ]?strip|bamboo[- ]?scroll[- ]?hud|bamboo[- ]?strip[- ]?hud)\b/i, 'bamboo-scroll-strip'],
  [/\b(?:hologram[- ]?glass[- ]?arc|holo[- ]?glass[- ]?arc[- ]?hud|glass[- ]?arc[- ]?hud)\b/i, 'hologram-glass-arc'],
  [/\b(?:newspaper[- ]?broadsheet|broadsheet[- ]?hud|newsprint[- ]?masthead[- ]?hud)\b/i, 'newspaper-broadsheet'],
  [/\b(?:arcade[- ]?neon[- ]?bezel|neon[- ]?bezel[- ]?hud|cabinet[- ]?neon[- ]?bezel)\b/i, 'arcade-neon-bezel'],
];

export const TONE_RULES_EXT: readonly PromptRule<ToneId>[] = [
  [/\b(?:reverent[- ]?ceremonial|ceremonial[- ]?tone|ritual[- ]?reverent)\b/i, 'reverent-ceremonial'],
  [/\b(?:playful[- ]?tactile|tactile[- ]?playful|toybox[- ]?tactile)\b/i, 'playful-tactile'],
  [/\b(?:clinical[- ]?urgent|urgent[- ]?clinical|triage[- ]?urgency)\b/i, 'clinical-urgent'],
  [/\b(?:swagger[- ]?street[- ]?style|street[- ]?swagger|hip[- ]?hop[- ]?swagger)\b/i, 'swagger-street-style'],
];

export const LIGHTING_MOOD_RULES_EXT: readonly PromptRule<LightingMoodId>[] = [
  [/\b(?:jade[- ]?canopy[- ]?dapple|canopy[- ]?dapple|jungle[- ]?jade[- ]?light)\b/i, 'jade-canopy-dapple'],
  [/\b(?:aegean[- ]?sunset[- ]?amber|aegean[- ]?sunset|mediterranean[- ]?amber[- ]?sunset)\b/i, 'aegean-sunset-amber'],
  [/\b(?:nordic[- ]?fjord[- ]?twilight|fjord[- ]?twilight|nordic[- ]?twilight)\b/i, 'nordic-fjord-twilight'],
  [/\b(?:club[- ]?strobe[- ]?magenta|magenta[- ]?club[- ]?strobe|strobe[- ]?club[- ]?lighting)\b/i, 'club-strobe-magenta'],
  [/\b(?:bamboo[- ]?emerald[- ]?mist|emerald[- ]?bamboo[- ]?mist|emerald[- ]?mist[- ]?lighting)\b/i, 'bamboo-emerald-mist'],
  [/\b(?:lighthouse[- ]?beacon[- ]?fog|beacon[- ]?fog[- ]?lighting|coastal[- ]?beacon[- ]?fog)\b/i, 'lighthouse-beacon-fog'],
  [/\b(?:arcade[- ]?blacklight[- ]?uv|blacklight[- ]?uv[- ]?lighting|uv[- ]?blacklight[- ]?arcade)\b/i, 'arcade-blacklight-uv'],
  [/\b(?:celestial[- ]?starlight|starlight[- ]?lighting|astral[- ]?starlight)\b/i, 'celestial-starlight'],
];

export const META_PROGRESSION_RULES_EXT: readonly PromptRule<MetaProgressionId>[] = [
  [/\b(?:clinic[- ]?wing[- ]?expansion|hospital[- ]?wing[- ]?expansion|expand[- ]?clinic[- ]?wings?)\b/i, 'clinic-wing-expansion'],
  [/\b(?:forensic[- ]?case[- ]?archive|case[- ]?archive[- ]?meta|crime[- ]?lab[- ]?archive)\b/i, 'forensic-case-archive'],
  [/\b(?:record[- ]?crate[- ]?vinyls?|vinyl[- ]?record[- ]?crate|unlock[- ]?vinyls?)\b/i, 'record-crate-vinyls'],
  [/\b(?:temple[- ]?relic[- ]?pantheon|relic[- ]?pantheon|pantheon[- ]?shrine[- ]?unlocks?)\b/i, 'temple-relic-pantheon'],
  [/\b(?:dojo[- ]?belt[- ]?mastery|belt[- ]?mastery[- ]?meta|martial[- ]?belt[- ]?ranks?)\b/i, 'dojo-belt-mastery'],
  [/\b(?:lighthouse[- ]?logbook|keeper[- ]?logbook|coastal[- ]?logbook[- ]?meta)\b/i, 'lighthouse-logbook'],
  [/\b(?:arcade[- ]?cabinet[- ]?trophies?|cabinet[- ]?trophy[- ]?shelf|arcade[- ]?trophy[- ]?cabinet)\b/i, 'arcade-cabinet-trophies'],
  [/\b(?:constellation[- ]?star[- ]?chart|star[- ]?chart[- ]?unlocks?|chart[- ]?constellations?)\b/i, 'constellation-star-chart'],
];

export const PROGRESSION_CURVE_RULES: readonly PromptRule<ProgressionCurveId>[] = [
  [/\b(?:flat[- ]?skill[- ]?pure|pure[- ]?skill[- ]?curve|no[- ]?stat[- ]?inflation)\b/i, 'flat-skill-pure'],
  [/\b(?:linear[- ]?steady|steady[- ]?linear[- ]?curve|linear[- ]?growth[- ]?curve)\b/i, 'linear-steady'],
  [/\b(?:exponential[- ]?power[- ]?fantasy|power[- ]?fantasy[- ]?curve|snowball[- ]?exponential)\b/i, 'exponential-power-fantasy'],
  [/\b(?:horizontal[- ]?sidegrades?|sidegrade[- ]?progression|horizontal[- ]?unlocks?)\b/i, 'horizontal-sidegrades'],
  [/\b(?:rock[- ]?paper[- ]?scissors[- ]?counter|counter[- ]?triangle[- ]?curve|rps[- ]?counter[- ]?progression)\b/i, 'rock-paper-scissors-counter'],
  [/\b(?:diminishing[- ]?mastery|diminishing[- ]?returns[- ]?curve)\b/i, 'diminishing-mastery'],
  [/\b(?:risk[- ]?curse[- ]?tradeoff|curse[- ]?tradeoff[- ]?curve|glass[- ]?cannon[- ]?tradeoff)\b/i, 'risk-curse-tradeoff'],
  [/\b(?:seasonal[- ]?prestige[- ]?reset|prestige[- ]?curve[- ]?reset)\b/i, 'seasonal-prestige-reset'],
];

export const WORLD_SCALE_RULES: readonly PromptRule<WorldScaleId>[] = [
  [/\b(?:single[- ]?screen[- ]?board|one[- ]?screen[- ]?board|single[- ]?screen[- ]?scale)\b/i, 'single-screen-board'],
  [/\b(?:compact[- ]?arena[- ]?scale|compact[- ]?arena)\b/i, 'compact-arena'],
  [/\b(?:multi[- ]?room[- ]?dungeon|multi[- ]?room[- ]?scale)\b/i, 'multi-room-dungeon'],
  [/\b(?:scrolling[- ]?corridor|corridor[- ]?scale)\b/i, 'scrolling-corridor'],
  [/\b(?:open[- ]?zone[- ]?region|regional[- ]?open[- ]?zone)\b/i, 'open-zone-region'],
  [/\b(?:planetary[- ]?archipelago|archipelago[- ]?world[- ]?scale)\b/i, 'planetary-archipelago'],
  [/\b(?:cosmic[- ]?star[- ]?sector|star[- ]?sector[- ]?scale)\b/i, 'cosmic-star-sector'],
];

export const SOUND_MIX_RULES: readonly PromptRule<SoundMixId>[] = [
  [/\b(?:streamer[- ]?safe(?:[- ]?no[- ]?music)?|dmca[- ]?free[- ]?mix)\b/i, 'streamer-safe-no-music'],
  [/\b(?:punchy[- ]?sfx[- ]?forward|sfx[- ]?forward[- ]?mix)\b/i, 'punchy-sfx-forward'],
  [/\b(?:music[- ]?driven[- ]?groove|groove[- ]?forward[- ]?mix)\b/i, 'music-driven-groove'],
  [/\b(?:atmospheric[- ]?reverb[- ]?bed|reverb[- ]?bed[- ]?mix)\b/i, 'atmospheric-reverb-bed'],
  [/\b(?:asmr[- ]?tactile[- ]?quiet|asmr[- ]?tactile[- ]?mix|quiet[- ]?asmr[- ]?mix)\b/i, 'asmr-tactile-quiet'],
  [/\b(?:retro[- ]?mono[- ]?crunch|mono[- ]?crunch[- ]?mix)\b/i, 'retro-mono-crunch'],
  [/\b(?:balanced[- ]?studio[- ]?mix|balanced[- ]?studio)\b/i, 'balanced-studio'],
];

export const UI_DENSITY_RULES: readonly PromptRule<UiDensityId>[] = [
  [/\b(?:zero[- ]?chrome(?:[- ]?diegetic)?|zero[- ]?chrome[- ]?ui)\b/i, 'zero-chrome-diegetic'],
  [/\b(?:minimal[- ]?corner[- ]?chips|corner[- ]?chips[- ]?ui)\b/i, 'minimal-corner-chips'],
  [/\b(?:balanced[- ]?arcade[- ]?bar|arcade[- ]?bar[- ]?density)\b/i, 'balanced-arcade-bar'],
  [/\b(?:tactical[- ]?multi[- ]?panel|multi[- ]?panel[- ]?ui)\b/i, 'tactical-multi-panel'],
  [/\b(?:spreadsheet[- ]?strategy[- ]?rich|spreadsheet[- ]?ui|strategy[- ]?spreadsheet[- ]?hud)\b/i, 'spreadsheet-strategy-rich'],
  [/\b(?:mobile[- ]?thumb[- ]?large|large[- ]?thumb[- ]?ui|thumb[- ]?sized[- ]?ui)\b/i, 'mobile-thumb-large'],
  [/\b(?:accessibility[- ]?large[- ]?text|large[- ]?text[- ]?ui|wcag[- ]?large[- ]?text)\b/i, 'accessibility-large-text'],
];

export const ACCESSIBILITY_PRESET_RULES: readonly PromptRule<AccessibilityPresetId>[] = [
  [/\b(?:zero[- ]?flashing(?:[- ]?photosensitive)?|photosensitive[- ]?safe|epilepsy[- ]?safe[- ]?mode|no[- ]?screen[- ]?flash(?:ing)?)\b/i, 'zero-flashing-photosensitive'],
  [/\b(?:reduced[- ]?motion[- ]?safe|reduced[- ]?motion[- ]?preset|vestibular[- ]?safe[- ]?mode)\b/i, 'reduced-motion-safe'],
  [/\b(?:colorblind[- ]?assisted|colorblind[- ]?a11y[- ]?preset|cvd[- ]?assisted[- ]?mode)\b/i, 'colorblind-assisted'],
  [/\b(?:high[- ]?visibility[- ]?large|high[- ]?vis[- ]?a11y|large[- ]?visibility[- ]?preset)\b/i, 'high-visibility-large'],
  [/\b(?:one[- ]?hand[- ]?assist|single[- ]?hand[- ]?assist|one[- ]?handed[- ]?a11y)\b/i, 'one-hand-assist'],
  [/\b(?:slow[- ]?mo[- ]?assist|game[- ]?speed[- ]?assist|slow[- ]?motion[- ]?a11y)\b/i, 'slow-mo-assist'],
  [/\b(?:audio[- ]?captions[- ]?visual|visual[- ]?sfx[- ]?captions?|deaf[- ]?friendly[- ]?captions?)\b/i, 'audio-captions-visual'],
  [/\b(?:standard[- ]?a11y[- ]?preset|standard[- ]?accessibility)\b/i, 'standard'],
];

export const PROCEDURAL_AUDIO_FOLEY_RULES: readonly PromptRule<ProceduralAudioFoleyId>[] = [
  [/\b(?:arcade[- ]?crisp[- ]?foley|crisp[- ]?arcade[- ]?foley|arcade[- ]?crisp[- ]?sfx)\b/i, 'arcade-crisp'],
  [/\b(?:wood[- ]?paper[- ]?tabletop|wood[- ]?and[- ]?paper[- ]?foley|tabletop[- ]?wood[- ]?foley)\b/i, 'wood-paper-tabletop'],
  [/\b(?:metallic[- ]?industrial[- ]?foley|industrial[- ]?metal[- ]?foley|clanking[- ]?metal[- ]?foley)\b/i, 'metallic-industrial'],
  [/\b(?:organic[- ]?nature[- ]?water|nature[- ]?water[- ]?foley|organic[- ]?nature[- ]?foley)\b/i, 'organic-nature-water'],
  [/\b(?:retro[- ]?bitcrushed[- ]?foley|bitcrushed[- ]?sfx|bitcrushed[- ]?foley)\b/i, 'retro-bitcrushed'],
  [/\b(?:orchestral[- ]?resonant[- ]?foley|resonant[- ]?orchestral[- ]?foley|concert[- ]?hall[- ]?foley)\b/i, 'orchestral-resonant'],
  [/\b(?:sci[- ]?fi[- ]?laser[- ]?synth|laser[- ]?synth[- ]?foley|plasma[- ]?laser[- ]?foley)\b/i, 'sci-fi-laser-synth'],
];

export const ANIMATION_STYLE_RULES: readonly PromptRule<AnimationStyleId>[] = [
  [/\b(?:smooth[- ]?60fps|60fps[- ]?smooth[- ]?anim(?:ation)?|fluid[- ]?60fps[- ]?anim(?:ation)?)\b/i, 'smooth-60fps'],
  [/\b(?:snappy[- ]?2[- ]?frame[- ]?pixel|2[- ]?frame[- ]?pixel[- ]?anim(?:ation)?|snappy[- ]?pixel[- ]?anim(?:ation)?)\b/i, 'snappy-2frame-pixel'],
  [/\b(?:stepped[- ]?stop[- ]?motion(?:[- ]?12fps)?|12fps[- ]?stop[- ]?motion|stepped[- ]?12fps[- ]?anim(?:ation)?)\b/i, 'stepped-stopmotion-12fps'],
  [/\b(?:squash[- ]?(?:and[- ]?)?stretch[- ]?cartoon|cartoon[- ]?squash[- ]?stretch|squash[- ]?stretch[- ]?anim(?:ation)?)\b/i, 'squash-stretch-cartoon'],
  [/\b(?:procedural[- ]?ik[- ]?spring|ik[- ]?spring[- ]?anim(?:ation)?|spring[- ]?ik[- ]?rig)\b/i, 'procedural-ik-spring'],
  [/\b(?:card[- ]?flip[- ]?slide[- ]?tween|flip[- ]?slide[- ]?tween|card[- ]?tween[- ]?anim(?:ation)?)\b/i, 'card-flip-slide-tween'],
  [/\b(?:physics[- ]?ragdoll[- ]?pendulum|ragdoll[- ]?pendulum[- ]?anim(?:ation)?|pendulum[- ]?ragdoll)\b/i, 'physics-ragdoll-pendulum'],
  [/\b(?:minimal[- ]?fade[- ]?cut|fade[- ]?cut[- ]?anim(?:ation)?|minimal[- ]?cut[- ]?transitions?)\b/i, 'minimal-fade-cut'],
];

export const SCORING_STRUCTURE_RULES: readonly PromptRule<ScoringStructureId>[] = [
  [/\b(?:raw[- ]?points[- ]?high[- ]?score|high[- ]?score[- ]?points[- ]?scoring|raw[- ]?points[- ]?scoring)\b/i, 'raw-points-highscore'],
  [/\b(?:par[- ]?stars[- ]?3[- ]?tier|3[- ]?tier[- ]?par[- ]?stars|par[- ]?stars[- ]?scoring)\b/i, 'par-stars-3tier'],
  [/\b(?:speedrun[- ]?(?:timer[- ]?)?medal(?:[- ]?(?:scoring|grade))?|timer[- ]?medal[- ]?scoring)\b/i, 'speedrun-timer-medal'],
  [/\b(?:survival[- ]?time[- ]?waves?|wave[- ]?survival[- ]?scoring|survival[- ]?waves[- ]?scoring)\b/i, 'survival-time-waves'],
  [/\b(?:completion[- ]?percentage|100%[- ]?completion[- ]?scoring|completion[- ]?pct[- ]?scoring)\b/i, 'completion-percentage'],
  [/\b(?:story[- ]?endings[- ]?collected|endings[- ]?collected[- ]?scoring|collected[- ]?endings[- ]?tracker)\b/i, 'story-endings-collected'],
  [/\b(?:elo[- ]?rank[- ]?ladder|ranked[- ]?elo[- ]?scoring|elo[- ]?ranking[- ]?scoring)\b/i, 'elo-rank-ladder'],
  [/\b(?:cozy[- ]?unscored[- ]?sandbox|unscored[- ]?sandbox|no[- ]?score[- ]?cozy[- ]?sandbox)\b/i, 'cozy-unscored-sandbox'],
];
