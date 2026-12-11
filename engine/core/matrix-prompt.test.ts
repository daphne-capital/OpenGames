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
});

test('cross-axis cohesion warnings catch all 14 incompatible combinations including Axes 17-24', () => {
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
});
