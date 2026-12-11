/**
 * 32-Axis Universal Matrix, light-paper detection, backdrop mapping, and 4-template E2E scaffold/determinism tests.
 * Run via: `node --test tools/matrix.test.mjs`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { walkFiles } from './lib/cli.mjs';
import { scanTsSource } from './audit.mjs';
import { validateGameJson, validatePortalMeta } from './lib/game-schema.mjs';
import { LIGHT_PAPER_ART_STYLES } from './lib/craft-stages.mjs';
import {
  ART_STYLE_IDS, GENRE_IDS, PLAY_STYLE_IDS, SETTING_IDS,
  LIGHTING_MOOD_IDS, META_PROGRESSION_IDS, PACING_IDS, CONTROL_SCHEME_IDS,
  COLOR_PALETTE_MOOD_IDS, FAIL_STATE_STYLE_IDS, COMBAT_STYLE_IDS, AI_BEHAVIOR_IDS,
  VFX_DENSITY_IDS, SESSION_LENGTH_IDS, ECONOMY_MODEL_IDS, NARRATIVE_DELIVERY_IDS,
  PHYSICS_FEEL_IDS, CAMERA_JUICE_IDS, PROGRESSION_CURVE_IDS, WORLD_SCALE_IDS,
  SOUND_MIX_IDS, UI_DENSITY_IDS,
  MATRIX_AXIS_SPECS, pickMatrixMeta, blueprintToMatrixMeta,
  composeGameBlueprint, buildControlsAndHowTo, buildMatrixDesignMd, formatMatrixSummary,
} from './lib/matrix.mjs';
import { BACKDROP_PRESETS, resolveBackdropPreset } from './art.mjs';
import { previewGameBlueprint, scaffoldNewGame } from './new-game.mjs';
import { buildCatalog } from './catalog.mjs';
import { runGameSim } from './sim.mjs';

test('game-schema validates 32-axis matrix fields, --preview dry-run, and diverse corners with portal-safe copy', () => {
  for (const [arr, n, name] of [
    [ART_STYLE_IDS, 100, 'ART_STYLE_IDS'], [GENRE_IDS, 100, 'GENRE_IDS'],
    [PLAY_STYLE_IDS, 40, 'PLAY_STYLE_IDS'], [SETTING_IDS, 52, 'SETTING_IDS'],
    [LIGHTING_MOOD_IDS, 28, 'LIGHTING_MOOD_IDS'], [META_PROGRESSION_IDS, 24, 'META_PROGRESSION_IDS'],
    [PACING_IDS, 12, 'PACING_IDS'], [CONTROL_SCHEME_IDS, 13, 'CONTROL_SCHEME_IDS'],
    [COLOR_PALETTE_MOOD_IDS, 15, 'COLOR_PALETTE_MOOD_IDS'], [FAIL_STATE_STYLE_IDS, 12, 'FAIL_STATE_STYLE_IDS'],
    [COMBAT_STYLE_IDS, 11, 'COMBAT_STYLE_IDS'], [AI_BEHAVIOR_IDS, 11, 'AI_BEHAVIOR_IDS'],
    [VFX_DENSITY_IDS, 8, 'VFX_DENSITY_IDS'], [SESSION_LENGTH_IDS, 8, 'SESSION_LENGTH_IDS'],
    [ECONOMY_MODEL_IDS, 10, 'ECONOMY_MODEL_IDS'], [NARRATIVE_DELIVERY_IDS, 9, 'NARRATIVE_DELIVERY_IDS'],
    [PHYSICS_FEEL_IDS, 9, 'PHYSICS_FEEL_IDS'], [CAMERA_JUICE_IDS, 8, 'CAMERA_JUICE_IDS'],
    [PROGRESSION_CURVE_IDS, 9, 'PROGRESSION_CURVE_IDS'], [WORLD_SCALE_IDS, 8, 'WORLD_SCALE_IDS'],
    [SOUND_MIX_IDS, 8, 'SOUND_MIX_IDS'], [UI_DENSITY_IDS, 8, 'UI_DENSITY_IDS'],
    [MATRIX_AXIS_SPECS, 32, 'MATRIX_AXIS_SPECS'],
  ]) {
    assert.equal(arr.length, n, `${name} expected ${n}`);
  }

  // Dynamic light-paper art styles include bright zero-bloom styles including risograph-duotone & kawaii-sticker
  for (const id of [
    'hand-painted-parchment', 'ink-cel-manga', 'comic-halftone',
    'rubberhose-1930s', 'sumi-e-wash', 'botanical-herbarium', 'embroidered-textile', 'retro-gb-4shade',
    'risograph-duotone', 'kawaii-sticker',
  ]) {
    assert.ok(LIGHT_PAPER_ART_STYLES.has(id), `Expected LIGHT_PAPER_ART_STYLES to include "${id}"`);
  }
  assert.equal(LIGHT_PAPER_ART_STYLES.has('neon-cyber'), false);
  assert.equal(LIGHT_PAPER_ART_STYLES.has('blueprint-schematic'), false);

  const baseMeta = {
    id: 'matrix-check',
    title: 'Matrix Check',
    description: 'Cross-genre verification title exercising all 32 composable matrix axes including progression curve, world scale, sound mix, and UI density.',
    genre: 'Card Deckbuilder',
    genreId: 'card-deckbuilder',
    genreProfile: 'pointer-puzzle',
    artStyle: 'hand-painted-parchment',
    playStyle: 'drag-and-drop',
    cameraStyle: 'fixed-board',
    setting: 'high-fantasy',
    loopStyle: 'roguelike-run',
    audioStyle: 'acoustic-tabletop',
    physicsModel: 'card-rule-engine',
    playerMode: 'solo-campaign',
    difficultyCurve: 'steady-ramp',
    worldGen: 'branching-nodes',
    hudStyle: 'parchment-ribbon',
    tone: 'heroic-epic',
    lightingMood: 'candlelit-warm',
    metaProgression: 'unlock-codex',
    pacing: 'contemplative-turn',
    controlScheme: 'pointer-drag-drop',
    colorPaletteMood: 'colorblind-okabe-ito',
    failStateStyle: 'permadeath-run',
    combatStyle: 'card-synergy-combo',
    aiBehavior: 'card-heuristic-bot',
    vfxDensity: 'crisp-tactile',
    sessionLength: 'roguelike-25min',
    economyModel: 'deck-mana-curve',
    narrativeDelivery: 'codex-lore-entries',
    physicsFeel: 'tactile-board-snap',
    cameraJuice: 'locked-static',
    progressionCurve: 'risk-curse-tradeoff',
    worldScale: 'single-screen-board',
    soundMix: 'asmr-tactile-quiet',
    uiDensity: 'tactical-multi-panel',
    mode: 'canvas2d',
    preset: 'custom',
    musicMood: 'tactical-ambient',
    stage: 'demo',
    quality: 'polished',
    viewport: { width: 1280, height: 720, orientation: 'landscape' },
    howToPlay: ['Drag cards from your hand onto enemy targets using available energy.', 'Draft stronger cards after each battle to overcome bosses.'],
    controls: [{ action: 'Drag & Place', keys: 'Left Click Drag' }],
    inputs: ['mouse', 'touch', 'keyboard'],
    languages: ['en'],
    dev: { playQuery: 'dev=1&auto=1&bot=1' },
  };
  assert.equal(validateGameJson(baseMeta, 'matrix-check').valid, true);
  for (const [k, badVal] of [
    ['artStyle', 'invalid-art'], ['genreId', 'invalid-genre'], ['playStyle', 'invalid-play'],
    ['cameraStyle', 'invalid-cam'], ['setting', 'invalid-setting'], ['loopStyle', 'invalid-loop'],
    ['audioStyle', 'invalid-audio'], ['physicsModel', 'invalid-phys'], ['playerMode', 'invalid-players'],
    ['difficultyCurve', 'invalid-diff'], ['worldGen', 'invalid-worldgen'], ['hudStyle', 'invalid-hud'],
    ['tone', 'invalid-tone'], ['lightingMood', 'invalid-light'], ['metaProgression', 'invalid-meta'],
    ['pacing', 'invalid-pacing'], ['controlScheme', 'invalid-ctrl'], ['colorPaletteMood', 'invalid-pal'],
    ['failStateStyle', 'invalid-fail'], ['combatStyle', 'invalid-combat'], ['aiBehavior', 'invalid-ai'],
    ['vfxDensity', 'invalid-vfx'], ['sessionLength', 'invalid-session'],
    ['economyModel', 'invalid-econ'], ['narrativeDelivery', 'invalid-narr'],
    ['physicsFeel', 'invalid-feel'], ['cameraJuice', 'invalid-camjuice'],
    ['progressionCurve', 'invalid-prog'], ['worldScale', 'invalid-scale'],
    ['soundMix', 'invalid-mix'], ['uiDensity', 'invalid-ui'],
  ]) {
    assert.equal(validateGameJson({ ...baseMeta, [k]: badVal }, 'matrix-check').valid, false, `Expected invalid ${k} to fail`);
  }
  assert.equal(validateGameJson({ ...baseMeta, viewport: { width: 720, height: 1280, orientation: 'diagonal' } }, 'matrix-check').valid, false);

  const picked = pickMatrixMeta(baseMeta);
  for (const [k, v] of [
    ['lightingMood', 'candlelit-warm'], ['metaProgression', 'unlock-codex'], ['pacing', 'contemplative-turn'],
    ['controlScheme', 'pointer-drag-drop'], ['colorPaletteMood', 'colorblind-okabe-ito'], ['failStateStyle', 'permadeath-run'],
    ['combatStyle', 'card-synergy-combo'], ['aiBehavior', 'card-heuristic-bot'], ['vfxDensity', 'crisp-tactile'],
    ['sessionLength', 'roguelike-25min'], ['economyModel', 'deck-mana-curve'], ['narrativeDelivery', 'codex-lore-entries'],
    ['physicsFeel', 'tactile-board-snap'], ['cameraJuice', 'locked-static'], ['progressionCurve', 'risk-curse-tradeoff'],
    ['worldScale', 'single-screen-board'], ['soundMix', 'asmr-tactile-quiet'], ['uiDensity', 'tactical-multi-panel'],
    ['genreProfile', 'pointer-puzzle'],
  ]) {
    assert.equal(picked[k], v, `pickMatrixMeta.${k}`);
  }

  const prev = previewGameBlueprint({
    fromPrompt: 'cozy underwater watercolor puzzle with diegetic hud and golden-hour lighting and codex',
    pacing: 'zen-meditative', controls: 'mouse-only-tactical', palette: 'colorblind-okabe-ito',
    failState: 'undo-turn-rewind', combat: 'non-violent-puzzle', ai: 'passive-ambient-wildlife',
    vfx: 'minimal-clean', session: 'coffee-break-5min', economy: 'none-pure-skill',
    narrative: 'environmental-props', feel: 'tactile-board-snap', camJuice: 'motion-safe-reduced',
    progCurve: 'flat-skill-pure', worldScale: 'single-screen-board',
    soundMix: 'asmr-tactile-quiet', uiDensity: 'accessibility-large-text',
  });
  assert.equal(prev.preview, true);
  assert.equal(prev.blueprint.setting, 'underwater-abyss');
  assert.equal(prev.blueprint.art, 'watercolor-storybook');
  assert.equal(prev.blueprint.hudStyle, 'diegetic-world');
  assert.equal(prev.blueprint.tone, 'cozy-wholesome');
  assert.equal(prev.howToPlay.length, 3);

  const expectedPrev = [
    ['lightingMood', 'golden-hour'], ['metaProgression', 'unlock-codex'], ['pacing', 'zen-meditative'],
    ['controlScheme', 'mouse-only-tactical'], ['colorPaletteMood', 'colorblind-okabe-ito'], ['failStateStyle', 'undo-turn-rewind'],
    ['combatStyle', 'non-violent-puzzle'], ['aiBehavior', 'passive-ambient-wildlife'], ['vfxDensity', 'minimal-clean'],
    ['sessionLength', 'coffee-break-5min'], ['economyModel', 'none-pure-skill'], ['narrativeDelivery', 'environmental-props'],
    ['physicsFeel', 'tactile-board-snap'], ['cameraJuice', 'motion-safe-reduced'], ['progressionCurve', 'flat-skill-pure'],
    ['worldScale', 'single-screen-board'], ['soundMix', 'asmr-tactile-quiet'], ['uiDensity', 'accessibility-large-text'],
  ];
  const bpMeta = blueprintToMatrixMeta(prev.blueprint);
  for (const [k, v] of expectedPrev) {
    assert.equal(prev.blueprint[k], v, `prev.blueprint.${k}`);
    assert.equal(bpMeta[k], v, `blueprintToMatrixMeta.${k}`);
  }

  const corners = [
    { name: '8-bit pixel platformer', input: { art: 'pixel-8bit', genre: 'platformer-metroidvania' }, check: (b) => assert.equal(b.craftTargets.pixelArt, true) },
    { name: 'parchment card deckbuilder', input: { art: 'hand-painted-parchment', genre: 'card-deckbuilder' }, check: (b) => { assert.equal(b.mode, 'canvas2d'); assert.equal(b.craftTargets.bloomStrength, 0); } },
    { name: 'dark-gothic 3D FPS', input: { art: 'dark-gothic', genre: 'fps-tps-shooter' }, check: (b) => { assert.equal(b.mode, '3d'); assert.equal(b.pointerLock, true); } },
    { name: 'vertical portrait bullet-hell', input: { genre: 'shmup-bullet-hell', camera: 'vertical-scroll', orientation: 'portrait' }, check: (b) => { assert.equal(b.viewport.width, 720); assert.equal(b.viewport.height, 1280); } },
    { name: 'sumi-e tactical SRPG', input: { art: 'sumi-e-wash', genre: 'tactical-srpg', lightingMood: 'overcast-mist' }, check: (b) => { assert.equal(b.play, 'turn-based'); assert.equal(b.craftTargets.bloomStrength, 0); assert.equal(b.lightingMood, 'overcast-mist'); } },
    { name: 'heist stealth caper', input: { art: 'noir-monochrome', genre: 'heist-caper-tactics', colorPaletteMood: 'monochrome-accent' }, check: (b) => { assert.equal(b.play, 'stealth-line-of-sight'); assert.equal(b.colorPaletteMood, 'monochrome-accent'); assert.equal(b.failStateStyle, 'extraction-lose-loot'); } },
  ];

  for (const c of corners) {
    const bp = composeGameBlueprint(c.input);
    c.check(bp);
    const { howToPlay, controls } = buildControlsAndHowTo(bp);
    assert.equal(howToPlay.length, 3, `${c.name}: expected 3 howToPlay steps`);
    for (const step of howToPlay) {
      assert.ok(step.length >= 25 && step.length <= 180, `${c.name}: step length ${step.length} out of 25-180 range`);
    }
    const portal = validatePortalMeta({
      id: 'corner-test',
      title: 'Corner Test',
      genre: bp.genreLabel,
      description: `Corner verification game for ${c.name} exercising matrix defaults, controls, and portal-compliant instructional metadata cleanly.`,
      howToPlay,
      controls,
    });
    assert.equal(portal.valid, true, `${c.name} failed portal meta: ${portal.errors.join('; ')}`);
    const md = buildMatrixDesignMd({ slug: 'corner-test', title: 'Corner Test', description: 'Matrix test brief.', quality: 'polished', target: 'demo', blueprint: bp });
    for (const token of [
      bp.playbook, bp.art, bp.pacing, bp.failStateStyle, bp.combatStyle, bp.sessionLength,
      bp.economyModel, bp.narrativeDelivery, bp.physicsFeel, bp.cameraJuice,
      bp.progressionCurve, bp.worldScale, bp.soundMix, bp.uiDensity,
    ]) {
      assert.ok(md.includes(token), `${c.name}: DESIGN.md missing "${token}"`);
    }
  }
  for (const play of [
    'rhythm-lane-tap', 'sonar-instrument-panel', 'deck-grid-placement',
    'grapple-momentum', 'alchemy-mixing-drag', 'dialogue-cross-examine',
    'gravity-invert-switch', 'camera-viewfinder-snap', 'tile-rotate-connect',
    'merge-drag-stack', 'swarm-rally-beacon', 'airspace-vector-draw',
    'beat-grid-step', 'origami-crease-fold', 'turntable-scratch-cue', 'bow-draw-wind-aim',
  ]) {
    const { howToPlay } = buildControlsAndHowTo({ play, genre: 'custom' });
    assert.equal(howToPlay.length, 3);
    for (const step of howToPlay) {
      assert.ok(step.length >= 70 && step.length <= 105, `${play}: step length ${step.length} out of 70-105 range`);
    }
  }
  const summary = formatMatrixSummary();
  for (const re of [
    /32-Axis Game Matrix/, /Art Styles \(100\)/, /Genres \(100\)/, /Play Styles \(40\)/,
    /HUD & UI Styles \(32\)/, /Narrative Tones \(28\)/, /Lighting Moods \(28\)/, /Meta-Progressions \(24\)/,
    /Pacing Rhythms \(12\)/, /Control Schemes \(13\)/, /Color Palette Moods \(15\)/, /Fail-State Styles \(12\)/,
    /Combat Styles \(11\)/, /AI Behaviors \(11\)/, /VFX Densities \(8\)/, /Session Lengths \(8\)/,
    /Economy Models \(10\)/, /Narrative Deliveries \(9\)/, /Physics Feels \(9\)/, /Camera Juices \(8\)/,
    /Progression Curves \(9\)/, /World Scales \(8\)/, /Sound Mixes \(8\)/, /UI Densities \(8\)/,
  ]) {
    assert.match(summary, re);
  }

  // Every ArtStyleId (100) and SettingId (52) maps to a valid offline WebGL2 backdrop preset
  assert.equal(BACKDROP_PRESETS.length, 26);
  for (const art of ART_STYLE_IDS) {
    const p = resolveBackdropPreset({ art });
    assert.ok(BACKDROP_PRESETS.includes(p), `Art style "${art}" mapped to invalid backdrop "${p}"`);
  }
  for (const setting of SETTING_IDS) {
    const p = resolveBackdropPreset({ setting });
    assert.ok(BACKDROP_PRESETS.includes(p), `Setting "${setting}" mapped to invalid backdrop "${p}"`);
  }
  assert.equal(resolveBackdropPreset({ art: 'dark-gothic' }), 'gothic-cathedral');
  assert.equal(resolveBackdropPreset({ art: 'neon-noir-rain' }), 'neon-rain-alley');
  assert.equal(resolveBackdropPreset({ setting: 'victorian-london-fog' }), 'foggy-gaslamp');
  assert.equal(resolveBackdropPreset({ setting: 'zen-kyoto-garden' }), 'zen-garden-mist');
  assert.equal(resolveBackdropPreset({ setting: 'roman-colosseum-arena' }), 'neoclassical-sky');
  assert.equal(resolveBackdropPreset({ setting: 'coral-lagoon-atoll' }), 'submerged-sonar');
  assert.equal(resolveBackdropPreset({ setting: 'mayan-jungle-temple' }), 'jade-temple-mist');
  assert.equal(resolveBackdropPreset({ setting: 'ancient-greece-aegean' }), 'aegean-vase-sunset');
  assert.equal(resolveBackdropPreset({ setting: 'nordic-fjord-longhouse' }), 'nordic-fjord-runes');
  assert.equal(resolveBackdropPreset({ preset: 'deep-nebula', art: 'cozy-pastel' }), 'deep-nebula');
});

test('E2E 32-axis scaffold across all 4 starter templates passes TS audit, headless sim determinism, and catalog preservation', async () => {
  const tmpGames = fs.mkdtempSync(path.join(os.tmpdir(), 'og-matrix-e2e-'));
  try {
    const cases = [
      { slug: 'e2d-shmup', opts: { genreId: 'shmup-bullet-hell', art: 'synthwave-vapor', orientation: 'portrait', hudStyle: 'arcade-marquee', tone: 'arcade-kinetic', lighting: 'neon-night', metaProg: 'score-only', pacing: 'frantic-bullethell', controls: 'one-hand-tap', palette: 'colorblind-okabe-ito', failState: 'lives-arcade', combat: 'dodge-graze-survival', ai: 'pattern-choreographed', vfx: 'juicy-arcade', session: 'arcade-10min', economy: 'score-multiplier-chain', narrative: 'none-pure-arcade', feel: 'snappy-instant', camJuice: 'punched-impact-shake', progCurve: 'diminishing-mastery', worldScale: 'scrolling-corridor', soundMix: 'punchy-sfx-forward', uiDensity: 'mobile-thumb-large' }, expectMode: '2d', checkCart: /progressionCurve:\s*'diminishing-mastery'/ },
      { slug: 'e3d-fps', opts: { genreId: 'fps-tps-shooter', art: 'dark-gothic', hudStyle: 'cockpit-mfd', tone: 'tense-suspense', lighting: 'moonlit-silver', metaProg: 'meta-currency-shop', pacing: 'slow-burn-tension', controls: 'universal-hybrid', palette: 'cool-nordic-triad', failState: 'checkpoint-retry', combat: 'projectile-ranged', ai: 'tactical-flanking', vfx: 'cinematic-atmospheric', session: 'campaign-episodic', economy: 'ammo-scarcity-survival', narrative: 'radio-codec-comms', feel: 'weighty-momentum', camJuice: 'dynamic-lookahead', progCurve: 'linear-steady', worldScale: 'multi-room-dungeon', soundMix: 'atmospheric-reverb-bed', uiDensity: 'tactical-multi-panel' }, expectMode: '3d', checkCart: /pointerLock:\s*true/ },
      { slug: 'ec2d-deck', opts: { genreId: 'card-deckbuilder', art: 'hand-painted-parchment', hudStyle: 'parchment-ribbon', tone: 'melancholic-poetic', lighting: 'candlelit-warm', metaProg: 'unlock-codex', pacing: 'contemplative-turn', controls: 'pointer-drag-drop', palette: 'sepia-archival', failState: 'permadeath-run', combat: 'card-synergy-combo', ai: 'card-heuristic-bot', vfx: 'crisp-tactile', session: 'roguelike-25min', economy: 'deck-mana-curve', narrative: 'codex-lore-entries', feel: 'tactile-board-snap', camJuice: 'locked-static', progCurve: 'risk-curse-tradeoff', worldScale: 'single-screen-board', soundMix: 'asmr-tactile-quiet', uiDensity: 'accessibility-large-text' }, expectMode: 'canvas2d', checkCart: /uiDensity:\s*'accessibility-large-text'/ },
      { slug: 'eblk-art', opts: { archetype: 'blank', art: 'blueprint-schematic', hudStyle: 'minimal-floating', tone: 'cerebral-clinical', lighting: 'studio-flat', metaProg: 'star-rating-mastery', pacing: 'zen-meditative', controls: 'mouse-only-tactical', palette: 'style-native', failState: 'no-fail-cozy', combat: 'non-violent-puzzle', ai: 'passive-ambient-wildlife', vfx: 'minimal-clean', session: 'endless-chill', economy: 'none-pure-skill', narrative: 'environmental-props', feel: 'grid-step-crisp', camJuice: 'motion-safe-reduced', progCurve: 'flat-skill-pure', worldScale: 'single-screen-board', soundMix: 'streamer-safe-no-music', uiDensity: 'minimal-corner-chips' }, expectMode: 'canvas2d', checkCart: /soundMix:\s*'streamer-safe-no-music'/ },
    ];
    for (const c of cases) {
      const res = scaffoldNewGame({ slug: c.slug, ...c.opts, gamesDir: tmpGames, writeCatalog: false });
      assert.equal(res.mode, c.expectMode);
      for (const [resK, optK] of [
        ['lightingMood', 'lighting'], ['metaProgression', 'metaProg'], ['pacing', 'pacing'],
        ['controlScheme', 'controls'], ['colorPaletteMood', 'palette'], ['failStateStyle', 'failState'],
        ['combatStyle', 'combat'], ['aiBehavior', 'ai'], ['vfxDensity', 'vfx'], ['sessionLength', 'session'],
        ['economyModel', 'economy'], ['narrativeDelivery', 'narrative'], ['physicsFeel', 'feel'],
        ['cameraJuice', 'camJuice'], ['progressionCurve', 'progCurve'], ['worldScale', 'worldScale'],
        ['soundMix', 'soundMix'], ['uiDensity', 'uiDensity'],
      ]) {
        assert.equal(res[resK], c.opts[optK], `${c.slug}.${resK}`);
      }
      const gameDir = path.join(tmpGames, c.slug);
      const cartSrc = fs.readFileSync(path.join(gameDir, 'src', 'cartridge.ts'), 'utf8');
      assert.match(cartSrc, c.checkCart, `${c.slug}: cartridge.ts missing expected patched field`);
      if (c.slug === 'ec2d-deck') assert.match(cartSrc, /Drag cards from your hand/);
      const designMd = fs.readFileSync(path.join(gameDir, 'DESIGN.md'), 'utf8');
      assert.match(designMd, /32-Axis Composable Universal Matrix/);
      for (const full of walkFiles(path.join(gameDir, 'src'), (_p, name) => name.endsWith('.ts'))) {
        const rel = path.relative(gameDir, full).replace(/\\/g, '/');
        const scan = scanTsSource(fs.readFileSync(full, 'utf8'), rel);
        assert.equal(scan.violations.length, 0, `${c.slug}/${rel} audit violations: ${JSON.stringify(scan.violations)}`);
      }
      const sim = await runGameSim(c.slug, { gamesDir: tmpGames, steps: 90, bot: true, seed: 42 });
      assert.equal(sim.ok, true, `${c.slug}: headless sim failed`);
      assert.equal(sim.determinism.deterministic, true, `${c.slug}: headless sim non-deterministic`);
      assert.equal(sim.ticksRun, 90);
    }
    const cat = buildCatalog({ gamesDir: tmpGames, write: false });
    assert.equal(cat.ok, true);
    assert.equal(cat.count, 4);
    const fpsEntry = cat.entries.find((e) => e.id === 'e3d-fps');
    for (const [k, v] of [
      ['artStyle', 'dark-gothic'], ['hudStyle', 'cockpit-mfd'], ['tone', 'tense-suspense'],
      ['lightingMood', 'moonlit-silver'], ['metaProgression', 'meta-currency-shop'],
      ['pacing', 'slow-burn-tension'], ['controlScheme', 'universal-hybrid'],
      ['colorPaletteMood', 'cool-nordic-triad'], ['failStateStyle', 'checkpoint-retry'],
      ['combatStyle', 'projectile-ranged'], ['aiBehavior', 'tactical-flanking'],
      ['vfxDensity', 'cinematic-atmospheric'], ['sessionLength', 'campaign-episodic'],
      ['economyModel', 'ammo-scarcity-survival'], ['narrativeDelivery', 'radio-codec-comms'],
      ['physicsFeel', 'weighty-momentum'], ['cameraJuice', 'dynamic-lookahead'],
      ['progressionCurve', 'linear-steady'], ['worldScale', 'multi-room-dungeon'],
      ['soundMix', 'atmospheric-reverb-bed'], ['uiDensity', 'tactical-multi-panel'],
    ]) {
      assert.equal(fpsEntry?.[k], v, `catalog fpsEntry.${k}`);
    }
  } finally {
    fs.rmSync(tmpGames, { recursive: true, force: true });
  }
});
