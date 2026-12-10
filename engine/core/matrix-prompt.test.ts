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

test('full 20-axis prompt composition resolves cleanly with zero warnings', () => {
  const full20 = suggestMatrixFromPrompt(
    'Create a dark gothic turn-based hex eldritch roguelike card deckbuilder with dark ambient audio, branching map, parchment hud, melancholic poetic tone, moonlit lighting, meta currency upgrade shop, contemplative pacing, mouse-only tactical controls, okabe-ito colorblind-safe palette, and permadeath run',
  );
  assert.equal(full20.art, 'dark-gothic');
  assert.equal(full20.genre, 'card-deckbuilder');
  assert.equal(full20.play, 'turn-based');
  assert.equal(full20.setting, 'horror-eldritch');
  assert.equal(full20.loop, 'roguelike-run');
  assert.equal(full20.audio, 'dark-ambient');
  assert.equal(full20.physics, 'hex-tactical');
  assert.equal(full20.worldGen, 'branching-nodes');
  assert.equal(full20.hudStyle, 'parchment-ribbon');
  assert.equal(full20.tone, 'melancholic-poetic');
  assert.equal(full20.lightingMood, 'moonlit-silver');
  assert.equal(full20.metaProgression, 'meta-currency-shop');
  assert.equal(full20.pacing, 'contemplative-turn');
  assert.equal(full20.controlScheme, 'mouse-only-tactical');
  assert.equal(full20.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(full20.failStateStyle, 'permadeath-run');

  const bp20 = composeGameBlueprint(full20);
  assert.equal(bp20.lightingMood, 'moonlit-silver');
  assert.equal(bp20.metaProgression, 'meta-currency-shop');
  assert.equal(bp20.pacing, 'contemplative-turn');
  assert.equal(bp20.controlScheme, 'mouse-only-tactical');
  assert.equal(bp20.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(bp20.failStateStyle, 'permadeath-run');
  assert.equal(bp20.recipes.tone.juiceScale, 0.65);
  assert.equal(bp20.warnings.length, 0);
});

test('all 11 new art styles and existing art styles resolve cleanly without overlap collisions', () => {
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

  // Existing styles preserved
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

test('all 12 new genres and surgical overlap trims resolve cleanly', () => {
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

  // Existing genre prompts still match accurately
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

test('expanded Axes 3-20 prompt rules and surgical trims (egyptian, celtic, bittersweet)', () => {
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
});

test('cross-axis cohesion warnings catch all 11 incompatible combinations including Axes 17-20', () => {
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
  });
  assert.ok(oddCombos.warnings.some((w) => w.includes('silent-tactile')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('sandbox-peaceful')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('pixel-frame')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('rhythm-locked')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('ironman-hardcore')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('typing-keyboard')));

  const cozyPunishing = composeGameBlueprint({
    difficulty: 'punishing-precision',
    failStateStyle: 'no-fail-cozy',
  });
  assert.ok(cozyPunishing.warnings.some((w) => w.includes('no-fail-cozy')));
});
