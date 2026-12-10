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
import {
  AUDIO_STYLE_IDS,
  AUDIO_STYLE_RECIPES,
  DIFFICULTY_CURVE_IDS,
  HUD_STYLE_IDS,
  LIGHTING_MOOD_IDS,
  LIGHTING_MOOD_RECIPES,
  LOOP_STYLE_IDS,
  META_PROGRESSION_IDS,
  META_PROGRESSION_RECIPES,
  PHYSICS_MODEL_IDS,
  PHYSICS_MODEL_RECIPES,
  PLAYER_MODE_IDS,
  SETTING_IDS,
  SETTING_RECIPES,
  TONE_IDS,
  TONE_RECIPES,
  WORLD_GEN_IDS,
  getLightingMoodRecipe,
  getMetaProgressionRecipe,
  isLightingMoodId,
  isMetaProgressionId,
} from './matrix-axes.ts';
import {
  getRuntimeAudioStyle,
  getRuntimeLightingMood,
  getRuntimeMetaDefaults,
  getRuntimeToneScale,
  isAudioStyleId,
  isHudStyleId,
  isToneId,
} from './runtime-recipes.ts';
import { composeGameBlueprint, listMatrixAxes } from './matrix.ts';
import { suggestMatrixFromPrompt } from './matrix-prompt.ts';
import { getPalette2DForArtStyle } from '../render2d/palettes.ts';
import { applyArtStyle3D, getPreset3DConfigForArtStyle, PRESET_RIG_NAME } from '../render3d/presets3d.ts';

test('catalog cardinalities, uniqueness, type guards, and listMatrixAxes match across all 16 axes', () => {
  assert.equal(ART_STYLE_IDS.length, 39);
  assert.equal(new Set(ART_STYLE_IDS).size, 39);
  assert.equal(GENRE_IDS.length, 44);
  assert.equal(new Set(GENRE_IDS).size, 44);
  assert.equal(PLAY_STYLE_IDS.length, 19);
  assert.equal(new Set(PLAY_STYLE_IDS).size, 19);
  assert.equal(CAMERA_STYLE_IDS.length, 15);
  assert.equal(new Set(CAMERA_STYLE_IDS).size, 15);
  assert.equal(SETTING_IDS.length, 22);
  assert.equal(new Set(SETTING_IDS).size, 22);
  assert.equal(LOOP_STYLE_IDS.length, 16);
  assert.equal(new Set(LOOP_STYLE_IDS).size, 16);
  assert.equal(AUDIO_STYLE_IDS.length, 17);
  assert.equal(new Set(AUDIO_STYLE_IDS).size, 17);
  assert.equal(PHYSICS_MODEL_IDS.length, 18);
  assert.equal(new Set(PHYSICS_MODEL_IDS).size, 18);
  assert.equal(PLAYER_MODE_IDS.length, 10);
  assert.equal(new Set(PLAYER_MODE_IDS).size, 10);
  assert.equal(DIFFICULTY_CURVE_IDS.length, 9);
  assert.equal(new Set(DIFFICULTY_CURVE_IDS).size, 9);
  assert.equal(WORLD_GEN_IDS.length, 11);
  assert.equal(new Set(WORLD_GEN_IDS).size, 11);
  assert.equal(HUD_STYLE_IDS.length, 14);
  assert.equal(new Set(HUD_STYLE_IDS).size, 14);
  assert.equal(TONE_IDS.length, 11);
  assert.equal(new Set(TONE_IDS).size, 11);
  assert.equal(LIGHTING_MOOD_IDS.length, 12);
  assert.equal(new Set(LIGHTING_MOOD_IDS).size, 12);
  assert.equal(META_PROGRESSION_IDS.length, 9);
  assert.equal(new Set(META_PROGRESSION_IDS).size, 9);
  assert.equal(VIEWPORT_ORIENTATIONS.length, 3);

  const axes = listMatrixAxes();
  assert.deepEqual(axes.artStyles, ART_STYLE_IDS);
  assert.deepEqual(axes.genres, GENRE_IDS);
  assert.deepEqual(axes.playStyles, PLAY_STYLE_IDS);
  assert.deepEqual(axes.cameraStyles, CAMERA_STYLE_IDS);
  assert.deepEqual(axes.settings, SETTING_IDS);
  assert.deepEqual(axes.loopStyles, LOOP_STYLE_IDS);
  assert.deepEqual(axes.audioStyles, AUDIO_STYLE_IDS);
  assert.deepEqual(axes.physicsModels, PHYSICS_MODEL_IDS);
  assert.deepEqual(axes.playerModes, PLAYER_MODE_IDS);
  assert.deepEqual(axes.difficultyCurves, DIFFICULTY_CURVE_IDS);
  assert.deepEqual(axes.worldGens, WORLD_GEN_IDS);
  assert.deepEqual(axes.hudStyles, HUD_STYLE_IDS);
  assert.deepEqual(axes.tones, TONE_IDS);
  assert.deepEqual(axes.lightingMoods, LIGHTING_MOOD_IDS);
  assert.deepEqual(axes.metaProgressions, META_PROGRESSION_IDS);
  assert.deepEqual(axes.orientations, VIEWPORT_ORIENTATIONS);
  assert.deepEqual(axes.renderModes, ['2d', '3d', 'canvas2d', 'custom']);

  for (const id of ART_STYLE_IDS) {
    assert.equal(isArtStyleId(id), true);
    const r = ART_STYLE_RECIPES[id];
    assert.equal(r.id, id);
    assert.ok(r.label.length > 0);
    assert.ok(r.backdropPreset.length > 0);
    assert.ok(r.grainAmount >= 0 && r.grainAmount <= 0.5);
    assert.ok([0, 2, 4, 32].includes(r.ditherSteps));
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
    assert.equal(g.enginePrimitives.includes('overlapCircleCircle2D'), false, `Genre ${id} references removed overlapCircleCircle2D`);
  }
  for (const id of PHYSICS_MODEL_IDS) {
    assert.equal(
      PHYSICS_MODEL_RECIPES[id].primitives.includes('overlapCircleCircle2D'),
      false,
      `Physics ${id} references removed overlapCircleCircle2D`,
    );
  }
  assert.equal(isGenreId('unknown-genre'), false);
});

test('all 39 art styles enforce studio bloom rubric bounds and fixed surface/terrain/pbr mappings', () => {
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

  // Verify fixed art & setting mappings
  assert.equal(ART_STYLE_RECIPES['hand-painted-parchment'].terrain2dKind, 'paper-grain');
  assert.equal(ART_STYLE_RECIPES['hand-painted-parchment'].pbrGroundKind, 'terracotta-clay');
  assert.equal(ART_STYLE_RECIPES['lowpoly-clay'].pbrGroundKind, 'terracotta-clay');
  assert.equal(ART_STYLE_RECIPES['minimalist-bauhaus'].terrain2dKind, 'blueprint-grid');
  assert.equal(ART_STYLE_RECIPES['minimalist-bauhaus'].pbrGroundKind, 'drafting-grid');
  assert.equal(ART_STYLE_RECIPES['ink-cel-manga'].terrain2dKind, 'halftone-paper');
  assert.equal(ART_STYLE_RECIPES['ink-cel-manga'].pbrGroundKind, 'terracotta-clay');
  assert.equal(SETTING_RECIPES['underwater-abyss'].defaultArtStyle, 'bioluminescent-abyss');
  assert.equal(SETTING_RECIPES['steampunk-clockwork'].defaultArtStyle, 'steampunk-brass');
});

test('runtime-recipes helpers stay in sync with matrix-axes recipes', () => {
  for (const id of AUDIO_STYLE_IDS) {
    assert.equal(isAudioStyleId(id), true);
    const rt = getRuntimeAudioStyle(id);
    const full = AUDIO_STYLE_RECIPES[id];
    assert.equal(rt.musicMood, full.musicMood);
    assert.equal(rt.bpm, full.bpm);
    assert.equal(rt.timbre, full.timbre);
    assert.deepEqual(rt.scaleHz, full.scaleHz);
  }
  for (const id of TONE_IDS) {
    assert.equal(isToneId(id), true);
    assert.equal(getRuntimeToneScale(id), TONE_RECIPES[id].juiceScale);
  }
  for (const id of HUD_STYLE_IDS) {
    assert.equal(isHudStyleId(id), true);
  }
  for (const id of LIGHTING_MOOD_IDS) {
    assert.equal(isLightingMoodId(id), true);
    const rt = getRuntimeLightingMood(id);
    const full = getLightingMoodRecipe(id);
    assert.equal(rt.keyTintHex, full.keyTintHex);
    assert.equal(rt.ambient2dAlpha, full.ambient2dAlpha);
    assert.equal(LIGHTING_MOOD_RECIPES[id].id, id);
  }
  for (const id of META_PROGRESSION_IDS) {
    assert.equal(isMetaProgressionId(id), true);
    const rt = getRuntimeMetaDefaults(id);
    const full = getMetaProgressionRecipe(id);
    assert.deepEqual(rt.persistKeys, full.persistKeys);
    assert.equal(rt.usesSaveStore, full.usesSaveStore);
    assert.equal(META_PROGRESSION_RECIPES[id].id, id);
  }
  assert.equal(isLightingMoodId('nope'), false);
  assert.equal(isMetaProgressionId('nope'), false);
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
  assert.equal(bp.metaProgression, 'ability-gate-keys');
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

test('composeGameBlueprint: dark-gothic 3D FPS, first-person-look promotion, and first-person-grid guard', () => {
  const bp = composeGameBlueprint({ genre: 'fps-tps-shooter', art: 'dark-gothic' });
  assert.equal(bp.play, 'first-person-look');
  assert.equal(bp.camera, 'first-person');
  assert.equal(bp.mode, '3d');
  assert.equal(bp.preset, 'custom');
  assert.equal(bp.archetype, 'action');
  assert.equal(bp.templateName, 'starter-3d');
  assert.equal(bp.pointerLock, true);
  assert.equal(bp.trackPlayerStuck, true);
  assert.equal(bp.lightingMood, 'candlelit-warm');
  assert.equal(bp.craftTargets.bloomStrength, 0.14);
  assert.equal(bp.craftTargets.bloomThreshold, 0.92);
  assert.ok(bp.enginePrimitives.includes('createStage3D'));
  assert.ok(bp.enginePrimitives.includes('raycastAABB3D'));

  const promoted = composeGameBlueprint({ genre: 'horror-stealth', play: 'first-person-look' });
  assert.equal(promoted.camera, 'first-person');
  assert.equal(promoted.mode, '3d');
  assert.equal(promoted.pointerLock, true);
  assert.equal(promoted.templateName, 'starter-3d');

  // Guard: first-person-grid is NOT clobbered into first-person + pointerLock
  const blobber = composeGameBlueprint({ genre: 'dungeon-crawler-fp', play: 'first-person-look' });
  assert.equal(blobber.camera, 'first-person-grid');
  assert.equal(blobber.pointerLock, false);
});

test('composeGameBlueprint: musicMood inference precedence from art, setting, audio, music, and blank', () => {
  // Art drives audio -> musicMood derives from audioStyle (dark-gothic -> dark-ambient -> tactical-ambient)
  const gothicAction = composeGameBlueprint({ genre: 'action-survivor', art: 'dark-gothic' });
  assert.equal(gothicAction.audio, 'dark-ambient');
  assert.equal(gothicAction.musicMood, 'tactical-ambient');

  // Setting drives audio -> musicMood derives from audioStyle
  const cozySetting = composeGameBlueprint({ genre: 'action-survivor', setting: 'cozy-pastoral' });
  assert.equal(cozySetting.audio, 'lofi-cozy');
  assert.equal(cozySetting.musicMood, 'cozy-chiptune');

  // Explicit --music overrides derived audio musicMood
  const explicitMusic = composeGameBlueprint({ genre: 'action-survivor', art: 'dark-gothic', music: 'arcade-drive' });
  assert.equal(explicitMusic.musicMood, 'arcade-drive');

  // archetype: 'blank' keeps musicMood: 'none' unless explicit music is passed
  const blankWithArt = composeGameBlueprint({ archetype: 'blank', art: 'dark-gothic' });
  assert.equal(blankWithArt.musicMood, 'none');
});

test('composeGameBlueprint: vertical bullet-hell portrait, ink-cel SRPG, cozy idle, and legacy compatibility', () => {
  const shmup = composeGameBlueprint({ genre: 'shmup-bullet-hell' });
  assert.equal(shmup.art, 'synthwave-vapor');
  assert.equal(shmup.preset, 'neon-cyber');
  assert.equal(shmup.camera, 'vertical-scroll');
  assert.equal(shmup.mode, '2d');
  assert.equal(shmup.orientation, 'portrait');
  assert.deepEqual(shmup.viewport, { width: 720, height: 1280, orientation: 'portrait' });
  assert.equal(shmup.musicMood, 'synthwave-pulse');

  const srpg = composeGameBlueprint({ genre: 'tactical-srpg', art: 'ink-cel-manga' });
  assert.equal(srpg.genreProfile, 'tactical-strategy');
  assert.equal(srpg.play, 'turn-based');
  assert.equal(srpg.camera, 'isometric');
  assert.equal(srpg.mode, 'canvas2d');
  assert.equal(srpg.archetype, 'pointer');
  assert.equal(srpg.trackPlayerStuck, false);

  const idle = composeGameBlueprint({ genre: 'tycoon-idle' });
  assert.equal(idle.art, 'cozy-pastel');
  assert.equal(idle.play, 'idle-incremental');
  assert.equal(idle.metaProgression, 'prestige-reset');

  const legacy2d = composeGameBlueprint({ mode: '2d' });
  assert.equal(legacy2d.genre, 'action-survivor');
  assert.equal(legacy2d.art, 'neon-cyber');

  const legacyPreset = composeGameBlueprint({ mode: '2d', preset: 'retro-crt' });
  assert.equal(legacyPreset.art, 'retro-crt');
  assert.equal(legacyPreset.craftTargets.pixelArt, true);

  const legacyPointer = composeGameBlueprint({ archetype: 'pointer' });
  assert.equal(legacyPointer.genre, 'puzzle-match-logic');
  assert.equal(legacyPointer.art, 'custom');

  const legacyBlank = composeGameBlueprint({ archetype: 'blank' });
  assert.equal(legacyBlank.genre, 'custom');
  assert.equal(legacyBlank.musicMood, 'none');
  assert.equal(legacyBlank.templateName, 'starter-blank');
});

test('all 44 genres map to existing playbook files on disk and compose deterministically', () => {
  const repoRoot = path.resolve(import.meta.dirname, '..', '..');
  for (const id of GENRE_IDS) {
    const pb = GENRE_RECIPES[id].playbook;
    const abs = path.join(repoRoot, pb);
    assert.equal(fs.existsSync(abs), true, `Genre "${id}" playbook not found on disk: ${pb}`);
    const a = composeGameBlueprint({ genre: id });
    const b = composeGameBlueprint({ genre: id });
    assert.deepEqual(a, b);
    assert.equal(isLightingMoodId(a.lightingMood), true);
    assert.equal(isMetaProgressionId(a.metaProgression), true);
  }
});

test('16-axis prompt suggestions, new styles/genres, and regression tests', () => {
  // Regression 1: "match-3" must NEVER trigger match-versus loop!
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

  // Regression 2: bare "detective" without "noir" does not force noir-monochrome; "levels" does not force puzzle-pack
  const cozyDet = suggestMatrixFromPrompt('cozy pastel mystery detective adventure');
  assert.equal(cozyDet.art, 'cozy-pastel');
  assert.equal(cozyDet.genre, 'mystery-detective');
  const bossLevels = suggestMatrixFromPrompt('action boss rush across 3 levels');
  assert.equal(bossLevels.loop, 'boss-rush');
  const woodenSword = suggestMatrixFromPrompt('sumi-e ink wash samurai with wooden sword');
  assert.equal(woodenSword.art, 'sumi-e-wash');

  // Full 16-axis prompt composition including lightingMood and metaProgression
  const full16 = suggestMatrixFromPrompt(
    'Create a dark gothic turn-based hex eldritch roguelike card deckbuilder with dark ambient audio, branching map, parchment hud, melancholic poetic tone, moonlit lighting, and meta currency upgrade shop',
  );
  assert.equal(full16.art, 'dark-gothic');
  assert.equal(full16.genre, 'card-deckbuilder');
  assert.equal(full16.play, 'turn-based');
  assert.equal(full16.setting, 'horror-eldritch');
  assert.equal(full16.loop, 'roguelike-run');
  assert.equal(full16.audio, 'dark-ambient');
  assert.equal(full16.physics, 'hex-tactical');
  assert.equal(full16.worldGen, 'branching-nodes');
  assert.equal(full16.hudStyle, 'parchment-ribbon');
  assert.equal(full16.tone, 'melancholic-poetic');
  assert.equal(full16.lightingMood, 'moonlit-silver');
  assert.equal(full16.metaProgression, 'meta-currency-shop');
  const bp16 = composeGameBlueprint(full16);
  assert.equal(bp16.lightingMood, 'moonlit-silver');
  assert.equal(bp16.metaProgression, 'meta-currency-shop');
  assert.equal(bp16.recipes.tone.juiceScale, 0.65);
  assert.equal(bp16.warnings.length, 0);

  // New styles & new genres via prompt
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

  assert.equal(suggestMatrixFromPrompt('gameboy 4-shade handheld rpg').art, 'retro-gb-4shade');
  assert.equal(suggestMatrixFromPrompt('ps1 low-poly horror stealth').art, 'lowpoly-ps1');
  assert.equal(suggestMatrixFromPrompt('silver-age comic halftone brawler').art, 'comic-halftone');
  assert.equal(suggestMatrixFromPrompt('1930s rubberhose boss rush').art, 'rubberhose-1930s');
  assert.equal(suggestMatrixFromPrompt('bioluminescent abyss underwater explorer').art, 'bioluminescent-abyss');
  assert.equal(suggestMatrixFromPrompt('botanical herbarium farming sim').art, 'botanical-herbarium');
  assert.equal(suggestMatrixFromPrompt('byzantine ceramic mosaic board game').art, 'mosaic-byzantine');
  assert.equal(suggestMatrixFromPrompt('steampunk brass clockwork tower defense').art, 'steampunk-brass');
  assert.equal(suggestMatrixFromPrompt('analog vhs dreamcore horror').art, 'analog-vhs');

  // Cross-axis mismatch warnings
  const warned = composeGameBlueprint({ camera: 'first-person', mode: 'canvas2d', art: 'pixel-8bit' });
  assert.ok(warned.warnings.some((w) => w.includes('first-person')));
  const oddCombos = composeGameBlueprint({
    genre: 'rhythm-music', audio: 'silent-tactile', loop: 'wave-survival',
    difficulty: 'sandbox-peaceful', mode: '3d', art: 'orbital-hdr', hudStyle: 'pixel-frame',
  });
  assert.ok(oddCombos.warnings.some((w) => w.includes('silent-tactile')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('sandbox-peaceful')));
  assert.ok(oddCombos.warnings.some((w) => w.includes('pixel-frame')));
});
