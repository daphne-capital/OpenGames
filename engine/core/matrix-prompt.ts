/**
 * Deterministic Natural-Language Prompt → 24-Axis Matrix Suggester (`suggestMatrixFromPrompt`).
 * Matches plain-English game concepts (e.g. "dark gothic turn-based hex card roguelike")
 * into structured `GameMatrixInput` fields without external APIs or randomness.
 */

import type { ArtStyleId } from './art-recipes.ts';
import type { CameraStyleId, GenreId, PlayStyleId, ViewportOrientation } from './genre-catalog.ts';
import type {
  AiBehaviorId, AudioStyleId, ColorPaletteMoodId, CombatStyleId, ControlSchemeId,
  DifficultyCurveId, FailStateStyleId, HudStyleId, LoopStyleId, PacingId,
  PhysicsModelId, PlayerModeId, SessionLengthId, SettingId, ToneId, VfxDensityId, WorldGenId,
} from './matrix-axes.ts';
import type { GameMatrixInput } from './matrix.ts';
import type { GameRenderMode, LightingMoodId, MetaProgressionId } from './types.ts';

type Rule<T extends string> = readonly [RegExp, T];

function matchFirst<T extends string>(text: string, rules: readonly Rule<T>[]): T | undefined {
  for (const [re, id] of rules) {
    if (re.test(text)) return id;
  }
  return undefined;
}

const ART_RULES: readonly Rule<ArtStyleId>[] = [
  [/\b(?:1[- ]?bit|monochrome[- ]?1bit|obra dinn|playdate|macintosh dither)\b/i, 'monochrome-1bit'],
  [/\b(?:game ?boy|gb[- ]?4[- ]?shade|4[- ]?shade|dmg green)\b/i, 'retro-gb-4shade'],
  [/\b(?:pico[- ]?8|micro[- ]?pixel|pico[- ]?micro[- ]?pixel|8x8 pixel)\b/i, 'pico-micro-pixel'],
  [/\b(?:ega[- ]?16|retro[- ]?ega|dos[- ]?ega|16[- ]?color ega)\b/i, 'retro-ega-16'],
  [/\b(?:amber[- ]?phosphor|amber[- ]?crt|p3[- ]?amber)\b/i, 'amber-phosphor-crt'],
  [/\b(?:ps1|psx|low[- ]?poly ps1|32[- ]?bit retro|affine texture)\b/i, 'lowpoly-ps1'],
  [/\b(?:isometric[- ]?pixel|iso[- ]?pixel|pixel[- ]?isometric|tactics[- ]?pixel)\b/i, 'isometric-pixel'],
  [/\b(?:hologram[- ]?wire|holo[- ]?wire|holographic[- ]?wireframe)\b/i, 'hologram-wire'],
  [/\b(?:8[- ]?bit|nes)\b/i, 'pixel-8bit'],
  [/\b(?:16[- ]?bit|snes|pixel(?!\s+burst)(?:[- ]?art)?)\b/i, 'pixel-16bit'],
  [/\b(?:neon[- ]?noir(?:[- ]?rain)?|rainy[- ]?neon[- ]?noir|blade[- ]?runner noir)\b/i, 'neon-noir-rain'],
  [/\b(?:linocut|woodcut|relief[- ]?print|carved[- ]?linoleum)\b/i, 'linocut-woodcut'],
  [/\b(?:pastel[- ]?chalk|soft[- ]?pastel[- ]?chalk|chalk[- ]?pastel)\b/i, 'pastel-chalk-soft'],
  [/\b(?:porcelain|delft(?:ware)?|blue[- ]?and[- ]?white china|ming[- ]?vase)\b/i, 'porcelain-delft'],
  [/\b(?:terracotta(?:[- ]?wall)?[- ]?fresco|fresco[- ]?plaster|roman[- ]?fresco|pompeii fresco|wall[- ]?fresco)\b/i, 'terracotta-fresco'],
  [/\b(?:alchemy[- ]?manuscript|alchemical[- ]?manuscript|voynich|grimoire[- ]?manuscript)\b/i, 'alchemy-manuscript'],
  [/\b(?:cassette[- ]?futurism|cassette[- ]?punk|nasapunk)\b/i, 'cassette-futurism'],
  [/\b(?:solarpunk[- ]?ceramic|ceramic[- ]?solarpunk|glazed[- ]?solarpunk)\b/i, 'solarpunk-ceramic'],
  [/\b(?:zine[- ]?collage|punk[- ]?zine|cut[- ]?out collage|ransom[- ]?note collage)\b/i, 'zine-collage'],
  [/\b(?:nordic(?:[- ]?\w+)?[- ]?tapestry|woven[- ]?tapestry|scandinavian(?:[- ]?\w+)?[- ]?tapestry|viking[- ]?tapestry)\b/i, 'nordic-tapestry'],
  [/\b(?:obsidian[- ]?gold|gold[- ]?lacquer|kintsugi|urushi[- ]?lacquer)\b/i, 'obsidian-gold-lacquer'],
  [/\b(?:y2k|liquid[- ]?chrome|chrome[- ]?y2k|metallic[- ]?y2k|frutiger[- ]?chrome)\b/i, 'y2k-liquid-chrome'],
  [/\b(?:risograph|riso[- ]?print|duotone[- ]?print|soy[- ]?ink print)\b/i, 'risograph-duotone'],
  [/\b(?:cel[- ]?(?:shaded\s+)?oceanic|wind[- ]?waker|oceanic[- ]?cel|sunlit[- ]?sea cel)\b/i, 'cel-oceanic'],
  [/\b(?:tarot|occult[- ]?card|arcana|gold[- ]?foil tarot|esoteric[- ]?engraving)\b/i, 'tarot-occult'],
  [/\b(?:paper[- ]?theater|shadow[- ]?box|pop[- ]?up stage|proscenium paper)\b/i, 'paper-theater'],
  [/\b(?:brutalist(?!\s+(?:monolith|hud|bar))|raw[- ]?concrete|monolithic concrete|beton[- ]?brut)\b/i, 'brutalist-concrete'],
  [/\b(?:vector[- ]?wireframe|wireframe[- ]?vector|vectrex|oscilloscope|green[- ]?vector)\b/i, 'vector-wireframe'],
  [/\b(?:gouache|opaque[- ]?gouache|matte[- ]?gouache|ghibli[- ]?gouache)\b/i, 'gouache-storybook'],
  [/\b(?:kawaii|sticker[- ]?book|vinyl[- ]?sticker|die[- ]?cut sticker|chibi sticker)\b/i, 'kawaii-sticker'],
  [/\b(?:frosted[- ]?glass(?!\s+(?:hud|ui|card))|glassmorphism|translucent glass|acrylic glass)\b/i, 'frosted-glass'],
  [/\b(?:rubberhose|1930s|cuphead|fleischer|vintage cartoon|inkblot cartoon)\b/i, 'rubberhose-1930s'],
  [/\b(?:comic[- ]?book|comic[- ]?halftone|halftone|ben[- ]?day|pop[- ]?art|graphic novel)\b/i, 'comic-halftone'],
  [/\b(?:sumi[- ]?e|ink[- ]?wash|calligraphy|brush[- ]?wash|rice paper)\b/i, 'sumi-e-wash'],
  [/\b(?:ukiyo|woodblock|japanese print|washi)\b/i, 'ukiyo-woodblock'],
  [/\b(?:art[- ]?deco(?!\s+(?:hud|ui|marquee))|gatsby|gilded(?!\s+(?:hud|ui))|roaring 20s)\b/i, 'art-deco-gilded'],
  [/\b(?:blueprint|schematic|cyanotype|cad drawing|drafting)\b/i, 'blueprint-schematic'],
  [/\b(?:chalkboard|blackboard|chalk sketch|slate drawing)\b/i, 'chalkboard-sketch'],
  [/\b(?:bioluminescen(?:t|ce)|abyssal glow|deep[- ]?sea glow)\b/i, 'bioluminescent-abyss'],
  [/\b(?:botanical(?!\s+sage)|herbarium|pressed flower|field guide|flora plate)\b/i, 'botanical-herbarium'],
  [/\b(?:embroider(?:ed|y)|stitched|quilt(?:ed)?|yarn|crochet|felt craft|textile)\b/i, 'embroidered-textile'],
  [/\b(?:stained[- ]?glass|mosaic glass|cathedral glass)\b/i, 'stained-glass'],
  [/\b(?:byzantine|tesserae|ceramic mosaic|azulejo|mosaic)\b/i, 'mosaic-byzantine'],
  [/\b(?:steampunk brass|riveted brass|clockwork brass|copper gears|brasscraft)\b/i, 'steampunk-brass'],
  [/\b(?:vhs|analog horror|camcorder|found footage|tape static)\b/i, 'analog-vhs'],
  [/\b(?:origami|papercraft|cut[- ]?paper|folded paper)\b/i, 'papercraft-origami'],
  [/\b(?:(?:parchment|scroll)(?!\s+(?:hud|ui|banner|ribbon))|vellum|hand[- ]?painted|illuminated)\b/i, 'hand-painted-parchment'],
  [/\b(?:watercolor|storybook|picture[- ]?book)\b/i, 'watercolor-storybook'],
  [/\b(?:ink[- ]?cel|cel[- ]?shaded?|manga|anime|inked)\b/i, 'ink-cel-manga'],
  [/\b(?:gothic|cathedral(?!\s+organ)|vampire|grimdark)\b/i, 'dark-gothic'],
  [/\b(?:pastel(?!\s+macaron)|cozy(?!\s+(?:train|pastoral))|cute|wholesome)\b/i, 'cozy-pastel'],
  [/\b(?:tabletop(?!\s+tilted)|wood[- ]?grain|wooden board|felt table|mahogany|walnut|baize)\b/i, 'tabletop-wood'],
  [/\b(?:noir(?!\s+(?:jazz|lighting))|monochrome(?!\s+accent)|black[- ]?and[- ]?white|chiaroscuro)\b/i, 'noir-monochrome'],
  [/\b(?:synthwave(?!\s+arp)|vaporwave(?!\s+slowed)|outrun|retrowave)\b/i, 'synthwave-vapor'],
  [/\b(?:voxel|blocky|minecraft)\b/i, 'voxel-blocky'],
  [/\b(?:low[- ]?poly|clay|terracotta(?!\s+palette)|diorama clay)\b/i, 'lowpoly-clay'],
  [/\b(?:industrial|dieselpunk|brushed[- ]?steel|mech bay)\b/i, 'sci-fi-industrial'],
  [/\b(?:diorama(?!\s+zoom)|miniature|tilt[- ]?shift)\b/i, 'isometric-diorama'],
  [/\b(?:bauhaus|minimalist|swiss|monolith(?!\s+bar))\b/i, 'minimalist-bauhaus'],
  [/\b(?:crt|scanline|phosphor|retro(?!\s+(?:lcd|space|1970s|pixel)))\b/i, 'retro-crt'],
  [/\b(?:neon(?!\s+rain)|cyberpunk|cyber(?!\s+amber)|hologram)\b/i, 'neon-cyber'],
  [/\b(?:orbital(?!\s+(?:gravity|planet))|deep[- ]?space|starfield|hdr)\b/i, 'orbital-hdr'],
  [/\b(?:tactical(?!\s+(?:flanking|grid|deliberate|pause|bezel))|military|radar)\b/i, 'tactical-clean'],
  [/\b(?:sunny|cartoon|stylized|bright)\b/i, 'sunny-stylized'],
];

const GENRE_RULES: readonly Rule<GenreId>[] = [
  [/\b(?:deck[- ]?tactics|grid[- ]?deckbuilder|tactical[- ]?card[- ]?grid)\b/i, 'deck-tactics-grid'],
  [/\b(?:rhythm[- ]?runner|beat[- ]?runner|music[- ]?runner|muse[- ]?dash)\b/i, 'rhythm-runner'],
  [/\b(?:bridge[- ]?builder|truss[- ]?bridge|poly[- ]?bridge|physics[- ]?bridge)\b/i, 'physics-bridge-builder'],
  [/\b(?:submarine[- ]?sonar|sonar[- ]?sim|u[- ]?boat sim|submarine[- ]?sim|silent[- ]?hunter)\b/i, 'submarine-sonar-sim'],
  [/\b(?:crazy[- ]?taxi|taxi[- ]?delivery|courier[- ]?arcade|parcel[- ]?delivery|delivery[- ]?arcade)\b/i, 'taxi-delivery-arcade'],
  [/\b(?:music[- ]?sandbox|step[- ]?sequencer|beat[- ]?maker|synth[- ]?sandbox|daw[- ]?toy)\b/i, 'music-sandbox-sequencer'],
  [/\b(?:monster[- ]?ranch(?:er)?|monster[- ]?breed(?:er|ing)|creature[- ]?breed(?:er|ing)|pet[- ]?ranch)\b/i, 'monster-ranch-breeder'],
  [/\b(?:archeolog(?:y|ical)|archaeolog(?:y|ical)|excavation[- ]?sim|fossil[- ]?dig(?:ging)?|relic[- ]?dig)\b/i, 'archeology-excavation'],
  [/\b(?:sports[- ]?management|football[- ]?manager|general[- ]?manager sim|gm[- ]?sim|team[- ]?manager)\b/i, 'sports-management-gm'],
  [/\b(?:courtroom|ace[- ]?attorney|cross[- ]?examin(?:e|ation)|trial[- ]?debate|lawyer[- ]?mystery)\b/i, 'courtroom-debate-mystery'],
  [/\b(?:hacking[- ]?sim|netrunner|cyber[- ]?hacking|terminal[- ]?hacker|intrusion[- ]?sim)\b/i, 'hacking-netrunner-sim'],
  [/\b(?:train[- ]?tycoon|railroad[- ]?tycoon|railway[- ]?tycoon|locomotive[- ]?sim|rail[- ]?network sim)\b/i, 'train-railroad-tycoon'],
  [/\b(?:parkour|mirror'?s[- ]?edge|wall[- ]?run(?:ning)?|freerunning)\b/i, 'parkour-firstperson'],
  [/\b(?:alchemy[- ]?potion|potion[- ]?craft(?:ing)?|alchemy[- ]?brew(?:ing)?|cauldron[- ]?alchemy|apothecary[- ]?craft)\b/i, 'alchemy-potion-craft'],
  [/\b(?:tower[- ]?climb(?:er)?[- ]?roguelike|spire[- ]?climb(?:er)?|vertical[- ]?roguelike|ascend[- ]?the[- ]?tower)\b/i, 'tower-climb-roguelike'],
  [/\b(?:space[- ]?trad(?:ing|er)|freelancer[- ]?space|galactic[- ]?merchant|star[- ]?trader|elite[- ]?trading)\b/i, 'space-trading-freelancer'],
  [/\b(?:sokoban|box[- ]?push(?:ing)?|crate[- ]?push(?:ing)?|warehouse puzzle)\b/i, 'sokoban-push-puzzle'],
  [/\b(?:falling[- ]?block|tetris|tetromino|puyo|block[- ]?drop|stacker arcade)\b/i, 'falling-block-arcade'],
  [/\b(?:nonogram|picross|griddler|logic[- ]?grid|sudoku)\b/i, 'nonogram-logic'],
  [/\b(?:mahjong|mah[- ]?jong|tile[- ]?pair|shanghai tiles)\b/i, 'mahjong-tile-match'],
  [/\b(?:mini[- ]?golf|golf|putting|fairway|golfing)\b/i, 'golf-precision'],
  [/\b(?:typing[- ]?combat|typing[- ]?game|typing[- ]?shooter|type[- ]?to[- ]?fight|ztype)\b/i, 'typing-combat'],
  [/\b(?:shopkeeper|merchant[- ]?sim|item[- ]?shop|recettear|haggle shop|potion shop)\b/i, 'shopkeeper-merchant'],
  [/\b(?:colony[- ]?sim|colony[- ]?management|colony[- ]?builder|rimworld|dwarf fortress|colony)\b/i, 'colony-management'],
  [/\b(?:naval[- ]?combat|maritime[- ]?combat|ship[- ]?battle|broadside|armada|warship combat|pirate ship battle)\b/i, 'naval-maritime-combat'],
  [/\b(?:skate(?:board(?:ing)?)?|tony hawk|ollie|grind[- ]?trick|trick[- ]?park)\b/i, 'skate-trick-arcade'],
  [/\b(?:hidden[- ]?object|seek[- ]?and[- ]?find|i[- ]?spy|spot[- ]?the[- ]?object)\b/i, 'hidden-object-seek'],
  [/\b(?:heist|caper|bank[- ]?robbery|vault[- ]?break|stealth heist|infiltration heist)\b/i, 'heist-caper-tactics'],
  [/\b(?:factory|automation|conveyor|factorio|logistics belt)\b/i, 'factory-automation'],
  [/\b(?:farming|farm sim|stardew|harvest moon|life sim|crop growing)\b/i, 'farming-life-sim'],
  [/\b(?:cooking|overcooked|kitchen sim|diner dash|time management|restaurant sim)\b/i, 'cooking-time-mgmt'],
  [/\b(?:creature collector|monster tamer|pokemon|pet battler|monster catching)\b/i, 'creature-collector'],
  [/\b(?:escape[- ]?room|point[- ]?and[- ]?click|locked room|puzzle box)\b/i, 'escape-room-adventure'],
  [/\b(?:first[- ]?person dungeon|grid[- ]?crawler|blobber|wizardry|grimrock|fp dungeon)\b/i, 'dungeon-crawler-fp'],
  [/\b(?:rail[- ]?shooter|on[- ]?rails|star fox|light[- ]?gun|gallery shooter)\b/i, 'rail-shooter'],
  [/\b(?:soulslike|souls[- ]?like|action rpg|arpg|parry boss)\b/i, 'action-rpg-soulslike'],
  [/\b(?:mech(?:a)? combat|armored core|tank battle|vehicular combat|mech arena)\b/i, 'mech-vehicular-combat'],
  [/\b(?:party[- ]?game|minigame|warioware|microgame|mario party)\b/i, 'party-minigame'],
  [/\b(?:fishing|foraging|angling|catch fish|mushroom picking)\b/i, 'fishing-foraging-cozy'],
  [/\b(?:dice roguelike|balatro|casino|poker roguelike|blackjack|slot machine|yahtzee)\b/i, 'casino-dice-roguelike'],
  [/\b(?:jrpg|party rpg|turn[- ]?based rpg|final fantasy|dragon quest)\b/i, 'turn-based-jrpg'],
  [/\b(?:artillery|worms|scorched earth|ballistic trajectory|mortar duel)\b/i, 'artillery-trajectory'],
  [/\b(?:auto[- ]?battler|autobattler|auto[- ]?chess|tft|warship workshop)\b/i, 'auto-battler'],
  [/\b(?:survival[- ]?craft(?:ing)?|crafting survival|gather and craft|base survival)\b/i, 'survival-crafting'],
  [/\b(?:detective|mystery|whodunit|deduction|clue board|investigation)\b/i, 'mystery-detective'],
  [/\b(?:pinball|brick[- ]?breaker|arkanoid|breakout|pachinko)\b/i, 'arcade-pinball-breaker'],
  [/\b(?:deckbuilder|deck[- ]?building|card[- ]?battler|cards?|solitaire)\b/i, 'card-deckbuilder'],
  [/\b(?:bullet[- ]?hell|shmup|danmaku|shoot[- ]?em[- ]?up)\b/i, 'shmup-bullet-hell'],
  [/\b(?:tower[- ]?defense|td)\b/i, 'tower-defense'],
  [/\b(?:srpg|tactical[- ]?rpg|tactics|turn[- ]?based strategy)\b/i, 'tactical-srpg'],
  [/\b(?:4x|rts|real[- ]?time strategy|grand strategy)\b/i, 'rts-4x'],
  [/\b(?:board[- ]?game|chess|checkers|tabletop)\b/i, 'board-tabletop'],
  [/\b(?:metroidvania|platformer|jump[- ]?and[- ]?run)\b/i, 'platformer-metroidvania'],
  [/\b(?:endless[- ]?runner|auto[- ]?runner)\b/i, 'endless-runner'],
  [/\b(?:brawler|beat[- ]?em[- ]?up|hack[- ]?and[- ]?slash)\b/i, 'brawler-beatemup'],
  [/\b(?:fighting|fighter|1v1 duel|martial arts)\b/i, 'fighting-duel'],
  [/\b(?:rhythm(?!\s+locked)|music[- ]?game|beat[- ]?sync|ddr|guitar)\b/i, 'rhythm-music'],
  [/\b(?:racing|racer|drift|driving|kart)\b/i, 'racing-driving'],
  [/\b(?:flight|dogfight|starfighter|space[- ]?sim|spaceship)\b/i, 'flight-space-sim'],
  [/\b(?:fps|first[- ]?person shooter|tps|3d shooter)\b/i, 'fps-tps-shooter'],
  [/\b(?:stealth|horror|sneak|survival horror)\b/i, 'horror-stealth'],
  [/\b(?:visual[- ]?novel|interactive fiction|story[- ]?driven|dialogue)\b/i, 'visual-novel-narrative'],
  [/\b(?:roguelike|roguelite|dungeon[- ]?crawler|top[- ]?down rpg|rpg)\b/i, 'topdown-rpg-roguelike'],
  [/\b(?:city[- ]?builder|base[- ]?builder|town[- ]?builder)\b/i, 'city-base-builder'],
  [/\b(?:tycoon|idle|clicker|incremental|cafe|bakery|shop sim)\b/i, 'tycoon-idle'],
  [/\b(?:contraption|slingshot|physics puzzle)\b/i, 'physics-contraption'],
  [/\b(?:sandbox|creative|voxel builder|toybox)\b/i, 'sandbox-creative'],
  [/\b(?:word|trivia|crossword|anagram|quiz)\b/i, 'word-trivia'],
  [/\b(?:match[- ]?3|puzzle|cluster)\b/i, 'puzzle-match-logic'],
  [/\b(?:sports|soccer|tennis|hockey|basketball)\b/i, 'sports-arcade'],
  [/\b(?:survivor|swarm|horde|arena|twin[- ]?stick)\b/i, 'action-survivor'],
];

const PLAY_RULES: readonly Rule<PlayStyleId>[] = [
  [/\b(?:rhythm[- ]?lane|lane[- ]?tap|4[- ]?key rhythm|note[- ]?highway)\b/i, 'rhythm-lane-tap'],
  [/\b(?:sonar[- ]?panel|instrument[- ]?panel|sub[- ]?controls?|dial[- ]?gauges?)\b/i, 'sonar-instrument-panel'],
  [/\b(?:deck[- ]?grid[- ]?placement|card[- ]?grid[- ]?placement|play[- ]?cards[- ]?on[- ]?grid)\b/i, 'deck-grid-placement'],
  [/\b(?:grapple[- ]?momentum|swing[- ]?momentum|hookshot[- ]?momentum)\b/i, 'grapple-momentum'],
  [/\b(?:alchemy[- ]?mixing|potion[- ]?mixing[- ]?drag|cauldron[- ]?drag)\b/i, 'alchemy-mixing-drag'],
  [/\b(?:cross[- ]?examine|present[- ]?evidence|dialogue[- ]?cross[- ]?examine)\b/i, 'dialogue-cross-examine'],
  [/\b(?:draw[- ]?path|sketch[- ]?path|line[- ]?drawing|freehand path)\b/i, 'draw-sketch-path'],
  [/\b(?:swipe[- ]?gesture|flick[- ]?gesture|touch[- ]?swipe|swipe[- ]?controls?|flick controls?)\b/i, 'swipe-flick-gesture'],
  [/\b(?:command[- ]?queue|program(?:ming)?[- ]?queue|action[- ]?queue|code[- ]?bot)\b/i, 'command-queue-program'],
  [/\b(?:line[- ]?of[- ]?sight|vision[- ]?cone|stealth[- ]?cone|guard[- ]?patrol)\b/i, 'stealth-line-of-sight'],
  [/\b(?:slingshot|pull[- ]?and[- ]?release|angry birds|elastic launch)\b/i, 'physics-slingshot'],
  [/\b(?:grid[- ]?step|step[- ]?turn|blobber|grid[- ]?crawler|tile[- ]?step|first[- ]?person dungeon)\b/i, 'grid-step-turn'],
  [/\b(?:one[- ]?button|single[- ]?button|tap[- ]?timing)\b/i, 'one-button-timing'],
  [/\b(?:reticle[- ]?rail|on[- ]?rails|light[- ]?gun)\b/i, 'reticle-rail'],
  [/\b(?:fighting[- ]?command|quarter[- ]?circle|combo inputs|motion inputs)\b/i, 'fighting-command'],
  [/\b(?:typing(?!\s+(?:controls?|keyboard))|text[- ]?parser|type words)\b/i, 'typing-text'],
  [/\b(?:turn[- ]?based|turns)\b/i, 'turn-based'],
  [/\b(?:drag[- ]?and[- ]?drop|drag)\b/i, 'drag-and-drop'],
  [/\b(?:real[- ]?time with pause|rtwp|tactical pause)\b/i, 'realtime-with-pause'],
  [/\b(?:twin[- ]?stick|dual[- ]?stick)\b/i, 'twin-stick-aim'],
  [/\b(?:first[- ]?person|mouse[- ]?look|pointer[- ]?lock)\b/i, 'first-person-look'],
  [/\b(?:idle|incremental|clicker)\b/i, 'idle-incremental'],
  [/\b(?:rhythm[- ]?timing|beat[- ]?timing)\b/i, 'rhythm-timing'],
  [/\b(?:choice|branching story|visual novel)\b/i, 'narrative-choice'],
];

const CAMERA_RULES: readonly Rule<CameraStyleId>[] = [
  [/\b(?:cockpit[- ]?dashboard|instrument[- ]?dashboard|bridge[- ]?console view)\b/i, 'cockpit-dashboard'],
  [/\b(?:cutaway|cross[- ]?section|ant[- ]?farm view|dollhouse[- ]?cutaway)\b/i, 'cutaway-cross-section'],
  [/\b(?:diorama[- ]?zoom|zoom[- ]?pan[- ]?diorama|tabletop[- ]?zoom)\b/i, 'diorama-zoom-pan'],
  [/\b(?:split[- ]?panel[- ]?comic|comic[- ]?panels? camera|manga[- ]?panel view)\b/i, 'split-panel-comic'],
  [/\b(?:orbital[- ]?planet|planet[- ]?surface[- ]?orbit|globe[- ]?camera)\b/i, 'orbital-planet-surface'],
  [/\b(?:fixed[- ]?cinematic|resident evil camera|security[- ]?cam angles?)\b/i, 'fixed-cinematic-angles'],
  [/\b(?:top[- ]?down[- ]?rotating|rotating[- ]?top[- ]?down|rotating overhead)\b/i, 'top-down-rotating'],
  [/\b(?:side[- ]?parallax[- ]?zoom|dynamic side[- ]?zoom|parallax[- ]?zoom)\b/i, 'side-parallax-zoom'],
  [/\b(?:tabletop[- ]?tilted|tilted[- ]?3d|diorama[- ]?tilt|angled tabletop)\b/i, 'tabletop-tilted-3d'],
  [/\b(?:first[- ]?person[- ]?grid|grid[- ]?crawler|blobber|first[- ]?person dungeon|wizardry|grimrock)\b/i, 'first-person-grid'],
  [/\b(?:third[- ]?person[- ]?orbit|orbit camera|souls camera)\b/i, 'third-person-orbit'],
  [/\b(?:rail[- ]?spline|on[- ]?rails|spline cam)\b/i, 'rail-spline'],
  [/\b(?:horizontal[- ]?scroll|horizontal shmup|side[- ]?scroller)\b/i, 'horizontal-scroll'],
  [/\b(?:split[- ]?screen[- ]?dual|dual[- ]?viewport|split[- ]?screen cam)\b/i, 'split-screen-dual'],
  [/\b(?:isometric|iso)\b/i, 'isometric'],
  [/\b(?:first[- ]?person|fps)\b/i, 'first-person'],
  [/\b(?:third[- ]?person|chase cam)\b/i, 'third-person-chase'],
  [/\b(?:side[- ]?view|side[- ]?scrolling|2d side)\b/i, 'side-view'],
  [/\b(?:top[- ]?down|overhead)\b/i, 'top-down'],
  [/\b(?:vertical[- ]?scroll|vertical shmup)\b/i, 'vertical-scroll'],
  [/\b(?:orbital(?!\s+(?:gravity|planet))|3d orbit)\b/i, 'orbital-3d'],
  [/\b(?:2\.5d|oblique)\b/i, '2.5d-oblique'],
  [/\b(?:fixed[- ]?board|tabletop board)\b/i, 'fixed-board'],
];

const SETTING_RULES: readonly Rule<SettingId>[] = [
  [/\b(?:victorian[- ]?london|gaslamp[- ]?london|london[- ]?fog|whitechapel|sherlock[- ]?london)\b/i, 'victorian-london-fog'],
  [/\b(?:aztec|mesoamerican|mayan|tenochtitlan|inca[- ]?temple)\b/i, 'aztec-mesoamerican'],
  [/\b(?:arabian|desert[- ]?bazaar|silk[- ]?road bazaar|persian[- ]?bazaar|baghdad[- ]?souk)\b/i, 'arabian-desert-bazaar'],
  [/\b(?:1970s[- ]?space|70s[- ]?space[- ]?age|retro[- ]?space[- ]?age|apollo[- ]?era space)\b/i, 'retro-1970s-space-age'],
  [/\b(?:crystal(?:line)?[- ]?cavern|deep[- ]?cave|geode[- ]?cavern|subterranean[- ]?crystal)\b/i, 'deep-cave-crystalline'],
  [/\b(?:volcanic[- ]?forge|forge[- ]?citadel|obsidian[- ]?citadel|magma[- ]?foundry)\b/i, 'volcanic-forge-citadel'],
  [/\b(?:haunted[- ]?mansion|gothic[- ]?manor|cursed[- ]?estate|spooky[- ]?mansion)\b/i, 'haunted-mansion-estate'],
  [/\b(?:cozy[- ]?train|train[- ]?express|orient[- ]?express|alpine[- ]?express|sleeper[- ]?train)\b/i, 'cozy-train-express'],
  [/\b(?:feudal[- ]?japan|edo[- ]?japan|edo[- ]?period|tokugawa|sengoku)\b/i, 'feudal-edo-japan'],
  [/\b(?:ancient[- ]?egypt|egyptian|pharaoh|pyramid|nile|sphinx)\b/i, 'ancient-egypt-desert'],
  [/\b(?:olympus|mount olympus|greek[- ]?myth|olympian|zeus|athena)\b/i, 'mythic-olympus'],
  [/\b(?:1990s|90s[- ]?suburb|suburban nostalgia|cul[- ]?de[- ]?sac|mall 90s)\b/i, 'suburban-1990s-nostalgia'],
  [/\b(?:alpine|mountain[- ]?peak|summit climb|high[- ]?altitude|alps)\b/i, 'alpine-mountain-peak'],
  [/\b(?:floating[- ]?islands?|sky[- ]?islands?|cloud[- ]?archipelago|sky[- ]?ships?)\b/i, 'floating-sky-islands'],
  [/\b(?:biopunk|flesh[- ]?tech|organic[- ]?biomech|living[- ]?hive)\b/i, 'biopunk-organic'],
  [/\b(?:backyard[- ]?insects?|bug[- ]?world|miniature[- ]?garden|ant[- ]?colony|insect[- ]?scale)\b/i, 'miniature-backyard-insects'],
  [/\b(?:pirate|maritime|galleon|buccaneer|high seas|corsair)\b/i, 'pirate-maritime'],
  [/\b(?:1940s|hard[- ]?boiled(?!\s+cynical)|noir detective|speakeasy|private eye)\b/i, 'noir-detective-1940s'],
  [/\b(?:solarpunk(?!\s+ceramic)|greenhouse city|eco[- ]?utopia|botanical city)\b/i, 'solarpunk-botanical'],
  [/\b(?:prehistoric|dinosaur|caveman|stone age|primal|jurassic)\b/i, 'prehistoric-primal'],
  [/\b(?:arctic|polar(?!\s+glow)|antarctic|tundra|glacier|ice expedition)\b/i, 'arctic-expedition'],
  [/\b(?:dreamcore|liminal|backrooms|surreal dream|fever dream)\b/i, 'dreamcore-surreal'],
  [/\b(?:eldritch|lovecraft|cthulhu|occult(?!\s+esoteric)|haunted)\b/i, 'horror-eldritch'],
  [/\b(?:steampunk|clockwork|brass|airship|victorian)\b/i, 'steampunk-clockwork'],
  [/\b(?:underwater(?!\s+caustics)|ocean|abyss|submarine|coral|deep sea)\b/i, 'underwater-abyss'],
  [/\b(?:microscopic|cellular(?!\s+automata)|bacteria|virus|bio)\b/i, 'microscopic-bio'],
  [/\b(?:samurai|ninja|eastern|shogun|wuxia|yokai|bamboo)\b/i, 'mythic-eastern'],
  [/\b(?:western|cowboy|frontier|outlaw|saloon)\b/i, 'western-frontier'],
  [/\b(?:post[- ]?apocalyptic|wasteland|zombie|mad max|scrap)\b/i, 'post-apocalyptic'],
  [/\b(?:ancient|roman|greek|antiquity)\b/i, 'historical-ancient'],
  [/\b(?:dark medieval|medieval|castle|knight|dungeon)\b/i, 'dark-medieval'],
  [/\b(?:fantasy(?!\s+console)|wizard|dragon|magic|elf|potion)\b/i, 'high-fantasy'],
  [/\b(?:cyberpunk|megacity|hacker|neon city)\b/i, 'cyberpunk-metro'],
  [/\b(?:space(?!\s+drone)|galaxy|starship|orbital(?!\s+gravity)|planet|alien|sci[- ]?fi)\b/i, 'sci-fi-space'],
  [/\b(?:farm|garden|bakery|cafe|cottage|village|pastoral(?!\s+warm))\b/i, 'cozy-pastoral'],
  [/\b(?:city|urban|metro|street|modern)\b/i, 'modern-urban'],
  [/\b(?:abstract|geometric|minimal)\b/i, 'abstract-geometric'],
];

const LOOP_RULES: readonly Rule<LoopStyleId>[] = [
  [/\b(?:courtroom[- ]?trial|trial[- ]?arc|verdict[- ]?loop)\b/i, 'courtroom-trial-arc'],
  [/\b(?:delivery[- ]?shift|fare[- ]?rush|shift[- ]?rush|courier[- ]?shift)\b/i, 'delivery-shift-rush'],
  [/\b(?:breeding[- ]?cycle|generation[- ]?cycle|lineage[- ]?breeding)\b/i, 'breeding-generation-cycle'],
  [/\b(?:trade[- ]?route|arbitrage[- ]?loop|buy[- ]?low[- ]?sell[- ]?high)\b/i, 'trade-route-arbitrage'],
  [/\b(?:sonar[- ]?hunt|hunt[- ]?and[- ]?evade|submarine[- ]?stalking)\b/i, 'sonar-hunt-evade'],
  [/\b(?:heist[- ]?plan|plan[- ]?and[- ]?execute|casing[- ]?the[- ]?joint)\b/i, 'heist-plan-execute'],
  [/\b(?:case[- ]?deduction|solve[- ]?cases?|mystery[- ]?board)\b/i, 'mystery-case-deduction'],
  [/\b(?:draft[- ]?then[- ]?autobattle|shop[- ]?and[- ]?battle|autobattle draft)\b/i, 'draft-then-autobattle'],
  [/\b(?:expedition[- ]?map|overland expedition|voyage[- ]?map)\b/i, 'procedural-expedition-map'],
  [/\b(?:contract[- ]?board|gig[- ]?board|bounty[- ]?contracts?|mercenary gigs?)\b/i, 'contract-gig-board'],
  [/\b(?:boss[- ]?rush|boss gauntlet)\b/i, 'boss-rush'],
  [/\b(?:extraction|extract loot|tarkov|deep dive extract)\b/i, 'extraction-expedition'],
  [/\b(?:calendar(?!\s+streak)|seasons?(?!\s+ladder)|seasonal cycle|day[- ]?by[- ]?day)\b/i, 'calendar-life-cycle'],
  [/\b(?:tournament|bracket|cup finals|championship)\b/i, 'tournament-bracket'],
  [/\b(?:time[- ]?attack|speedrun|time[- ]?trial|ghost race)\b/i, 'time-attack-trial'],
  [/\b(?:roguelike|roguelite|run[- ]?based)\b/i, 'roguelike-run'],
  [/\b(?:wave[- ]?survival|horde|waves)\b/i, 'wave-survival'],
  [/\b(?:endless(?!\s+chill)|infinite|high[- ]?score)\b/i, 'endless-score-chase'],
  [/\b(?:daily(?!\s+(?:streak|one[- ]?shot))|seeded challenge)\b/i, 'daily-challenge'],
  [/\b(?:prestige|idle|incremental)\b/i, 'idle-prestige'],
  [/\b(?:sandbox|freebuild)\b/i, 'open-sandbox'],
  [/\b(?:chapters?|visual novel|story)\b/i, 'narrative-chapters'],
  [/\b(?:versus|duel|1v1|vs[- ]?match|match[- ]?duel)\b/i, 'match-versus'],
  [/\b(?:puzzle[- ]?pack|puzzle[- ]?levels?|brain[- ]?teasers?)\b/i, 'puzzle-pack'],
  [/\b(?:campaign(?!\s+episodic)|stages?)\b/i, 'stage-campaign'],
];

const AUDIO_RULES: readonly Rule<AudioStyleId>[] = [
  [/\b(?:chamber[- ]?strings|string[- ]?quartet|cello[- ]?violin|bowed[- ]?strings)\b/i, 'chamber-strings'],
  [/\b(?:desert[- ]?oud|oud[- ]?percussion|middle[- ]?eastern[- ]?oud|darbuka)\b/i, 'desert-oud-percussion'],
  [/\b(?:surf[- ]?rock|reverb[- ]?twang|twang[- ]?guitar)\b/i, 'surf-rock-twang'],
  [/\b(?:glitch[- ]?idm|breakcore|idm[- ]?breaks|bitcrush[- ]?breaks)\b/i, 'glitch-idm-breaks'],
  [/\b(?:vaporwave[- ]?slowed|slowed[- ]?vaporwave|mallsoft)\b/i, 'vaporwave-slowed'],
  [/\b(?:sonar[- ]?ping|submerged[- ]?sonar|underwater[- ]?ping audio)\b/i, 'sonar-submerged-ping'],
  [/\b(?:synthwave[- ]?arp|arpeggiator|arp[- ]?synth)\b/i, 'synthwave-arp'],
  [/\b(?:cathedral[- ]?organ|pipe[- ]?organ|organ[- ]?music|gothic organ)\b/i, 'cathedral-organ'],
  [/\b(?:bossa[- ]?nova|bossa[- ]?lounge|lounge[- ]?jazz|elevator lounge)\b/i, 'bossa-lounge'],
  [/\b(?:celtic|tavern[- ]?music|irish[- ]?fiddle|tavern[- ]?lute)\b/i, 'celtic-tavern'],
  [/\b(?:space[- ]?drone|ambient[- ]?space|cosmic[- ]?pad|nebula[- ]?drone)\b/i, 'ambient-space-drone'],
  [/\b(?:funk[- ]?groove|slap[- ]?bass|funk[- ]?bass|disco[- ]?funk)\b/i, 'funk-groove-bass'],
  [/\b(?:16[- ]?bit fm|fm synth|genesis sound|megadrive audio)\b/i, 'chiptune-16bit-fm'],
  [/\b(?:jazz|swing|noir jazz|saxophone)\b/i, 'jazz-noir'],
  [/\b(?:baroque|harpsichord|classical chamber)\b/i, 'baroque-harpsichord'],
  [/\b(?:folk|sea shanty|acoustic guitar|banjo)\b/i, 'folk-acoustic'],
  [/\b(?:pentatonic|koto|shakuhachi|guzheng|eastern music)\b/i, 'eastern-pentatonic'],
  [/\b(?:tribal|war drums|taiko|percussive drums)\b/i, 'tribal-percussive'],
  [/\b(?:chiptune|8[- ]?bit music|nes sound)\b/i, 'chiptune-8bit'],
  [/\b(?:lo[- ]?fi|chill(?!\s+endless)|cozy music)\b/i, 'lofi-cozy'],
  [/\b(?:orchestral|symphonic|epic score)\b/i, 'orchestral-epic'],
  [/\b(?:dark ambient|eerie|horror sound)\b/i, 'dark-ambient'],
  [/\b(?:synthwave|retrowave)\b/i, 'synthwave-retro'],
  [/\b(?:acoustic|tabletop audio)\b/i, 'acoustic-tabletop'],
  [/\b(?:industrial|heavy metal|mechanical audio)\b/i, 'industrial-percussive'],
  [/\b(?:silent|no music|foley only)\b/i, 'silent-tactile'],
];

const PHYSICS_RULES: readonly Rule<PhysicsModelId>[] = [
  [/\b(?:truss[- ]?stress|structural[- ]?truss|load[- ]?stress|bridge[- ]?stress)\b/i, 'structural-truss-stress'],
  [/\b(?:submarine[- ]?buoyancy|ballast[- ]?physics|sonar[- ]?ray[- ]?physics)\b/i, 'submarine-buoyancy-sonar'],
  [/\b(?:rail[- ]?track[- ]?spline|train[- ]?spline|track[- ]?switch physics)\b/i, 'rail-track-spline'],
  [/\b(?:wall[- ]?run[- ]?physics|parkour[- ]?momentum|momentum[- ]?wallrun)\b/i, 'momentum-parkour-wallrun'],
  [/\b(?:liquid[- ]?alchemy|potion[- ]?pour|reagent[- ]?pour physics)\b/i, 'liquid-alchemy-pour'],
  [/\b(?:putting[- ]?friction|golf[- ]?physics|green[- ]?slope)\b/i, 'golf-putting-friction'],
  [/\b(?:grapple|grappling[- ]?hook|pendulum[- ]?swing|rope[- ]?swing)\b/i, 'grapple-pendulum'],
  [/\b(?:orbital[- ]?gravity|gravity[- ]?wells?|n[- ]?body|planetary gravity)\b/i, 'orbital-gravity-wells'],
  [/\b(?:ship[- ]?sailing|sailing[- ]?wind|naval[- ]?buoyancy|tall[- ]?ship)\b/i, 'buoyant-ship-sailing'],
  [/\b(?:cloth[- ]?verlet|rope[- ]?verlet|verlet[- ]?physics|soft[- ]?rope)\b/i, 'cloth-rope-verlet'],
  [/\b(?:frame[- ]?data|fighting hitboxes|cancel frames)\b/i, 'fighting-frame-data'],
  [/\b(?:pinball|flippers?|bumper physics)\b/i, 'pinball-elastic'],
  [/\b(?:ballistic|trajectory|wind arc|parabolic)\b/i, 'ballistic-trajectory'],
  [/\b(?:conveyor|belt flow|logistics graph|pipes?)\b/i, 'belt-graph-flow'],
  [/\b(?:buoyancy|water current|line tension|floating physics)\b/i, 'fluid-buoyancy'],
  [/\b(?:falling[- ]?sand|cellular automata(?!\s+cave)|pixel simulation|noita)\b/i, 'cellular-automata'],
  [/\b(?:hex|hexagonal)\b/i, 'hex-tactical'],
  [/\b(?:grid|tile[- ]?based)\b/i, 'grid-discrete'],
  [/\b(?:drift|traction|car physics)\b/i, 'vehicle-drift'],
  [/\b(?:6dof|flight physics)\b/i, 'flight-6dof'],
  [/\b(?:bounce|slingshot|rigid)\b/i, 'rigid-bounce'],
];

const PLAYER_RULES: readonly Rule<PlayerModeId>[] = [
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

const DIFFICULTY_RULES: readonly Rule<DifficultyCurveId>[] = [
  [/\b(?:director[- ]?intensity|intensity[- ]?wave|left[- ]?4[- ]?dead director)\b/i, 'director-intensity-wave'],
  [/\b(?:curse[- ]?pacts?|roguelike[- ]?curses?|pact[- ]?curses?)\b/i, 'roguelike-curse-pacts'],
  [/\b(?:iron[- ]?puzzle|no[- ]?hints? puzzle|zero[- ]?hints?)\b/i, 'iron-puzzle-no-hints'],
  [/\b(?:rubber[- ]?band|catch[- ]?up ai|mario kart scaling)\b/i, 'rubber-band-arcade'],
  [/\b(?:hint[- ]?system|graduated hints?|puzzle hints?)\b/i, 'puzzle-hint-graduated'],
  [/\b(?:risk[- ]?reward|push[- ]?your[- ]?luck|greed[- ]?meter)\b/i, 'risk-reward-greed'],
  [/\b(?:ascension|heat levels?|pact of punishment)\b/i, 'ascension-tiered'],
  [/\b(?:par moves?|puzzle par|fair puzzle)\b/i, 'fair-puzzle-par'],
  [/\b(?:cozy(?!\s+(?:no[- ]?fail|train|pastoral))|relaxed|chill(?!\s+endless)|casual|zen)\b/i, 'relaxed-cozy'],
  [/\b(?:hardcore(?!\s+ironman)|brutal|souls|punishing|precision|kaizo)\b/i, 'punishing-precision'],
  [/\b(?:adaptive(?!\s+director)|dynamic difficulty)\b/i, 'adaptive-dynamic'],
  [/\b(?:peaceful|creative sandbox)\b/i, 'sandbox-peaceful'],
  [/\b(?:steep|arcade difficulty|intense)\b/i, 'arcade-steep'],
];

const WORLDGEN_RULES: readonly Rule<WorldGenId>[] = [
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

const HUD_RULES: readonly Rule<HudStyleId>[] = [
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
  [/\b(?:comic hud|speech bubble|comic panel ui)\b/i, 'comic-speech'],
  [/\b(?:spellbook hud|rpg bar|party portraits ui)\b/i, 'rpg-spellbook'],
  [/\b(?:broadcast hud|scoreboard|scorebug|sports ticker)\b/i, 'broadcast-scoreboard'],
  [/\b(?:crt terminal|terminal hud|phosphor ui)\b/i, 'crt-terminal'],
  [/\b(?:diegetic|no hud|in[- ]?world ui)\b/i, 'diegetic-world'],
  [/\b(?:cockpit(?!\s+dashboard)|mfd|flight hud)\b/i, 'cockpit-mfd'],
  [/\b(?:parchment hud|scroll banner|ribbon hud)\b/i, 'parchment-ribbon'],
  [/\b(?:minimal hud|clean ui)\b/i, 'minimal-floating'],
];

const TONE_RULES: readonly Rule<ToneId>[] = [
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

const LIGHTING_MOOD_RULES: readonly Rule<LightingMoodId>[] = [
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

const META_PROGRESSION_RULES: readonly Rule<MetaProgressionId>[] = [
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
  [/\b(?:codex|bestiary|compendium|collection log)\b/i, 'unlock-codex'],
  [/\b(?:star[- ]?rating|3[- ]?star|gold medals?|par rating)\b/i, 'star-rating-mastery'],
  [/\b(?:meta[- ]?shop|upgrade shop|meta currency|permanent upgrades)\b/i, 'meta-currency-shop'],
  [/\b(?:score[- ]?only|pure arcade|no meta)\b/i, 'score-only'],
];

const PACING_RULES: readonly Rule<PacingId>[] = [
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

const CONTROL_SCHEME_RULES: readonly Rule<ControlSchemeId>[] = [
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

const COLOR_PALETTE_MOOD_RULES: readonly Rule<ColorPaletteMoodId>[] = [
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

const FAIL_STATE_RULES: readonly Rule<FailStateStyleId>[] = [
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

const COMBAT_STYLE_RULES: readonly Rule<CombatStyleId>[] = [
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

const AI_BEHAVIOR_RULES: readonly Rule<AiBehaviorId>[] = [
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

const VFX_DENSITY_RULES: readonly Rule<VfxDensityId>[] = [
  [/\b(?:reduced[- ]?vfx|reduced[- ]?motion[- ]?vfx|flash[- ]?safe[- ]?vfx|low[- ]?stimulation[- ]?vfx)\b/i, 'reduced-accessibility'],
  [/\b(?:minimal[- ]?vfx|clean[- ]?vfx|subtle[- ]?particles?)\b/i, 'minimal-clean'],
  [/\b(?:crisp[- ]?tactile[- ]?vfx|tactile[- ]?vfx|grounded[- ]?particles?)\b/i, 'crisp-tactile'],
  [/\b(?:juicy[- ]?arcade[- ]?vfx|juicy[- ]?vfx|explosive[- ]?particles?|heavy[- ]?juice)\b/i, 'juicy-arcade'],
  [/\b(?:cinematic[- ]?vfx|atmospheric[- ]?vfx|ambient[- ]?embers?)\b/i, 'cinematic-atmospheric'],
  [/\b(?:pixel[- ]?burst[- ]?vfx|retro[- ]?pixel[- ]?vfx|pixel[- ]?particles?)\b/i, 'retro-pixel-burst'],
  [/\b(?:ink[- ]?vfx|calligraphic[- ]?vfx|brush[- ]?slash[- ]?vfx)\b/i, 'ink-calligraphic'],
];

const SESSION_LENGTH_RULES: readonly Rule<SessionLengthId>[] = [
  [/\b(?:2[- ]?min(?:ute)?|micro[- ]?session|two[- ]?minute)\b/i, 'micro-2min'],
  [/\b(?:5[- ]?min(?:ute)?|coffee[- ]?break|five[- ]?minute)\b/i, 'coffee-break-5min'],
  [/\b(?:10[- ]?min(?:ute)?|ten[- ]?minute|arcade[- ]?10min)\b/i, 'arcade-10min'],
  [/\b(?:25[- ]?min(?:ute)?|roguelike[- ]?25min|half[- ]?hour run)\b/i, 'roguelike-25min'],
  [/\b(?:episodic[- ]?campaign|multi[- ]?hour campaign|campaign[- ]?episodic)\b/i, 'campaign-episodic'],
  [/\b(?:endless[- ]?chill|chill[- ]?endless|relaxed[- ]?endless)\b/i, 'endless-chill'],
  [/\b(?:daily[- ]?one[- ]?shot|one[- ]?shot[- ]?daily|single[- ]?daily run)\b/i, 'daily-one-shot'],
];

/** Deterministically infer matching 24-axis matrix inputs from a free-text prompt. */
export function suggestMatrixFromPrompt(prompt: string): GameMatrixInput {
  const text = String(prompt || '').trim();
  if (!text) return {};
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
  } = {};

  const art = matchFirst(text, ART_RULES); if (art) out.art = art;
  const genre = matchFirst(text, GENRE_RULES); if (genre) out.genre = genre;
  const play = matchFirst(text, PLAY_RULES); if (play) out.play = play;
  const camera = matchFirst(text, CAMERA_RULES); if (camera) out.camera = camera;
  if (mode) out.mode = mode;
  if (orientation) out.orientation = orientation;
  const setting = matchFirst(text, SETTING_RULES); if (setting) out.setting = setting;
  const loop = matchFirst(text, LOOP_RULES); if (loop) out.loop = loop;
  const audio = matchFirst(text, AUDIO_RULES); if (audio) out.audio = audio;
  const physics = matchFirst(text, PHYSICS_RULES); if (physics) out.physics = physics;
  const players = matchFirst(text, PLAYER_RULES); if (players) out.players = players;
  const difficulty = matchFirst(text, DIFFICULTY_RULES); if (difficulty) out.difficulty = difficulty;
  const worldGen = matchFirst(text, WORLDGEN_RULES); if (worldGen) out.worldGen = worldGen;
  const hudStyle = matchFirst(text, HUD_RULES); if (hudStyle) out.hudStyle = hudStyle;
  const tone = matchFirst(text, TONE_RULES); if (tone) out.tone = tone;
  const lightingMood = matchFirst(text, LIGHTING_MOOD_RULES); if (lightingMood) out.lightingMood = lightingMood;
  const metaProgression = matchFirst(text, META_PROGRESSION_RULES); if (metaProgression) out.metaProgression = metaProgression;
  const pacing = matchFirst(text, PACING_RULES); if (pacing) out.pacing = pacing;
  const controlScheme = matchFirst(text, CONTROL_SCHEME_RULES); if (controlScheme) out.controlScheme = controlScheme;
  const colorPaletteMood = matchFirst(text, COLOR_PALETTE_MOOD_RULES); if (colorPaletteMood) out.colorPaletteMood = colorPaletteMood;
  const failStateStyle = matchFirst(text, FAIL_STATE_RULES); if (failStateStyle) out.failStateStyle = failStateStyle;
  const combatStyle = matchFirst(text, COMBAT_STYLE_RULES); if (combatStyle) out.combatStyle = combatStyle;
  const aiBehavior = matchFirst(text, AI_BEHAVIOR_RULES); if (aiBehavior) out.aiBehavior = aiBehavior;
  const vfxDensity = matchFirst(text, VFX_DENSITY_RULES); if (vfxDensity) out.vfxDensity = vfxDensity;
  const sessionLength = matchFirst(text, SESSION_LENGTH_RULES); if (sessionLength) out.sessionLength = sessionLength;
  return out;
}
