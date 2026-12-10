import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';

import {
  ART_STYLE_IDS,
  ART_STYLE_RECIPES,
  getArtStyleRecipe,
  isArtStyleId,
  resolveArtThemeOverrides,
} from './art-recipes.ts';
import {
  CAMERA_STYLE_IDS,
  CAMERA_STYLE_RECIPES,
  GENRE_IDS,
  GENRE_RECIPES,
  PLAY_STYLE_IDS,
  PLAY_STYLE_RECIPES,
  VIEWPORT_ORIENTATIONS,
  isCameraStyleId,
  isGenreId,
  isPlayStyleId,
  isViewportOrientation,
} from './genre-catalog.ts';
import { composeGameBlueprint, listMatrixAxes } from './matrix.ts';
import { suggestMatrixFromPrompt } from './matrix-prompt.ts';
import { getPalette2DForArtStyle } from '../render2d/palettes.ts';
import { applyArtStyle3D, getPreset3DConfigForArtStyle, PRESET_RIG_NAME } from '../render3d/presets3d.ts';

test('catalog cardinalities, uniqueness, type guards, and listMatrixAxes match', () => {
  assert.equal(ART_STYLE_IDS.length, 24);
  assert.equal(new Set(ART_STYLE_IDS).size, 24);
  assert.equal(GENRE_IDS.length, 30);
  assert.equal(new Set(GENRE_IDS).size, 30);
  assert.equal(PLAY_STYLE_IDS.length, 14);
  assert.equal(new Set(PLAY_STYLE_IDS).size, 14);
  assert.equal(CAMERA_STYLE_IDS.length, 10);
  assert.equal(new Set(CAMERA_STYLE_IDS).size, 10);
  assert.equal(VIEWPORT_ORIENTATIONS.length, 3);

  const axes = listMatrixAxes();
  assert.deepEqual(axes.artStyles, ART_STYLE_IDS);
  assert.deepEqual(axes.genres, GENRE_IDS);
  assert.deepEqual(axes.playStyles, PLAY_STYLE_IDS);
  assert.deepEqual(axes.cameraStyles, CAMERA_STYLE_IDS);
  assert.deepEqual(axes.orientations, VIEWPORT_ORIENTATIONS);
  assert.deepEqual(axes.renderModes, ['2d', '3d', 'canvas2d', 'custom']);

  for (const id of ART_STYLE_IDS) {
    assert.equal(isArtStyleId(id), true);
    assert.equal(ART_STYLE_RECIPES[id].id, id);
    assert.ok(ART_STYLE_RECIPES[id].label.length > 0);
  }
  assert.equal(isArtStyleId('not-a-style'), false);
  assert.equal(isArtStyleId(undefined), false);
  assert.equal(getArtStyleRecipe('not-a-style').id, 'custom');

  for (const id of PLAY_STYLE_IDS) {
    assert.equal(isPlayStyleId(id), true);
    assert.equal(PLAY_STYLE_RECIPES[id].id, id);
    assert.ok(PLAY_STYLE_RECIPES[id].inputs.length > 0);
  }
  assert.equal(isPlayStyleId('nope'), false);

  for (const id of CAMERA_STYLE_IDS) {
    assert.equal(isCameraStyleId(id), true);
    assert.equal(CAMERA_STYLE_RECIPES[id].id, id);
    assert.ok(CAMERA_STYLE_RECIPES[id].recommendedModes.length > 0);
  }
  assert.equal(isCameraStyleId('nope'), false);

  for (const id of VIEWPORT_ORIENTATIONS) {
    assert.equal(isViewportOrientation(id), true);
  }
  assert.equal(isViewportOrientation('diagonal'), false);

  for (const id of GENRE_IDS) {
    assert.equal(isGenreId(id), true);
    const g = GENRE_RECIPES[id];
    assert.equal(g.id, id);
    assert.equal(isArtStyleId(g.defaultArtStyle), true);
    assert.equal(isPlayStyleId(g.defaultPlayStyle), true);
    assert.equal(isCameraStyleId(g.defaultCamera), true);
    assert.equal(isViewportOrientation(g.defaultOrientation), true);
    assert.ok(g.playbook.startsWith('docs/'));
    assert.ok(g.enginePrimitives.length > 0);
  }
  assert.equal(isGenreId('unknown-genre'), false);
});

test('all 24 art styles enforce studio bloom rubric bounds across recipes, 2D palettes, and 3D presets', () => {
  for (const id of ART_STYLE_IDS) {
    const recipe = ART_STYLE_RECIPES[id];
    assert.ok(recipe.bloomStrength >= 0 && recipe.bloomStrength <= 0.26, `${id} bloomStrength out of bounds: ${recipe.bloomStrength}`);
    if (recipe.bloomStrength > 0) {
      assert.ok(recipe.bloomThreshold >= 0.88 && recipe.bloomThreshold <= 1.0, `${id} bloomThreshold out of bounds: ${recipe.bloomThreshold}`);
    }

    const pal2d = getPalette2DForArtStyle(id);
    assert.equal(pal2d.id, recipe.basePreset);
    assert.equal(pal2d.gridAlpha, 0);
    assert.ok(pal2d.bloomIntensity >= 0 && pal2d.bloomIntensity <= 0.26, `${id} 2D bloomIntensity out of bounds`);
    assert.ok(pal2d.bloomThreshold >= 0.88 && pal2d.bloomThreshold <= 1.0, `${id} 2D bloomThreshold out of bounds`);

    const cfg3d = getPreset3DConfigForArtStyle(id);
    assert.ok(cfg3d.bloomStrength >= 0 && cfg3d.bloomStrength <= 0.26, `${id} 3D bloomStrength out of bounds`);
    assert.ok(cfg3d.bloomThreshold >= 0.88 && cfg3d.bloomThreshold <= 1.0, `${id} 3D bloomThreshold out of bounds`);
  }
});

test('resolveArtThemeOverrides merges art tokens and explicit overrides without mutating recipes', () => {
  assert.equal(resolveArtThemeOverrides(undefined, undefined), undefined);
  const merged = resolveArtThemeOverrides('hand-painted-parchment', { accent: '#123456' });
  assert.ok(merged);
  assert.equal(merged.accent, '#123456');
  assert.equal(merged.fg, '#2b2016');
  assert.equal(ART_STYLE_RECIPES['hand-painted-parchment'].themeOverrides.accent, '#9b2c2c');
});

test('applyArtStyle3D mounts themed lighting rig and returns merged Preset3DConfig', () => {
  const scene = new THREE.Scene();
  const cfg = applyArtStyle3D(scene, 'dark-gothic', { ground: false, horizon: false });
  assert.equal(cfg.bgHex, 0x130e1d);
  assert.equal(cfg.bloomStrength, 0.14);
  assert.equal(cfg.bloomThreshold, 0.92);
  assert.ok(scene.getObjectByName(PRESET_RIG_NAME));
});

test('composeGameBlueprint: pixel platformer', () => {
  const bp = composeGameBlueprint({ genre: 'platformer-metroidvania', art: 'pixel-16bit' });
  assert.equal(bp.genre, 'platformer-metroidvania');
  assert.equal(bp.genreProfile, 'platformer');
  assert.equal(bp.art, 'pixel-16bit');
  assert.equal(bp.play, 'precision-platformer');
  assert.equal(bp.camera, 'side-view');
  assert.equal(bp.mode, 'canvas2d');
  assert.equal(bp.preset, 'custom');
  assert.equal(bp.archetype, 'action');
  assert.equal(bp.templateName, 'starter-canvas2d');
  assert.equal(bp.orientation, 'landscape');
  assert.deepEqual(bp.viewport, { width: 1280, height: 720, orientation: 'landscape' });
  assert.equal(bp.trackPlayerStuck, true);
  assert.equal(bp.pointerLock, false);
  assert.deepEqual(bp.craftTargets, {
    minFocalPx: 64,
    minDepthLayers: 5,
    bloomStrength: 0,
    bloomThreshold: 1.0,
    pixelArt: true,
  });
  assert.ok(bp.enginePrimitives.includes('CharacterMover2D'));
  assert.equal(bp.enginePrimitives.length, new Set(bp.enginePrimitives).size);

  const webgl2 = composeGameBlueprint({ genre: 'platformer-metroidvania', art: 'pixel-16bit', mode: '2d' });
  assert.equal(webgl2.mode, '2d');
  assert.equal(webgl2.templateName, 'starter-2d');
});

test('composeGameBlueprint: parchment deckbuilder', () => {
  const bp = composeGameBlueprint({ genre: 'card-deckbuilder' });
  assert.equal(bp.art, 'hand-painted-parchment');
  assert.equal(bp.play, 'drag-and-drop');
  assert.equal(bp.camera, 'fixed-board');
  assert.equal(bp.mode, 'canvas2d');
  assert.equal(bp.genreProfile, 'pointer-puzzle');
  assert.equal(bp.archetype, 'pointer');
  assert.equal(bp.templateName, 'starter-canvas2d');
  assert.equal(bp.touchLayout, 'tap-only');
  assert.equal(bp.trackPlayerStuck, false);
  assert.equal(bp.craftTargets.bloomStrength, 0);
  assert.equal(bp.craftTargets.minFocalPx, 36);
  assert.equal(bp.craftTargets.minDepthLayers, 3);
  assert.equal(bp.themeOverrides.fg, '#2b2016');
  assert.equal(bp.playbook, 'docs/genres/card-deckbuilder.md');
  assert.ok(bp.enginePrimitives.includes('createDeck'));
});

test('composeGameBlueprint: dark-gothic 3D FPS and first-person-look camera promotion', () => {
  const bp = composeGameBlueprint({ genre: 'fps-tps-shooter', art: 'dark-gothic' });
  assert.equal(bp.play, 'first-person-look');
  assert.equal(bp.camera, 'first-person');
  assert.equal(bp.mode, '3d');
  assert.equal(bp.preset, 'custom');
  assert.equal(bp.archetype, 'action');
  assert.equal(bp.templateName, 'starter-3d');
  assert.equal(bp.pointerLock, true);
  assert.equal(bp.trackPlayerStuck, true);
  assert.equal(bp.craftTargets.bloomStrength, 0.14);
  assert.equal(bp.craftTargets.bloomThreshold, 0.92);
  assert.ok(bp.enginePrimitives.includes('createStage3D'));
  assert.ok(bp.enginePrimitives.includes('raycastAABB3D'));

  const promoted = composeGameBlueprint({ genre: 'horror-stealth', play: 'first-person-look' });
  assert.equal(promoted.camera, 'first-person');
  assert.equal(promoted.mode, '3d');
  assert.equal(promoted.pointerLock, true);
  assert.equal(promoted.templateName, 'starter-3d');
});

test('composeGameBlueprint: vertical bullet-hell portrait', () => {
  const bp = composeGameBlueprint({ genre: 'shmup-bullet-hell' });
  assert.equal(bp.art, 'synthwave-vapor');
  assert.equal(bp.preset, 'neon-cyber');
  assert.equal(bp.camera, 'vertical-scroll');
  assert.equal(bp.mode, '2d');
  assert.equal(bp.orientation, 'portrait');
  assert.deepEqual(bp.viewport, { width: 720, height: 1280, orientation: 'portrait' });
  assert.equal(bp.templateName, 'starter-2d');
  assert.equal(bp.musicMood, 'synthwave-pulse');
  assert.equal(bp.trackPlayerStuck, true);
});

test('composeGameBlueprint: ink-cel SRPG', () => {
  const bp = composeGameBlueprint({ genre: 'tactical-srpg', art: 'ink-cel-manga' });
  assert.equal(bp.genreProfile, 'tactical-strategy');
  assert.equal(bp.play, 'turn-based');
  assert.equal(bp.camera, 'isometric');
  assert.equal(bp.mode, 'canvas2d');
  assert.equal(bp.archetype, 'pointer');
  assert.equal(bp.templateName, 'starter-canvas2d');
  assert.equal(bp.trackPlayerStuck, false);
  assert.equal(bp.craftTargets.bloomStrength, 0);
  assert.ok(bp.enginePrimitives.includes('createTurnQueue'));
  assert.ok(bp.enginePrimitives.includes('findPathHex'));
});

test('composeGameBlueprint: cozy pastel idle', () => {
  const bp = composeGameBlueprint({ genre: 'tycoon-idle' });
  assert.equal(bp.art, 'cozy-pastel');
  assert.equal(bp.preset, 'sunny-stylized');
  assert.equal(bp.play, 'idle-incremental');
  assert.equal(bp.mode, 'canvas2d');
  assert.equal(bp.archetype, 'pointer');
  assert.equal(bp.templateName, 'starter-canvas2d');
  assert.equal(bp.touchLayout, 'tap-only');
  assert.equal(bp.trackPlayerStuck, false);
  assert.equal(bp.craftTargets.bloomStrength, 0);
  assert.ok(bp.enginePrimitives.includes('createSaveStore'));
});

test('composeGameBlueprint: legacy --mode 2d, --archetype pointer, and --archetype blank compatibility', () => {
  const legacy2d = composeGameBlueprint({ mode: '2d' });
  assert.equal(legacy2d.genre, 'action-survivor');
  assert.equal(legacy2d.mode, '2d');
  assert.equal(legacy2d.art, 'neon-cyber');
  assert.equal(legacy2d.preset, 'neon-cyber');
  assert.equal(legacy2d.archetype, 'action');
  assert.equal(legacy2d.templateName, 'starter-2d');
  assert.deepEqual(legacy2d.viewport, { width: 1280, height: 720, orientation: 'landscape' });

  const legacyPreset = composeGameBlueprint({ mode: '2d', preset: 'retro-crt' });
  assert.equal(legacyPreset.art, 'retro-crt');
  assert.equal(legacyPreset.preset, 'retro-crt');
  assert.equal(legacyPreset.craftTargets.pixelArt, true);

  const legacyPointer = composeGameBlueprint({ archetype: 'pointer' });
  assert.equal(legacyPointer.genre, 'puzzle-match-logic');
  assert.equal(legacyPointer.art, 'custom');
  assert.equal(legacyPointer.mode, 'canvas2d');
  assert.equal(legacyPointer.archetype, 'pointer');
  assert.equal(legacyPointer.templateName, 'starter-canvas2d');
  assert.equal(legacyPointer.trackPlayerStuck, false);

  const legacyBlank = composeGameBlueprint({ archetype: 'blank' });
  assert.equal(legacyBlank.genre, 'custom');
  assert.equal(legacyBlank.art, 'custom');
  assert.equal(legacyBlank.mode, 'canvas2d');
  assert.equal(legacyBlank.musicMood, 'none');
  assert.equal(legacyBlank.archetype, 'blank');
  assert.equal(legacyBlank.templateName, 'starter-blank');
  assert.equal(legacyBlank.trackPlayerStuck, false);

  const customBlank = composeGameBlueprint({ mode: 'custom', profile: 'custom' });
  assert.equal(customBlank.genre, 'custom');
  assert.equal(customBlank.archetype, 'blank');
  assert.equal(customBlank.templateName, 'starter-blank');
});

test('composeGameBlueprint: profile inference, explicit overrides, and determinism', () => {
  assert.equal(composeGameBlueprint({ profile: 'platformer' }).genre, 'platformer-metroidvania');
  assert.equal(composeGameBlueprint({ profile: 'tactical-strategy' }).genre, 'tower-defense');
  assert.equal(composeGameBlueprint({ profile: 'physics-builder' }).genre, 'physics-contraption');
  assert.equal(composeGameBlueprint({ profile: 'narrative-rpg' }).genre, 'topdown-rpg-roguelike');

  const input = {
    genre: 'rhythm-music' as const,
    art: 'noir-monochrome' as const,
    orientation: 'landscape' as const,
    genreLabel: '  Jazz Beat  ',
    themeOverrides: { accent: '#ff00ff' },
  };
  const a = composeGameBlueprint(input);
  const b = composeGameBlueprint(input);
  assert.deepEqual(a, b);
  assert.equal(a.genreLabel, 'Jazz Beat');
  assert.equal(a.tickRate, 120);
  assert.equal(a.orientation, 'landscape');
  assert.deepEqual(a.viewport, { width: 1280, height: 720, orientation: 'landscape' });
  assert.equal(a.themeOverrides.accent, '#ff00ff');
  assert.equal(a.themeOverrides.fg, '#f3f4f6');
});

test('10-axis expansion: setting, progression loop, audio soundscape, physics model, and player mode compose cleanly', () => {
  const axes = listMatrixAxes();
  assert.equal(axes.settings.length, 16);
  assert.equal(axes.loopStyles.length, 11);
  assert.equal(axes.audioStyles.length, 11);
  assert.equal(axes.physicsModels.length, 12);
  assert.equal(axes.playerModes.length, 7);

  // Setting cascades default art style when --art is omitted, and audio overrides musicMood
  const eldritch = composeGameBlueprint({
    genre: 'tactical-srpg',
    setting: 'horror-eldritch',
    loop: 'roguelike-run',
    audio: 'dark-ambient',
    physics: 'hex-tactical',
    players: 'local-hotseat',
  });
  assert.equal(eldritch.setting, 'horror-eldritch');
  assert.equal(eldritch.art, 'noir-monochrome');
  assert.equal(eldritch.loop, 'roguelike-run');
  assert.equal(eldritch.audio, 'dark-ambient');
  assert.equal(eldritch.musicMood, 'tactical-ambient');
  assert.equal(eldritch.physics, 'hex-tactical');
  assert.equal(eldritch.players, 'local-hotseat');
  assert.equal(eldritch.recipes.players.supportsMultiplayer, true);
  assert.ok(eldritch.enginePrimitives.includes('findPathHex'));
  assert.ok(eldritch.enginePrimitives.includes('createSaveStore'));

  // Smart inference for all 5 extended axes when only genre is given
  const deck = composeGameBlueprint({ genre: 'card-deckbuilder' });
  assert.equal(deck.setting, 'high-fantasy');
  assert.equal(deck.loop, 'roguelike-run');
  assert.equal(deck.audio, 'acoustic-tabletop');
  assert.equal(deck.physics, 'card-rule-engine');
  assert.equal(deck.players, 'solo-campaign');
  assert.ok(deck.recipes.audio.sfxPalette.includes('cardFlip'));

  // Every single one of the 30 genres must map to an existing playbook file on disk
  const repoRoot = path.resolve(import.meta.dirname, '..', '..');
  for (const id of GENRE_IDS) {
    const pb = GENRE_RECIPES[id].playbook;
    const abs = path.join(repoRoot, pb);
    assert.equal(fs.existsSync(abs), true, `Genre "${id}" playbook not found on disk: ${pb}`);
  }

  // Verify the 4 newest genres compose cleanly from prompt & direct ID
  const ab = composeGameBlueprint(suggestMatrixFromPrompt('sci-fi auto-battler with cockpit hud'));
  assert.equal(ab.genre, 'auto-battler');
  assert.equal(ab.hudStyle, 'cockpit-mfd');
  const det = composeGameBlueprint(suggestMatrixFromPrompt('noir mystery detective clue board'));
  assert.equal(det.genre, 'mystery-detective');
  assert.equal(det.art, 'noir-monochrome');
  const pin = composeGameBlueprint(suggestMatrixFromPrompt('retro pinball brick breaker'));
  assert.equal(pin.genre, 'arcade-pinball-breaker');
  assert.equal(pin.physics, 'rigid-bounce');
  assert.equal(pin.orientation, 'portrait');
  assert.equal(suggestMatrixFromPrompt('ukiyo woodblock samurai brawler').art, 'ukiyo-woodblock');
  assert.equal(suggestMatrixFromPrompt('papercraft origami cozy puzzle').art, 'papercraft-origami');
  assert.equal(suggestMatrixFromPrompt('stained glass cathedral deckbuilder').art, 'stained-glass');
});

test('14-axis expansion: difficulty, worldGen, hudStyle, tone, warnings, and suggestMatrixFromPrompt', () => {
  const axes = listMatrixAxes();
  assert.equal(axes.difficultyCurves.length, 7);
  assert.equal(axes.worldGens.length, 8);
  assert.equal(axes.hudStyles.length, 9);
  assert.equal(axes.tones.length, 8);

  const suggested = suggestMatrixFromPrompt(
    'Create a dark gothic turn-based hex eldritch roguelike card deckbuilder with dark ambient audio, branching map, parchment hud, and melancholic poetic tone',
  );
  assert.equal(suggested.art, 'dark-gothic');
  assert.equal(suggested.genre, 'card-deckbuilder');
  assert.equal(suggested.play, 'turn-based');
  assert.equal(suggested.setting, 'horror-eldritch');
  assert.equal(suggested.loop, 'roguelike-run');
  assert.equal(suggested.audio, 'dark-ambient');
  assert.equal(suggested.physics, 'hex-tactical');
  assert.equal(suggested.worldGen, 'branching-nodes');
  assert.equal(suggested.hudStyle, 'parchment-ribbon');
  assert.equal(suggested.tone, 'melancholic-poetic');

  const bp = composeGameBlueprint(suggested);
  assert.equal(bp.difficulty, 'steady-ramp');
  assert.equal(bp.worldGen, 'branching-nodes');
  assert.equal(bp.hudStyle, 'parchment-ribbon');
  assert.equal(bp.tone, 'melancholic-poetic');
  assert.equal(bp.recipes.tone.juiceScale, 0.65);
  assert.equal(bp.warnings.length, 0);

  // Smart inference of hudStyle & tone when omitted
  const portraitCozy = composeGameBlueprint(suggestMatrixFromPrompt('cozy pastel portrait match-3 puzzle with diegetic hud'));
  assert.equal(portraitCozy.art, 'cozy-pastel');
  assert.equal(portraitCozy.genre, 'puzzle-match-logic');
  assert.equal(portraitCozy.orientation, 'portrait');
  assert.equal(portraitCozy.difficulty, 'relaxed-cozy');
  assert.equal(portraitCozy.hudStyle, 'diegetic-world');
  assert.equal(portraitCozy.tone, 'cozy-wholesome');
  assert.equal(portraitCozy.recipes.difficulty.allowUndo, true);

  const cockpitSim = composeGameBlueprint({ genre: 'flight-space-sim' });
  assert.equal(cockpitSim.hudStyle, 'cockpit-mfd');
  assert.equal(cockpitSim.recipes.hudStyle.id, 'cockpit-mfd');

  // Cross-axis mismatch emits helpful warnings without throwing
  const warned = composeGameBlueprint({ camera: 'first-person', mode: 'canvas2d', art: 'pixel-8bit' });
  assert.ok(warned.warnings.some((w) => w.includes('first-person')));
  const pixel3d = composeGameBlueprint({ art: 'pixel-8bit', mode: '3d', play: 'turn-based', physics: 'flight-6dof' });
  assert.ok(pixel3d.warnings.some((w) => w.includes('pixel-8bit')));
  assert.ok(pixel3d.warnings.some((w) => w.includes('flight-6dof')));
  const oddCombos = composeGameBlueprint({
    genre: 'rhythm-music', audio: 'silent-tactile', loop: 'wave-survival',
    difficulty: 'sandbox-peaceful', mode: '3d', art: 'orbital-hdr', hudStyle: 'pixel-frame',
  });
  assert.ok(oddCombos.warnings.some((w) => w.includes('silent-tactile')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('sandbox-peaceful')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('pixel-frame')));
});
