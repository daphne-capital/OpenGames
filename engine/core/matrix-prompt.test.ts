import assert from 'node:assert/strict';
import test from 'node:test';

import { composeGameBlueprint } from './matrix.ts';
import { suggestMatrixFromPrompt } from './matrix-prompt.ts';

test('prompt regression tests: match-3, cozy detective, boss rush, and wooden sword', () => {
  const match3Suggested = suggestMatrixFromPrompt('cozy pastel portrait match-3 puzzle with diegetic hud');
  assert.equal(match3Suggested.loop, undefined);
  const portraitCozy = composeGameBlueprint(match3Suggested);
  assert.equal(portraitCozy.art, 'cozy-pastel');
  assert.equal(portraitCozy.genre, 'puzzle-match-logic');
  assert.equal(portraitCozy.loop, 'puzzle-pack');
  assert.equal(portraitCozy.orientation, 'portrait');
  assert.equal(portraitCozy.difficulty, 'relaxed-cozy');
  assert.equal(portraitCozy.hudStyle, 'diegetic-world');
  assert.equal(portraitCozy.tone, 'cozy-wholesome');
  assert.equal(portraitCozy.lightingMood, 'dawn-pastel');
  assert.equal(portraitCozy.metaProgression, 'star-rating-mastery');

  const cozyDet = suggestMatrixFromPrompt('cozy pastel mystery detective adventure');
  assert.equal(cozyDet.art, 'cozy-pastel');
  assert.equal(cozyDet.genre, 'mystery-detective');

  const bossLevels = suggestMatrixFromPrompt('action boss rush across 3 levels');
  assert.equal(bossLevels.loop, 'boss-rush');

  const woodenSword = suggestMatrixFromPrompt('sumi-e ink wash samurai with wooden sword');
  assert.equal(woodenSword.art, 'sumi-e-wash');

  // QA-45 regression guard: "fantasy console" must NOT match high-fantasy setting
  const fantasyConsole = suggestMatrixFromPrompt('pico-8 fantasy console micro-pixel platformer');
  assert.equal(fantasyConsole.art, 'pico-micro-pixel');
  assert.equal(fantasyConsole.setting, undefined);
});

test('full 24-axis prompt composition resolves cleanly with zero warnings', () => {
  const full24 = suggestMatrixFromPrompt(
    'Create a dark gothic turn-based hex eldritch roguelike card deckbuilder with dark ambient audio, branching map, parchment hud, melancholic poetic tone, moonlit lighting, meta currency upgrade shop, contemplative pacing, mouse-only tactical controls, okabe-ito colorblind-safe palette, permadeath run, card synergy combo, card heuristic bot, ink calligraphic vfx, and 25-minute run',
  );
  assert.equal(full24.art, 'dark-gothic');
  assert.equal(full24.genre, 'card-deckbuilder');
  assert.equal(full24.play, 'turn-based');
  assert.equal(full24.setting, 'horror-eldritch');
  assert.equal(full24.loop, 'roguelike-run');
  assert.equal(full24.audio, 'dark-ambient');
  assert.equal(full24.physics, 'hex-tactical');
  assert.equal(full24.worldGen, 'branching-nodes');
  assert.equal(full24.hudStyle, 'parchment-ribbon');
  assert.equal(full24.tone, 'melancholic-poetic');
  assert.equal(full24.lightingMood, 'moonlit-silver');
  assert.equal(full24.metaProgression, 'meta-currency-shop');
  assert.equal(full24.pacing, 'contemplative-turn');
  assert.equal(full24.controlScheme, 'mouse-only-tactical');
  assert.equal(full24.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(full24.failStateStyle, 'permadeath-run');
  assert.equal(full24.combatStyle, 'card-synergy-combo');
  assert.equal(full24.aiBehavior, 'card-heuristic-bot');
  assert.equal(full24.vfxDensity, 'ink-calligraphic');
  assert.equal(full24.sessionLength, 'roguelike-25min');

  const bp24 = composeGameBlueprint(full24);
  assert.equal(bp24.lightingMood, 'moonlit-silver');
  assert.equal(bp24.metaProgression, 'meta-currency-shop');
  assert.equal(bp24.pacing, 'contemplative-turn');
  assert.equal(bp24.controlScheme, 'mouse-only-tactical');
  assert.equal(bp24.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(bp24.failStateStyle, 'permadeath-run');
  assert.equal(bp24.combatStyle, 'card-synergy-combo');
  assert.equal(bp24.aiBehavior, 'card-heuristic-bot');
  assert.equal(bp24.vfxDensity, 'ink-calligraphic');
  assert.equal(bp24.sessionLength, 'roguelike-25min');
  assert.equal(bp24.recipes.tone.juiceScale, 0.65);
  assert.equal(bp24.warnings.length, 0);
});

test('all 15 new art styles and existing art styles resolve cleanly without overlap collisions', () => {
  assert.equal(suggestMatrixFromPrompt('linocut woodcut haunted mansion adventure').art, 'linocut-woodcut');
  assert.equal(suggestMatrixFromPrompt('soft pastel chalk cozy puzzle').art, 'pastel-chalk-soft');
  assert.equal(suggestMatrixFromPrompt('neon noir rain cyber detective').art, 'neon-noir-rain');
  assert.equal(suggestMatrixFromPrompt('porcelain delft tile matching game').art, 'porcelain-delft');
  assert.equal(suggestMatrixFromPrompt('retro ega-16 dungeon crawler').art, 'retro-ega-16');
  assert.equal(suggestMatrixFromPrompt('terracotta fresco mesoamerican builder').art, 'terracotta-fresco');
  assert.equal(suggestMatrixFromPrompt('hologram wire netrunner puzzle').art, 'hologram-wire');
  assert.equal(suggestMatrixFromPrompt('alchemy manuscript potion brewing sim').art, 'alchemy-manuscript');
  assert.equal(suggestMatrixFromPrompt('cassette futurism space trading sim').art, 'cassette-futurism');
  assert.equal(suggestMatrixFromPrompt('solarpunk ceramic greenhouse builder').art, 'solarpunk-ceramic');
  assert.equal(suggestMatrixFromPrompt('punk zine collage skate arcade').art, 'zine-collage');
  assert.equal(suggestMatrixFromPrompt('pico-8 micro-pixel platformer').art, 'pico-micro-pixel');
  assert.equal(suggestMatrixFromPrompt('nordic tapestry viking tactics').art, 'nordic-tapestry');
  assert.equal(suggestMatrixFromPrompt('amber phosphor crt submarine radar').art, 'amber-phosphor-crt');
  assert.equal(suggestMatrixFromPrompt('obsidian gold lacquer kintsugi brawler').art, 'obsidian-gold-lacquer');

  // Phase 3: 15 new art styles
  assert.equal(suggestMatrixFromPrompt('isometric bauhaus architectural puzzle').art, 'isometric-bauhaus');
  assert.equal(suggestMatrixFromPrompt('vaporwave mallsoft 1980s shopping mall explorer').art, 'vaporwave-mallsoft');
  assert.equal(suggestMatrixFromPrompt('copperplate etching celestial observatory puzzle').art, 'copperplate-etching');
  assert.equal(suggestMatrixFromPrompt('folk paper cutout woodland adventure').art, 'folk-paper-cutout');
  assert.equal(suggestMatrixFromPrompt('retro cga 4-color arcade platformer').art, 'retro-cga-4color');
  assert.equal(suggestMatrixFromPrompt('retro amiga copper bars shmup').art, 'retro-amiga-copper');
  assert.equal(suggestMatrixFromPrompt('neon synth grid futuristic racer').art, 'neon-synth-grid');
  assert.equal(suggestMatrixFromPrompt('pastel crayon sketch storybook puzzle').art, 'pastel-crayon-sketch');
  assert.equal(suggestMatrixFromPrompt('woodcut grimoire occult deckbuilder').art, 'woodcut-grimoire');
  assert.equal(suggestMatrixFromPrompt('biolum coral reef underwater sanctuary').art, 'biolum-coral-reef');
  assert.equal(suggestMatrixFromPrompt('cel comic noir detective brawler').art, 'cel-comic-noir');
  assert.equal(suggestMatrixFromPrompt('marble neoclassical colosseum tactics').art, 'marble-neoclassical');
  assert.equal(suggestMatrixFromPrompt('steampunk blueprint airship engineer').art, 'steampunk-blueprint');
  assert.equal(suggestMatrixFromPrompt('ceramic kintsugi zen garden puzzle').art, 'ceramic-kintsugi');
  assert.equal(suggestMatrixFromPrompt('minimal zen sand karesansui meditation').art, 'minimal-zen-sand');

  // Existing Phase 1-2 styles preserved
  assert.equal(suggestMatrixFromPrompt('y2k liquid chrome futuristic racer').art, 'y2k-liquid-chrome');
  assert.equal(suggestMatrixFromPrompt('risograph duotone indie puzzle').art, 'risograph-duotone');
  assert.equal(suggestMatrixFromPrompt('cel oceanic wind waker sailing adventure').art, 'cel-oceanic');
  assert.equal(suggestMatrixFromPrompt('tarot occult arcana deckbuilder').art, 'tarot-occult');
  assert.equal(suggestMatrixFromPrompt('paper theater shadow box platformer').art, 'paper-theater');
  assert.equal(suggestMatrixFromPrompt('brutalist concrete stealth heist').art, 'brutalist-concrete');
  assert.equal(suggestMatrixFromPrompt('vector wireframe vectrex shooter').art, 'vector-wireframe');
  assert.equal(suggestMatrixFromPrompt('opaque gouache alpine adventure').art, 'gouache-storybook');
  assert.equal(suggestMatrixFromPrompt('kawaii sticker book bento puzzle').art, 'kawaii-sticker');
  assert.equal(suggestMatrixFromPrompt('frosted glassmorphism zen puzzle').art, 'frosted-glass');
  assert.equal(suggestMatrixFromPrompt('isometric pixel tactics rpg').art, 'isometric-pixel');
  assert.equal(suggestMatrixFromPrompt('gameboy 4-shade handheld rpg').art, 'retro-gb-4shade');
  assert.equal(suggestMatrixFromPrompt('ps1 low-poly horror stealth').art, 'lowpoly-ps1');
  assert.equal(suggestMatrixFromPrompt('silver-age comic halftone brawler').art, 'comic-halftone');
  assert.equal(suggestMatrixFromPrompt('1930s rubberhose boss rush').art, 'rubberhose-1930s');
  assert.equal(suggestMatrixFromPrompt('bioluminescent abyss underwater explorer').art, 'bioluminescent-abyss');
  assert.equal(suggestMatrixFromPrompt('botanical herbarium farming sim').art, 'botanical-herbarium');
  assert.equal(suggestMatrixFromPrompt('byzantine ceramic mosaic board game').art, 'mosaic-byzantine');
  assert.equal(suggestMatrixFromPrompt('steampunk brass clockwork tower defense').art, 'steampunk-brass');
  assert.equal(suggestMatrixFromPrompt('analog vhs dreamcore horror').art, 'analog-vhs');
});

test('all 16 new genres and existing genres resolve cleanly without collisions', () => {
  assert.equal(suggestMatrixFromPrompt('tactical card grid deck-tactics roguelike').genre, 'deck-tactics-grid');
  assert.equal(suggestMatrixFromPrompt('neon rhythm runner beat lane game').genre, 'rhythm-runner');
  assert.equal(suggestMatrixFromPrompt('alpine physics bridge builder truss puzzle').genre, 'physics-bridge-builder');
  assert.equal(suggestMatrixFromPrompt('deep sea submarine sonar sim').genre, 'submarine-sonar-sim');
  assert.equal(suggestMatrixFromPrompt('crazy taxi delivery arcade courier').genre, 'taxi-delivery-arcade');
  assert.equal(suggestMatrixFromPrompt('minimal music sandbox step sequencer').genre, 'music-sandbox-sequencer');
  assert.equal(suggestMatrixFromPrompt('cozy monster ranch breeder simulator').genre, 'monster-ranch-breeder');
  assert.equal(suggestMatrixFromPrompt('aztec archeology excavation relic dig').genre, 'archeology-excavation');
  assert.equal(suggestMatrixFromPrompt('football manager sports management gm sim').genre, 'sports-management-gm');
  assert.equal(suggestMatrixFromPrompt('victorian london courtroom debate mystery').genre, 'courtroom-debate-mystery');
  assert.equal(suggestMatrixFromPrompt('cyberpunk netrunner hacking sim').genre, 'hacking-netrunner-sim');
  assert.equal(suggestMatrixFromPrompt('cozy train railroad tycoon network').genre, 'train-railroad-tycoon');
  assert.equal(suggestMatrixFromPrompt('first-person parkour wall-running rooftop game').genre, 'parkour-firstperson');
  assert.equal(suggestMatrixFromPrompt('dark medieval alchemy potion craft').genre, 'alchemy-potion-craft');
  assert.equal(suggestMatrixFromPrompt('volcanic spire climber tower-climb roguelike').genre, 'tower-climb-roguelike');
  assert.equal(suggestMatrixFromPrompt('cassette futurism space trading freelancer').genre, 'space-trading-freelancer');

  // Phase 3: 16 new genres
  assert.equal(suggestMatrixFromPrompt('subterranean mining drill dig ore game').genre, 'mining-drill-dig');
  assert.equal(suggestMatrixFromPrompt('retro gravity flip platformer like vvvvvv').genre, 'gravity-flip-platformer');
  assert.equal(suggestMatrixFromPrompt('clockwork time loop puzzle mystery').genre, 'time-loop-puzzle');
  assert.equal(suggestMatrixFromPrompt('cozy suika merge evolution puzzle').genre, 'merge-evolution-puzzle');
  assert.equal(suggestMatrixFromPrompt('steampunk pipe routing circuit logic puzzle').genre, 'pipe-circuit-routing');
  assert.equal(suggestMatrixFromPrompt('urban delivery courier 3d parcel runner').genre, 'delivery-courier-3d');
  assert.equal(suggestMatrixFromPrompt('airspace air traffic control runway sim').genre, 'air-traffic-control');
  assert.equal(suggestMatrixFromPrompt('savanna photography safari wildlife album').genre, 'photography-safari');
  assert.equal(suggestMatrixFromPrompt('ancient language cipher decode glyph puzzle').genre, 'language-cipher-decode');
  assert.equal(suggestMatrixFromPrompt('retro tamagotchi virtual pet care sim').genre, 'pet-tamagotchi-care');
  assert.equal(suggestMatrixFromPrompt('roman gladiator arena management ludus').genre, 'gladiator-arena-mgmt');
  assert.equal(suggestMatrixFromPrompt('sci-fi mech garage customizer hangar').genre, 'mech-garage-customizer');
  assert.equal(suggestMatrixFromPrompt('clockwork laser mirror optics puzzle').genre, 'laser-mirror-optics');
  assert.equal(suggestMatrixFromPrompt('arctic slippery ice sliding puzzle').genre, 'ice-sliding-puzzle');
  assert.equal(suggestMatrixFromPrompt('sky islands balloon physics float adventure').genre, 'balloon-physics-float');
  assert.equal(suggestMatrixFromPrompt('pikmin crowd swarm commander tactics').genre, 'crowd-swarm-commander');

  // Existing Phase 1-2 genre prompts preserved
  assert.equal(suggestMatrixFromPrompt('steampunk sokoban crate pushing puzzle').genre, 'sokoban-push-puzzle');
  assert.equal(suggestMatrixFromPrompt('neon falling-block tetris arcade').genre, 'falling-block-arcade');
  assert.equal(suggestMatrixFromPrompt('cozy nonogram picross logic grid').genre, 'nonogram-logic');
  assert.equal(suggestMatrixFromPrompt('minimal sudoku puzzle').genre, 'nonogram-logic');
  assert.equal(suggestMatrixFromPrompt('feudal edo japan mahjong tile match').genre, 'mahjong-tile-match');
  assert.equal(suggestMatrixFromPrompt('sunny mini-golf precision putting game').genre, 'golf-precision');
  assert.equal(suggestMatrixFromPrompt('cyberpunk typing combat shooter').genre, 'typing-combat');
  assert.equal(suggestMatrixFromPrompt('fantasy shopkeeper item shop merchant sim').genre, 'shopkeeper-merchant');
  assert.equal(suggestMatrixFromPrompt('alpine colony management builder').genre, 'colony-management');
  assert.equal(suggestMatrixFromPrompt('cel oceanic pirate naval combat archipelago').genre, 'naval-maritime-combat');
  assert.equal(suggestMatrixFromPrompt('1990s suburban skateboarding trick park').genre, 'skate-trick-arcade');
  assert.equal(suggestMatrixFromPrompt('noir hidden object seek and find mystery').genre, 'hidden-object-seek');
  assert.equal(suggestMatrixFromPrompt('mischievous heist caper stealth vault break').genre, 'heist-caper-tactics');

  const factory = composeGameBlueprint(suggestMatrixFromPrompt('blueprint schematic conveyor factory automation'));
  assert.equal(factory.art, 'blueprint-schematic');
  assert.equal(factory.genre, 'factory-automation');
  assert.equal(factory.physics, 'belt-graph-flow');

  const blobber = composeGameBlueprint(suggestMatrixFromPrompt('1-bit monochrome first-person dungeon blobber with skill tree'));
  assert.equal(blobber.art, 'monochrome-1bit');
  assert.equal(blobber.genre, 'dungeon-crawler-fp');
  assert.equal(blobber.camera, 'first-person-grid');
  assert.equal(blobber.play, 'grid-step-turn');
  assert.equal(blobber.pointerLock, false);
  assert.equal(blobber.metaProgression, 'skill-tree-rpg');

  const dice = composeGameBlueprint(suggestMatrixFromPrompt('art deco gilded casino dice roguelike with jazz music'));
  assert.equal(dice.art, 'art-deco-gilded');
  assert.equal(dice.genre, 'casino-dice-roguelike');
  assert.equal(dice.audio, 'jazz-noir');
  assert.equal(dice.recipes.audio.timbre, 'jazz-brush');

  const fish = composeGameBlueprint(suggestMatrixFromPrompt('embroidered felt cozy fishing game with codex log'));
  assert.equal(fish.art, 'embroidered-textile');
  assert.equal(fish.genre, 'fishing-foraging-cozy');
  assert.equal(fish.physics, 'fluid-buoyancy');
  assert.equal(fish.metaProgression, 'unlock-codex');

  const arty = composeGameBlueprint(suggestMatrixFromPrompt('chalkboard sketch artillery trajectory game'));
  assert.equal(arty.art, 'chalkboard-sketch');
  assert.equal(arty.genre, 'artillery-trajectory');
  assert.equal(arty.physics, 'ballistic-trajectory');

  const pin = composeGameBlueprint(suggestMatrixFromPrompt('retro pinball brick breaker'));
  assert.equal(pin.genre, 'arcade-pinball-breaker');
  assert.equal(pin.physics, 'pinball-elastic');
  assert.equal(pin.orientation, 'portrait');
});

test('expanded Axes 3-24 prompt rules resolve cleanly (settings, loops, audio, players, Axes 21-24)', () => {
  const egypt = suggestMatrixFromPrompt('ancient egyptian pharaoh pyramid tower defense with volcanic ember lighting');
  assert.equal(egypt.setting, 'ancient-egypt-desert');
  assert.equal(egypt.lightingMood, 'volcanic-ember');

  const celtic = suggestMatrixFromPrompt('celtic tavern music shopkeeper with town hub rebuild and bittersweet nostalgic tone');
  assert.equal(celtic.audio, 'celtic-tavern');
  assert.equal(celtic.metaProgression, 'town-hub-rebuild');
  assert.equal(celtic.tone, 'bittersweet-nostalgic');

  const organ = suggestMatrixFromPrompt('cathedral organ horror game with crimson eclipse lighting and slow-burn tension');
  assert.equal(organ.audio, 'cathedral-organ');
  assert.equal(organ.lightingMood, 'eclipse-crimson');
  assert.equal(organ.pacing, 'slow-burn-tension');

  const accessible = suggestMatrixFromPrompt('one-switch accessible puzzle with high-contrast wcag palette and unlimited undo rewind');
  assert.equal(accessible.controlScheme, 'accessibility-one-switch');
  assert.equal(accessible.colorPaletteMood, 'high-contrast-accessible');
  assert.equal(accessible.failStateStyle, 'undo-turn-rewind');

  const daily = suggestMatrixFromPrompt('one-hand thumb-only portrait word game with daily streak calendar and frosted glass hud');
  assert.equal(daily.controlScheme, 'one-hand-tap');
  assert.equal(daily.orientation, 'portrait');
  assert.equal(daily.metaProgression, 'daily-streak-calendar');
  assert.equal(daily.hudStyle, 'glass-frosted-card');

  const sailing = suggestMatrixFromPrompt('ship sailing naval combat across island archipelago with aurora polar glow');
  assert.equal(sailing.physics, 'buoyant-ship-sailing');
  assert.equal(sailing.worldGen, 'island-archipelago');
  assert.equal(sailing.lightingMood, 'aurora-polar');

  // New Phase 3 Axes 3-24 prompt rules
  const sub = suggestMatrixFromPrompt('victorian london foggy gaslamp submarine sonar sim with sonar scope dial, sonar ping audio, cellular automata cave, radial wheel, and 5-minute coffee-break session');
  assert.equal(sub.setting, 'victorian-london-fog');
  assert.equal(sub.lightingMood, 'foggy-gaslamp');
  assert.equal(sub.genre, 'submarine-sonar-sim');
  assert.equal(sub.hudStyle, 'sonar-scope-dial');
  assert.equal(sub.audio, 'sonar-submerged-ping');
  assert.equal(sub.worldGen, 'cave-cellular-automata');
  assert.equal(sub.controlScheme, 'radial-wheel-menu');
  assert.equal(sub.sessionLength, 'coffee-break-5min');

  const coop4 = suggestMatrixFromPrompt('4-player co-op swarm flocking melee combo parry arena with adaptive director, juicy arcade vfx, escalating crescendo, and 10-minute session');
  assert.equal(coop4.players, 'coop-shared-screen-4p');
  assert.equal(coop4.combatStyle, 'melee-combo-parry');
  assert.equal(coop4.aiBehavior, 'swarm-flocking');
  assert.equal(coop4.vfxDensity, 'juicy-arcade');
  assert.equal(coop4.pacing, 'escalating-crescendo');
  assert.equal(coop4.sessionLength, 'arcade-10min');

  const pbem = suggestMatrixFromPrompt('async turn-based pbem courtroom trial arc with courtroom evidence bar, deuteranopia-safe palette, narrative consequence, non-violent combat, and reduced vfx');
  assert.equal(pbem.players, 'turn-based-pbem-async');
  assert.equal(pbem.loop, 'courtroom-trial-arc');
  assert.equal(pbem.hudStyle, 'courtroom-evidence-bar');
  assert.equal(pbem.colorPaletteMood, 'colorblind-deuteranopia-safe');
  assert.equal(pbem.failStateStyle, 'narrative-branch-consequence');
  assert.equal(pbem.combatStyle, 'non-violent-puzzle');
  assert.equal(pbem.vfxDensity, 'reduced-accessibility');

  const museum = suggestMatrixFromPrompt('arabian desert bazaar archeology excavation with desert oud percussion, layered dig strata, sunlit dust motes, museum artifact gallery, and daily one-shot');
  assert.equal(museum.setting, 'arabian-desert-bazaar');
  assert.equal(museum.genre, 'archeology-excavation');
  assert.equal(museum.audio, 'desert-oud-percussion');
  assert.equal(museum.worldGen, 'layered-dig-strata');
  assert.equal(museum.lightingMood, 'sunlit-dust-motes');
  assert.equal(museum.metaProgression, 'museum-artifact-gallery');
  assert.equal(museum.sessionLength, 'daily-one-shot');

  // Phase 3 expanded Axes 3-28 prompt rules
  const safari28 = suggestMatrixFromPrompt(
    'safari savanna reserve photography safari with camera viewfinder snap, viewfinder lens zoom, photo album expedition, savanna golden dust lighting, camera viewfinder hud, photo field journal, cozy self-paced goals, savanna biome zones, score multiplier chain, codex lore entries, gentle follow camera, and floaty low gravity',
  );
  assert.equal(safari28.setting, 'safari-savanna-reserve');
  assert.equal(safari28.genre, 'photography-safari');
  assert.equal(safari28.play, 'camera-viewfinder-snap');
  assert.equal(safari28.camera, 'viewfinder-lens-zoom');
  assert.equal(safari28.loop, 'photo-album-expedition');
  assert.equal(safari28.lightingMood, 'savanna-golden-dust');
  assert.equal(safari28.hudStyle, 'camera-viewfinder-hud');
  assert.equal(safari28.metaProgression, 'photo-field-journal');
  assert.equal(safari28.difficulty, 'cozy-self-paced-goals');
  assert.equal(safari28.worldGen, 'savanna-biome-zones');
  assert.equal(safari28.economyModel, 'score-multiplier-chain');
  assert.equal(safari28.narrativeDelivery, 'codex-lore-entries');
  assert.equal(safari28.cameraJuice, 'gentle-follow');
  assert.equal(safari28.physicsFeel, 'floaty-low-gravity');

  const arena28 = suggestMatrixFromPrompt(
    'roman colosseum arena gladiator arena management with colosseum brass drums, torchlit colosseum lighting, gladiator banner crest, triumphant sporting tone, gladiator hall of fame, relay tag team, procedural chronicle log, single gold shop, weighty momentum, and tactical pan zoom',
  );
  assert.equal(arena28.setting, 'roman-colosseum-arena');
  assert.equal(arena28.genre, 'gladiator-arena-mgmt');
  assert.equal(arena28.audio, 'colosseum-brass-drums');
  assert.equal(arena28.lightingMood, 'torchlit-colosseum');
  assert.equal(arena28.hudStyle, 'gladiator-banner-crest');
  assert.equal(arena28.tone, 'triumphant-sporting');
  assert.equal(arena28.metaProgression, 'gladiator-hall-of-fame');
  assert.equal(arena28.players, 'relay-tag-team');
  assert.equal(arena28.narrativeDelivery, 'procedural-chronicle-log');
  assert.equal(arena28.economyModel, 'single-gold-shop');
  assert.equal(arena28.physicsFeel, 'weighty-momentum');
  assert.equal(arena28.cameraJuice, 'tactical-pan-zoom');
  assert.notEqual(arena28.art, 'tactical-clean');

  const atc28 = suggestMatrixFromPrompt(
    'airspace control tower air traffic control with airspace vector draw, radar scope ortho, atc radar strip, escalating traffic jam, airway corridor hubs, radio codec comms, and motion safe reduced camera',
  );
  assert.equal(atc28.setting, 'airspace-control-tower');
  assert.equal(atc28.genre, 'air-traffic-control');
  assert.equal(atc28.play, 'airspace-vector-draw');
  assert.equal(atc28.camera, 'radar-scope-ortho');
  assert.equal(atc28.hudStyle, 'atc-radar-strip');
  assert.equal(atc28.difficulty, 'escalating-traffic-jam');
  assert.equal(atc28.worldGen, 'airway-corridor-hubs');
  assert.equal(atc28.narrativeDelivery, 'radio-codec-comms');
  assert.equal(atc28.cameraJuice, 'motion-safe-reduced');
  assert.notEqual(atc28.art, 'tactical-clean');

  const zen28 = suggestMatrixFromPrompt(
    'zen kyoto garden minimal zen sand with zen koto chimes, zen morning mist, zen calligraphy bar, serene contemplative tone, and tactile board snap',
  );
  assert.equal(zen28.setting, 'zen-kyoto-garden');
  assert.equal(zen28.art, 'minimal-zen-sand');
  assert.equal(zen28.audio, 'zen-koto-chimes');
  assert.equal(zen28.lightingMood, 'zen-morning-mist');
  assert.equal(zen28.hudStyle, 'zen-calligraphy-bar');
  assert.equal(zen28.tone, 'serene-contemplative');
  assert.equal(zen28.physicsFeel, 'tactile-board-snap');

  const mall28 = suggestMatrixFromPrompt(
    '1980s mall vaporwave mallsoft with mallsoft muzak, fluorescent mall haze, eccentric whimsy, twitch crowd poll sim, merge drag stack, merge tier ascension, gacha loot drops, bark bubbles, elastic bouncy, and dynamic lookahead',
  );
  assert.equal(mall28.setting, 'retro-1980s-mall');
  assert.equal(mall28.art, 'vaporwave-mallsoft');
  assert.equal(mall28.audio, 'mallsoft-muzak');
  assert.equal(mall28.lightingMood, 'fluorescent-mall-haze');
  assert.equal(mall28.tone, 'eccentric-whimsy');
  assert.equal(mall28.players, 'twitch-crowd-poll-sim');
  assert.equal(mall28.play, 'merge-drag-stack');
  assert.equal(mall28.loop, 'merge-tier-ascension');
  assert.equal(mall28.economyModel, 'gacha-loot-drops');
  assert.equal(mall28.narrativeDelivery, 'bark-floating-bubbles');
  assert.equal(mall28.physicsFeel, 'elastic-bouncy');
  assert.equal(mall28.cameraJuice, 'dynamic-lookahead');

  const mine28 = suggestMatrixFromPrompt(
    'subterranean mine shaft dig upgrade descend with subterranean dig follow, mineral vein strata, blueprint tech tree, tethered co-op, multi resource, environmental storytelling, tank heavy turn, and punched impact shake',
  );
  assert.equal(mine28.setting, 'subterranean-mine-shaft');
  assert.equal(mine28.loop, 'dig-upgrade-descend');
  assert.equal(mine28.camera, 'subterranean-dig-follow');
  assert.equal(mine28.worldGen, 'mineral-vein-strata');
  assert.equal(mine28.metaProgression, 'blueprint-tech-tree');
  assert.equal(mine28.players, 'coop-couch-2p-tether');
  assert.equal(mine28.economyModel, 'multi-resource-gather');
  assert.equal(mine28.narrativeDelivery, 'environmental-props');
  assert.equal(mine28.physicsFeel, 'tank-heavy-turn');
  assert.equal(mine28.cameraJuice, 'punched-impact-shake');
  assert.notEqual(mine28.art, 'blueprint-schematic');

  const obs28 = suggestMatrixFromPrompt(
    'clockwork observatory time loop reset with clockwork music box, knowledge gated, knowledge clue board, investigative cerebral tone, optics ray physics, tile rotate connect, circuit logic board, branching choice tree, grid step crisp, and locked static',
  );
  assert.equal(obs28.setting, 'clockwork-observatory');
  assert.equal(obs28.loop, 'time-loop-reset-knowledge');
  assert.equal(obs28.audio, 'clockwork-music-box');
  assert.equal(obs28.difficulty, 'knowledge-gated-metroidbrainia');
  assert.equal(obs28.metaProgression, 'knowledge-clue-board');
  assert.equal(obs28.tone, 'investigative-cerebral');
  assert.equal(obs28.physics, 'optics-ray-reflection');
  assert.equal(obs28.play, 'tile-rotate-connect');
  assert.equal(obs28.worldGen, 'circuit-logic-board');
  assert.equal(obs28.narrativeDelivery, 'branching-choice-tree');
  assert.equal(obs28.physicsFeel, 'grid-step-crisp');
  assert.equal(obs28.cameraJuice, 'locked-static');

  const coral28 = suggestMatrixFromPrompt(
    'coral lagoon atoll with steel pan audio, over the shoulder 3d, buoyant balloon wind, supply and demand market, visual novel portraits, drifty ice, and cinematic dolly zoom',
  );
  assert.equal(coral28.setting, 'coral-lagoon-atoll');
  assert.equal(coral28.audio, 'tropical-steel-pan');
  assert.equal(coral28.camera, 'over-the-shoulder-3d');
  assert.equal(coral28.physics, 'buoyant-balloon-wind');
  assert.equal(coral28.economyModel, 'market-supply-demand');
  assert.equal(coral28.narrativeDelivery, 'visual-novel-portraits');
  assert.equal(coral28.physicsFeel, 'drifty-ice-arc');
  assert.equal(coral28.cameraJuice, 'cinematic-dolly-zoom');

  assert.equal(suggestMatrixFromPrompt('dub bass echo swarm rally beacon crowd flow field with snappy instant').audio, 'dub-bass-echo');
  assert.equal(suggestMatrixFromPrompt('dub bass echo swarm rally beacon crowd flow field with snappy instant').play, 'swarm-rally-beacon');
  assert.equal(suggestMatrixFromPrompt('dub bass echo swarm rally beacon crowd flow field with snappy instant').physics, 'crowd-flow-field');
  assert.equal(suggestMatrixFromPrompt('dub bass echo swarm rally beacon crowd flow field with snappy instant').physicsFeel, 'snappy-instant');
  assert.equal(suggestMatrixFromPrompt('gravity invert switch with gravity inversion physics and no economy and no narrative').play, 'gravity-invert-switch');
  assert.equal(suggestMatrixFromPrompt('gravity invert switch with gravity inversion physics and no economy and no narrative').physics, 'gravity-inversion-2d');
  assert.equal(suggestMatrixFromPrompt('gravity invert switch with gravity inversion physics and no economy and no narrative').economyModel, 'none-pure-skill');
  assert.equal(suggestMatrixFromPrompt('gravity invert switch with gravity inversion physics and no economy and no narrative').narrativeDelivery, 'none-pure-arcade');
  assert.equal(suggestMatrixFromPrompt('zero friction ice slide physics with ammo scarcity').physics, 'ice-zero-friction-slide');
  assert.equal(suggestMatrixFromPrompt('zero friction ice slide physics with ammo scarcity').economyModel, 'ammo-scarcity-survival');
  assert.equal(suggestMatrixFromPrompt('deck mana curve economy').economyModel, 'deck-mana-curve');
  assert.equal(suggestMatrixFromPrompt('energy action points economy').economyModel, 'energy-action-points');
});

test('cross-axis cohesion warnings catch all 20 incompatible combinations including Axes 17-36', () => {
  const warned = composeGameBlueprint({ camera: 'first-person', mode: 'canvas2d', art: 'pixel-8bit' });
  assert.ok(warned.warnings.some((w) => w.includes('first-person')));

  const oddCombos = composeGameBlueprint({
    genre: 'rhythm-music',
    audio: 'silent-tactile',
    loop: 'wave-survival',
    difficulty: 'sandbox-peaceful',
    mode: '3d',
    art: 'orbital-hdr',
    hudStyle: 'pixel-frame',
    pacing: 'rhythm-locked',
    failStateStyle: 'ironman-hardcore',
    controlScheme: 'typing-keyboard',
    orientation: 'portrait',
    combatStyle: 'non-violent-puzzle',
    aiBehavior: 'boss-phase-scripted',
  });
  assert.ok(oddCombos.warnings.some((w) => w.includes('silent-tactile')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('sandbox-peaceful')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('pixel-frame')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('rhythm-locked')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('ironman-hardcore')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('typing-keyboard')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('boss-phase-scripted')));

  const cozyPunishing = composeGameBlueprint({
    difficulty: 'punishing-precision',
    failStateStyle: 'no-fail-cozy',
    vfxDensity: 'juicy-arcade',
    pacing: 'zen-meditative',
    sessionLength: 'micro-2min',
    loop: 'narrative-chapters',
  });
  assert.ok(cozyPunishing.warnings.some((w) => w.includes('no-fail-cozy')));
  assert.ok(cozyPunishing.warnings.some((w) => w.includes('juicy-arcade')));
  assert.ok(cozyPunishing.warnings.some((w) => w.includes('micro-2min')));

  const phase3Warnings = composeGameBlueprint({
    cameraJuice: 'punched-impact-shake',
    vfxDensity: 'reduced-accessibility',
    economyModel: 'market-supply-demand',
    sessionLength: 'micro-2min',
    soundMix: 'streamer-safe-no-music',
    pacing: 'rhythm-locked',
    uiDensity: 'zero-chrome-diegetic',
    genre: 'sports-management-gm',
    scoringStructure: 'cozy-unscored-sandbox',
    failStateStyle: 'ironman-hardcore',
  });
  assert.ok(phase3Warnings.warnings.some((w) => w.includes('punched-impact-shake')));
  assert.ok(phase3Warnings.warnings.some((w) => w.includes('market-supply-demand')));
  assert.ok(phase3Warnings.warnings.some((w) => w.includes('streamer-safe-no-music')));
  assert.ok(phase3Warnings.warnings.some((w) => w.includes('zero-chrome-diegetic')));
  assert.ok(phase3Warnings.warnings.some((w) => w.includes('cozy-unscored-sandbox')));

  const flashWarning = composeGameBlueprint({
    accessibilityPreset: 'zero-flashing-photosensitive',
    vfxDensity: 'juicy-arcade',
  });
  assert.ok(flashWarning.warnings.some((w) => w.includes('zero-flashing-photosensitive')));
});

test('all 20 new art styles, 12 new genres, expanded Axes 3-28, and Axes 29-32 resolve cleanly', () => {
  // 20 new art styles (80 -> 100)
  assert.equal(suggestMatrixFromPrompt('cartographic atlas harbor voyage').art, 'cartographic-atlas');
  assert.equal(suggestMatrixFromPrompt('retro c64 palette dungeon crawler').art, 'retro-c64-palette');
  assert.equal(suggestMatrixFromPrompt('retro dos vga 256-color adventure').art, 'retro-dos-vga');
  assert.equal(suggestMatrixFromPrompt('claymation felt stop motion platformer').art, 'claymation-felt-stop');
  assert.equal(suggestMatrixFromPrompt('cyber hologram ui tactical defense').art, 'cyber-hologram-ui');
  assert.equal(suggestMatrixFromPrompt('bauhaus poster bold geometric puzzle').art, 'bauhaus-poster-bold');
  assert.equal(suggestMatrixFromPrompt('chinese gongbi silk martial adventure').art, 'chinese-gongbi-silk');
  assert.equal(suggestMatrixFromPrompt('persian miniature gold courtyard strategy').art, 'persian-miniature-gold');
  assert.equal(suggestMatrixFromPrompt('mayan jade carving temple crawler').art, 'mayan-jade-carving');
  assert.equal(suggestMatrixFromPrompt('art nouveau mucha botanical tarot').art, 'art-nouveau-mucha');
  assert.equal(suggestMatrixFromPrompt('noir charcoal sketch mystery thriller').art, 'noir-charcoal-sketch');
  assert.equal(suggestMatrixFromPrompt('pop art screenprint arcade brawler').art, 'pop-art-screenprint');
  assert.equal(suggestMatrixFromPrompt('chalk pastel twilight cozy adventure').art, 'chalk-pastel-twilight');
  assert.equal(suggestMatrixFromPrompt('neon arcade carpet pinball hall').art, 'neon-arcade-carpet');
  assert.equal(suggestMatrixFromPrompt('greek terracotta vase archery trial').art, 'greek-terracotta-vase');
  assert.equal(suggestMatrixFromPrompt('nordic runestone fjord saga').art, 'nordic-runestone');
  assert.equal(suggestMatrixFromPrompt('isometric paper craft miniature town').art, 'isometric-paper-craft');
  assert.equal(suggestMatrixFromPrompt('biopunk chitin glow hive shooter').art, 'biopunk-chitin-glow');
  assert.equal(suggestMatrixFromPrompt('pastel risograph zine indie puzzle').art, 'pastel-risograph-zine');
  assert.equal(suggestMatrixFromPrompt('monochrome manga tone samurai duel').art, 'monochrome-manga-tone');

  // 12 new genres (88 -> 100)
  assert.equal(suggestMatrixFromPrompt('neon pinball roguelike bounce deck').genre, 'pinball-roguelike');
  assert.equal(suggestMatrixFromPrompt('3d bullet heaven survivors arena').genre, 'survivors-bullet-heaven-3d');
  assert.equal(suggestMatrixFromPrompt('mayan rhythm tactics dungeon necrodancer').genre, 'rhythm-tactics-dungeon');
  assert.equal(suggestMatrixFromPrompt('persian deck city builder card kingdom').genre, 'deck-city-builder');
  assert.equal(suggestMatrixFromPrompt('coastal ferry boat harbor sim').genre, 'ferry-boat-harbor-sim');
  assert.equal(suggestMatrixFromPrompt('metro hospital clinic tycoon triage').genre, 'hospital-clinic-tycoon');
  assert.equal(suggestMatrixFromPrompt('noir detective forensics lab case').genre, 'detective-forensics-lab');
  assert.equal(suggestMatrixFromPrompt('club music dj turntable scratch game').genre, 'music-dj-turntable');
  assert.equal(suggestMatrixFromPrompt('tactile domino chain physics puzzle').genre, 'domino-chain-physics');
  assert.equal(suggestMatrixFromPrompt('zen origami fold puzzle blueprint').genre, 'origami-fold-puzzle');
  assert.equal(suggestMatrixFromPrompt('aegean archery wind range bow target').genre, 'archery-wind-range');
  assert.equal(suggestMatrixFromPrompt('sci-fi mech tactical squad like into the breach').genre, 'mech-tactical-squad');

  // Expanded Axes 3-28 + Axes 29-32 multi-slot combinations
  const temple32 = suggestMatrixFromPrompt(
    'mayan jungle temple rhythm tactics dungeon with beat grid step, isometric rotatable 4dir, marimba jungle pulse, carved stone tablet, reverent ceremonial tone, jade canopy dapple, temple relic pantheon, risk curse tradeoff, multi room dungeon, music driven groove, and minimal corner chips',
  );
  assert.equal(temple32.setting, 'mayan-jungle-temple');
  assert.equal(temple32.genre, 'rhythm-tactics-dungeon');
  assert.equal(temple32.play, 'beat-grid-step');
  assert.equal(temple32.camera, 'isometric-rotatable-4dir');
  assert.equal(temple32.audio, 'marimba-jungle-pulse');
  assert.equal(temple32.hudStyle, 'carved-stone-tablet');
  assert.equal(temple32.tone, 'reverent-ceremonial');
  assert.equal(temple32.lightingMood, 'jade-canopy-dapple');
  assert.equal(temple32.metaProgression, 'temple-relic-pantheon');
  assert.equal(temple32.progressionCurve, 'risk-curse-tradeoff');
  assert.equal(temple32.worldScale, 'multi-room-dungeon');
  assert.equal(temple32.soundMix, 'music-driven-groove');
  assert.equal(temple32.uiDensity, 'minimal-corner-chips');

  const hospital32 = suggestMatrixFromPrompt(
    'busy metro hospital clinic tycoon with triage shift survival, medical triage chart, clinical urgent tone, clinic wing expansion, linear steady, compact arena scale, punchy sfx forward, and spreadsheet strategy rich',
  );
  assert.equal(hospital32.setting, 'busy-metro-hospital');
  assert.equal(hospital32.loop, 'triage-shift-survival');
  assert.equal(hospital32.hudStyle, 'medical-triage-chart');
  assert.equal(hospital32.tone, 'clinical-urgent');
  assert.equal(hospital32.metaProgression, 'clinic-wing-expansion');
  assert.equal(hospital32.progressionCurve, 'linear-steady');
  assert.equal(hospital32.worldScale, 'compact-arena');
  assert.equal(hospital32.soundMix, 'punchy-sfx-forward');
  assert.equal(hospital32.uiDensity, 'spreadsheet-strategy-rich');

  const dj32 = suggestMatrixFromPrompt(
    'music dj turntable with turntable scratch cue, multi lane perspective, dj crowd hype set, turntable breakbeat, dj mixer deck, swagger street style, club strobe magenta, record crate vinyls, flat skill pure, single screen board, and mobile thumb large',
  );
  assert.equal(dj32.play, 'turntable-scratch-cue');
  assert.equal(dj32.camera, 'multi-lane-perspective');
  assert.equal(dj32.loop, 'dj-crowd-hype-set');
  assert.equal(dj32.audio, 'turntable-breakbeat');
  assert.equal(dj32.hudStyle, 'dj-mixer-deck');
  assert.equal(dj32.tone, 'swagger-street-style');
  assert.equal(dj32.lightingMood, 'club-strobe-magenta');
  assert.equal(dj32.metaProgression, 'record-crate-vinyls');
  assert.equal(dj32.progressionCurve, 'flat-skill-pure');
  assert.equal(dj32.worldScale, 'single-screen-board');
  assert.equal(dj32.uiDensity, 'mobile-thumb-large');

  const harbor32 = suggestMatrixFromPrompt(
    'harbor ferry archipelago ferry boat harbor sim with accordion harbor waltz, ferry wake buoyancy, planetary archipelago, asmr tactile quiet, horizontal sidegrades, and accessibility large text',
  );
  assert.equal(harbor32.setting, 'harbor-ferry-archipelago');
  assert.equal(harbor32.audio, 'accordion-harbor-waltz');
  assert.equal(harbor32.physics, 'ferry-wake-buoyancy');
  assert.equal(harbor32.worldScale, 'planetary-archipelago');
  assert.equal(harbor32.soundMix, 'asmr-tactile-quiet');
  assert.equal(harbor32.progressionCurve, 'horizontal-sidegrades');
  assert.equal(harbor32.uiDensity, 'accessibility-large-text');

  const origami32 = suggestMatrixFromPrompt(
    'origami fold puzzle with origami crease fold, macro tabletop closeup, fold par blueprint, origami hinge fold, playful tactile, art nouveau filigree, balanced studio mix, and balanced arcade bar',
  );
  assert.equal(origami32.play, 'origami-crease-fold');
  assert.equal(origami32.camera, 'macro-tabletop-closeup');
  assert.equal(origami32.loop, 'fold-par-blueprint');
  assert.equal(origami32.physics, 'origami-hinge-fold');
  assert.equal(origami32.tone, 'playful-tactile');
  assert.equal(origami32.hudStyle, 'art-nouveau-filigree');
  assert.equal(origami32.soundMix, 'balanced-studio');
  assert.equal(origami32.uiDensity, 'balanced-arcade-bar');

  const archery32 = suggestMatrixFromPrompt(
    'ancient greece aegean archery wind range with bow draw wind aim, first person cockpit 3d, arrow wind ballistics, aegean sunset amber, diminishing mastery, open zone region, retro mono crunch, and tactical multi panel',
  );
  assert.equal(archery32.setting, 'ancient-greece-aegean');
  assert.equal(archery32.play, 'bow-draw-wind-aim');
  assert.equal(archery32.camera, 'first-person-cockpit-3d');
  assert.equal(archery32.physics, 'arrow-wind-ballistics');
  assert.equal(archery32.lightingMood, 'aegean-sunset-amber');
  assert.equal(archery32.progressionCurve, 'diminishing-mastery');
  assert.equal(archery32.worldScale, 'open-zone-region');
  assert.equal(archery32.soundMix, 'retro-mono-crunch');
  assert.equal(archery32.uiDensity, 'tactical-multi-panel');
  assert.notEqual(archery32.art, 'retro-crt');
  assert.notEqual(archery32.art, 'tactical-clean');

  const nordic32 = suggestMatrixFromPrompt(
    'nordic fjord longhouse with ethereal choir hymn, nordic fjord twilight, forensic case archive, forensics lab case, domino rigid cascade, rock paper scissors counter, scrolling corridor, atmospheric reverb bed, and zero chrome diegetic',
  );
  assert.equal(nordic32.setting, 'nordic-fjord-longhouse');
  assert.equal(nordic32.audio, 'ethereal-choir-hymn');
  assert.equal(nordic32.lightingMood, 'nordic-fjord-twilight');
  assert.equal(nordic32.metaProgression, 'forensic-case-archive');
  assert.equal(nordic32.loop, 'forensics-lab-case');
  assert.equal(nordic32.physics, 'domino-rigid-cascade');
  assert.equal(nordic32.progressionCurve, 'rock-paper-scissors-counter');
  assert.equal(nordic32.worldScale, 'scrolling-corridor');
  assert.equal(nordic32.soundMix, 'atmospheric-reverb-bed');
  assert.equal(nordic32.uiDensity, 'zero-chrome-diegetic');

  const persian32 = suggestMatrixFromPrompt(
    'persian palace courtyard with sitar mystic raga, exponential power fantasy, cosmic star sector, and streamer safe no music',
  );
  assert.equal(persian32.setting, 'persian-palace-courtyard');
  assert.equal(persian32.audio, 'sitar-mystic-raga');
  assert.equal(persian32.progressionCurve, 'exponential-power-fantasy');
  assert.equal(persian32.worldScale, 'cosmic-star-sector');
  assert.equal(persian32.soundMix, 'streamer-safe-no-music');

  assert.equal(suggestMatrixFromPrompt('seasonal prestige reset idle game').progressionCurve, 'seasonal-prestige-reset');
});

test('Phase 3 36-axis prompt rules resolve expanded Settings/Audio/HUD/Lighting/Meta and Axes 33-36 cleanly', () => {
  const dojo36 = suggestMatrixFromPrompt(
    'bamboo mountain dojo with shakuhachi zen, bamboo scroll strip, bamboo emerald mist, dojo belt mastery, reduced motion safe, organic nature water, procedural ik spring, and par stars 3-tier',
  );
  assert.equal(dojo36.setting, 'bamboo-mountain-dojo');
  assert.equal(dojo36.audio, 'shakuhachi-zen');
  assert.equal(dojo36.hudStyle, 'bamboo-scroll-strip');
  assert.equal(dojo36.lightingMood, 'bamboo-emerald-mist');
  assert.equal(dojo36.metaProgression, 'dojo-belt-mastery');
  assert.equal(dojo36.accessibilityPreset, 'reduced-motion-safe');
  assert.equal(dojo36.proceduralAudioFoley, 'organic-nature-water');
  assert.equal(dojo36.animationStyle, 'procedural-ik-spring');
  assert.equal(dojo36.scoringStructure, 'par-stars-3tier');

  const arcade36 = suggestMatrixFromPrompt(
    'neon arcade 1980s with acid 303 rave, arcade neon bezel, arcade blacklight uv, arcade cabinet trophies, zero flashing photosensitive, retro bitcrushed foley, snappy 2-frame pixel, and raw points highscore',
  );
  assert.equal(arcade36.setting, 'neon-arcade-1980s');
  assert.equal(arcade36.audio, 'acid-303-rave');
  assert.equal(arcade36.hudStyle, 'arcade-neon-bezel');
  assert.equal(arcade36.lightingMood, 'arcade-blacklight-uv');
  assert.equal(arcade36.metaProgression, 'arcade-cabinet-trophies');
  assert.equal(arcade36.accessibilityPreset, 'zero-flashing-photosensitive');
  assert.equal(arcade36.proceduralAudioFoley, 'retro-bitcrushed');
  assert.equal(arcade36.animationStyle, 'snappy-2frame-pixel');
  assert.equal(arcade36.scoringStructure, 'raw-points-highscore');

  const coast36 = suggestMatrixFromPrompt(
    'cozy lighthouse coast with kalimba lullaby, newspaper broadsheet, lighthouse beacon fog, lighthouse logbook, slow-mo assist, wood paper tabletop, stepped stopmotion 12fps, and cozy unscored sandbox',
  );
  assert.equal(coast36.setting, 'cozy-lighthouse-coast');
  assert.equal(coast36.audio, 'kalimba-lullaby');
  assert.equal(coast36.hudStyle, 'newspaper-broadsheet');
  assert.equal(coast36.lightingMood, 'lighthouse-beacon-fog');
  assert.equal(coast36.metaProgression, 'lighthouse-logbook');
  assert.equal(coast36.accessibilityPreset, 'slow-mo-assist');
  assert.equal(coast36.proceduralAudioFoley, 'wood-paper-tabletop');
  assert.equal(coast36.animationStyle, 'stepped-stopmotion-12fps');
  assert.equal(coast36.scoringStructure, 'cozy-unscored-sandbox');

  const ring36 = suggestMatrixFromPrompt(
    'orbital ring megastructure with celesta musicbox, hologram glass arc, celestial starlight, constellation star chart, audio captions visual, sci-fi laser synth, smooth 60fps, and completion percentage',
  );
  assert.equal(ring36.setting, 'orbital-ring-megastructure');
  assert.equal(ring36.audio, 'celesta-musicbox');
  assert.equal(ring36.hudStyle, 'hologram-glass-arc');
  assert.equal(ring36.lightingMood, 'celestial-starlight');
  assert.equal(ring36.metaProgression, 'constellation-star-chart');
  assert.equal(ring36.accessibilityPreset, 'audio-captions-visual');
  assert.equal(ring36.proceduralAudioFoley, 'sci-fi-laser-synth');
  assert.equal(ring36.animationStyle, 'smooth-60fps');
  assert.equal(ring36.scoringStructure, 'completion-percentage');

  const caldera36 = suggestMatrixFromPrompt(
    'volcanic obsidian caldera with industrial metal riff, high visibility large, metallic industrial foley, physics ragdoll pendulum, and survival time waves',
  );
  assert.equal(caldera36.setting, 'volcanic-obsidian-caldera');
  assert.equal(caldera36.audio, 'industrial-metal-riff');
  assert.equal(caldera36.accessibilityPreset, 'high-visibility-large');
  assert.equal(caldera36.proceduralAudioFoley, 'metallic-industrial');
  assert.equal(caldera36.animationStyle, 'physics-ragdoll-pendulum');
  assert.equal(caldera36.scoringStructure, 'survival-time-waves');

  const reef36 = suggestMatrixFromPrompt(
    'coral reef kingdom with colorblind assisted, orchestral resonant foley, squash stretch cartoon, and speedrun timer medal',
  );
  assert.equal(reef36.setting, 'coral-reef-kingdom');
  assert.equal(reef36.accessibilityPreset, 'colorblind-assisted');
  assert.equal(reef36.proceduralAudioFoley, 'orchestral-resonant');
  assert.equal(reef36.animationStyle, 'squash-stretch-cartoon');
  assert.equal(reef36.scoringStructure, 'speedrun-timer-medal');

  assert.equal(suggestMatrixFromPrompt('one-hand assist puzzle with arcade crisp foley, card flip slide tween, and story endings collected').accessibilityPreset, 'one-hand-assist');
  assert.equal(suggestMatrixFromPrompt('one-hand assist puzzle with arcade crisp foley, card flip slide tween, and story endings collected').proceduralAudioFoley, 'arcade-crisp');
  assert.equal(suggestMatrixFromPrompt('one-hand assist puzzle with arcade crisp foley, card flip slide tween, and story endings collected').animationStyle, 'card-flip-slide-tween');
  assert.equal(suggestMatrixFromPrompt('one-hand assist puzzle with arcade crisp foley, card flip slide tween, and story endings collected').scoringStructure, 'story-endings-collected');
  assert.equal(suggestMatrixFromPrompt('standard a11y preset with minimal fade cut and elo rank ladder').accessibilityPreset, 'standard');
  assert.equal(suggestMatrixFromPrompt('standard a11y preset with minimal fade cut and elo rank ladder').animationStyle, 'minimal-fade-cut');
  assert.equal(suggestMatrixFromPrompt('standard a11y preset with minimal fade cut and elo rank ladder').scoringStructure, 'elo-rank-ladder');
});

test('multilingual (ZH/JA/KO/ES), colloquial English bridges, and QA-45 lookahead fixes compose cleanly', () => {
  const zh = suggestMatrixFromPrompt('水墨画风格的横版跳跃肉鸽，单手点击，色盲友好，无闪烁，竖屏');
  assert.equal(zh.art, 'sumi-e-wash');
  assert.equal(zh.genre, 'platformer-metroidvania');
  assert.equal(zh.loop, 'roguelike-run');
  assert.equal(zh.controlScheme, 'one-hand-tap');
  assert.equal(zh.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(zh.accessibilityPreset, 'zero-flashing-photosensitive');
  assert.equal(zh.orientation, 'portrait');
  assert.equal(composeGameBlueprint(zh).warnings.length, 0);

  const ja = suggestMatrixFromPrompt('ドット絵のローグライクカードゲーム、ターン制');
  assert.deepEqual([ja.art, ja.genre, ja.loop, ja.play], ['pixel-16bit', 'card-deckbuilder', 'roguelike-run', 'turn-based']);

  const ko = suggestMatrixFromPrompt('도트 로그라이크 카드 게임 턴제 세로 화면');
  assert.deepEqual([ko.art, ko.genre, ko.play, ko.orientation], ['pixel-16bit', 'card-deckbuilder', 'turn-based', 'portrait']);

  const es = suggestMatrixFromPrompt('juego de cartas estilo pergamino con ritmo relajante y sin perder');
  assert.deepEqual([es.genre, es.art, es.pacing, es.failStateStyle], ['card-deckbuilder', 'hand-painted-parchment', 'zen-meditative', 'no-fail-cozy']);

  const en = suggestMatrixFromPrompt('relaxing hand-brushed ink game with zero stress, big readable text, and no flashing');
  assert.deepEqual([en.art, en.failStateStyle, en.uiDensity, en.accessibilityPreset], ['sumi-e-wash', 'no-fail-cozy', 'accessibility-large-text', 'zero-flashing-photosensitive']);

  // QA-45 edge-case fixes & cross-axis art lookahead guards
  assert.equal(suggestMatrixFromPrompt('speedrun medal scoring').scoringStructure, 'speedrun-timer-medal');
  assert.equal(suggestMatrixFromPrompt('archery range').genre, 'archery-wind-range');
  const foley = suggestMatrixFromPrompt('wood paper tabletop foley with retro bitcrushed foley, bamboo scroll strip, industrial metal riff, snappy pixel anim, and cartoon anim');
  assert.equal(foley.proceduralAudioFoley, 'wood-paper-tabletop');
  assert.equal(foley.art, undefined);
});
