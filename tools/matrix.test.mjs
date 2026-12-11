/**
 * 28-Axis Universal Matrix, light-paper detection, backdrop mapping, and 4-template E2E scaffold/determinism tests.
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
  PHYSICS_FEEL_IDS, CAMERA_JUICE_IDS,
  MATRIX_AXIS_SPECS, pickMatrixMeta, blueprintToMatrixMeta,
  composeGameBlueprint, buildControlsAndHowTo, buildMatrixDesignMd, formatMatrixSummary,
} from './lib/matrix.mjs';
import { BACKDROP_PRESETS, resolveBackdropPreset } from './art.mjs';
import { previewGameBlueprint, scaffoldNewGame } from './new-game.mjs';
import { buildCatalog } from './catalog.mjs';
import { runGameSim } from './sim.mjs';

test('game-schema validates 28-axis matrix fields, --preview dry-run, and diverse corners with portal-safe copy', () => {
  assert.equal(ART_STYLE_IDS.length, 80);
  assert.equal(GENRE_IDS.length, 88);
  assert.equal(PLAY_STYLE_IDS.length, 36);
  assert.equal(SETTING_IDS.length, 46);
  assert.equal(LIGHTING_MOOD_IDS.length, 24);
  assert.equal(META_PROGRESSION_IDS.length, 20);
  assert.equal(PACING_IDS.length, 12);
  assert.equal(CONTROL_SCHEME_IDS.length, 13);
  assert.equal(COLOR_PALETTE_MOOD_IDS.length, 15);
  assert.equal(FAIL_STATE_STYLE_IDS.length, 12);
  assert.equal(COMBAT_STYLE_IDS.length, 11);
  assert.equal(AI_BEHAVIOR_IDS.length, 11);
  assert.equal(VFX_DENSITY_IDS.length, 8);
  assert.equal(SESSION_LENGTH_IDS.length, 8);
  assert.equal(ECONOMY_MODEL_IDS.length, 10);
  assert.equal(NARRATIVE_DELIVERY_IDS.length, 9);
  assert.equal(PHYSICS_FEEL_IDS.length, 9);
  assert.equal(CAMERA_JUICE_IDS.length, 8);
  assert.equal(MATRIX_AXIS_SPECS.length, 28);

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
    description: 'Cross-genre verification title exercising all 28 composable matrix axes including economy, narrative, physics feel, and camera juice.',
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
  ]) {
    assert.equal(validateGameJson({ ...baseMeta, [k]: badVal }, 'matrix-check').valid, false, `Expected invalid ${k} to fail`);
  }
  assert.equal(validateGameJson({ ...baseMeta, viewport: { width: 720, height: 1280, orientation: 'diagonal' } }, 'matrix-check').valid, false);

  const picked = pickMatrixMeta(baseMeta);
  assert.equal(picked.lightingMood, 'candlelit-warm');
  assert.equal(picked.metaProgression, 'unlock-codex');
  assert.equal(picked.pacing, 'contemplative-turn');
  assert.equal(picked.controlScheme, 'pointer-drag-drop');
  assert.equal(picked.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(picked.failStateStyle, 'permadeath-run');
  assert.equal(picked.combatStyle, 'card-synergy-combo');
  assert.equal(picked.aiBehavior, 'card-heuristic-bot');
  assert.equal(picked.vfxDensity, 'crisp-tactile');
  assert.equal(picked.sessionLength, 'roguelike-25min');
  assert.equal(picked.economyModel, 'deck-mana-curve');
  assert.equal(picked.narrativeDelivery, 'codex-lore-entries');
  assert.equal(picked.physicsFeel, 'tactile-board-snap');
  assert.equal(picked.cameraJuice, 'locked-static');
  assert.equal(picked.genreProfile, 'pointer-puzzle');

  const prev = previewGameBlueprint({
    fromPrompt: 'cozy underwater watercolor puzzle with diegetic hud and golden-hour lighting and codex',
    pacing: 'zen-meditative', controls: 'mouse-only-tactical', palette: 'colorblind-okabe-ito',
    failState: 'undo-turn-rewind', combat: 'non-violent-puzzle', ai: 'passive-ambient-wildlife',
    vfx: 'minimal-clean', session: 'coffee-break-5min', economy: 'none-pure-skill',
    narrative: 'environmental-props', feel: 'tactile-board-snap', camJuice: 'motion-safe-reduced',
  });
  assert.equal(prev.preview, true);
  assert.equal(prev.blueprint.setting, 'underwater-abyss');
  assert.equal(prev.blueprint.art, 'watercolor-storybook');
  assert.equal(prev.blueprint.hudStyle, 'diegetic-world');
  assert.equal(prev.blueprint.tone, 'cozy-wholesome');
  assert.equal(prev.blueprint.lightingMood, 'golden-hour');
  assert.equal(prev.blueprint.metaProgression, 'unlock-codex');
  assert.equal(prev.blueprint.pacing, 'zen-meditative');
  assert.equal(prev.blueprint.controlScheme, 'mouse-only-tactical');
  assert.equal(prev.blueprint.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(prev.blueprint.failStateStyle, 'undo-turn-rewind');
  assert.equal(prev.blueprint.combatStyle, 'non-violent-puzzle');
  assert.equal(prev.blueprint.aiBehavior, 'passive-ambient-wildlife');
  assert.equal(prev.blueprint.vfxDensity, 'minimal-clean');
  assert.equal(prev.blueprint.sessionLength, 'coffee-break-5min');
  assert.equal(prev.blueprint.economyModel, 'none-pure-skill');
  assert.equal(prev.blueprint.narrativeDelivery, 'environmental-props');
  assert.equal(prev.blueprint.physicsFeel, 'tactile-board-snap');
  assert.equal(prev.blueprint.cameraJuice, 'motion-safe-reduced');
  assert.equal(prev.howToPlay.length, 3);

  const bpMeta = blueprintToMatrixMeta(prev.blueprint);
  assert.equal(bpMeta.lightingMood, 'golden-hour');
  assert.equal(bpMeta.metaProgression, 'unlock-codex');
  assert.equal(bpMeta.pacing, 'zen-meditative');
  assert.equal(bpMeta.controlScheme, 'mouse-only-tactical');
  assert.equal(bpMeta.colorPaletteMood, 'colorblind-okabe-ito');
  assert.equal(bpMeta.failStateStyle, 'undo-turn-rewind');
  assert.equal(bpMeta.combatStyle, 'non-violent-puzzle');
  assert.equal(bpMeta.aiBehavior, 'passive-ambient-wildlife');
  assert.equal(bpMeta.vfxDensity, 'minimal-clean');
  assert.equal(bpMeta.sessionLength, 'coffee-break-5min');
  assert.equal(bpMeta.economyModel, 'none-pure-skill');
  assert.equal(bpMeta.narrativeDelivery, 'environmental-props');
  assert.equal(bpMeta.physicsFeel, 'tactile-board-snap');
  assert.equal(bpMeta.cameraJuice, 'motion-safe-reduced');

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
    assert.ok(md.includes(bp.playbook) && md.includes(bp.art) && md.includes(bp.pacing) && md.includes(bp.failStateStyle) && md.includes(bp.combatStyle) && md.includes(bp.sessionLength) && md.includes(bp.economyModel) && md.includes(bp.narrativeDelivery) && md.includes(bp.physicsFeel) && md.includes(bp.cameraJuice));
  }
  for (const play of [
    'rhythm-lane-tap', 'sonar-instrument-panel', 'deck-grid-placement',
    'grapple-momentum', 'alchemy-mixing-drag', 'dialogue-cross-examine',
    'gravity-invert-switch', 'camera-viewfinder-snap', 'tile-rotate-connect',
    'merge-drag-stack', 'swarm-rally-beacon', 'airspace-vector-draw',
  ]) {
    const { howToPlay } = buildControlsAndHowTo({ play, genre: 'custom' });
    assert.equal(howToPlay.length, 3);
    for (const step of howToPlay) {
      assert.ok(step.length >= 70 && step.length <= 105, `${play}: step length ${step.length} out of 70-105 range`);
    }
  }
  const summary = formatMatrixSummary();
  assert.match(summary, /28-Axis Game Matrix/);
  assert.match(summary, /Art Styles \(80\)/);
  assert.match(summary, /Genres \(88\)/);
  assert.match(summary, /Play Styles \(36\)/);
  assert.match(summary, /HUD & UI Styles \(28\)/);
  assert.match(summary, /Narrative Tones \(24\)/);
  assert.match(summary, /Lighting Moods \(24\)/);
  assert.match(summary, /Meta-Progressions \(20\)/);
  assert.match(summary, /Pacing Rhythms \(12\)/);
  assert.match(summary, /Control Schemes \(13\)/);
  assert.match(summary, /Color Palette Moods \(15\)/);
  assert.match(summary, /Fail-State Styles \(12\)/);
  assert.match(summary, /Combat Styles \(11\)/);
  assert.match(summary, /AI Behaviors \(11\)/);
  assert.match(summary, /VFX Densities \(8\)/);
  assert.match(summary, /Session Lengths \(8\)/);
  assert.match(summary, /Economy Models \(10\)/);
  assert.match(summary, /Narrative Deliveries \(9\)/);
  assert.match(summary, /Physics Feels \(9\)/);
  assert.match(summary, /Camera Juices \(8\)/);

  // Every ArtStyleId (80) and SettingId (46) maps to a valid offline WebGL2 backdrop preset
  assert.equal(BACKDROP_PRESETS.length, 23);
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
  assert.equal(resolveBackdropPreset({ preset: 'deep-nebula', art: 'cozy-pastel' }), 'deep-nebula');
});

test('E2E 28-axis scaffold across all 4 starter templates passes TS audit, headless sim determinism, and catalog preservation', async () => {
  const tmpGames = fs.mkdtempSync(path.join(os.tmpdir(), 'og-matrix-e2e-'));
  try {
    const cases = [
      { slug: 'e2d-shmup', opts: { genreId: 'shmup-bullet-hell', art: 'synthwave-vapor', orientation: 'portrait', hudStyle: 'arcade-marquee', tone: 'arcade-kinetic', lighting: 'neon-night', metaProg: 'score-only', pacing: 'frantic-bullethell', controls: 'one-hand-tap', palette: 'colorblind-okabe-ito', failState: 'lives-arcade', combat: 'dodge-graze-survival', ai: 'pattern-choreographed', vfx: 'juicy-arcade', session: 'arcade-10min', economy: 'score-multiplier-chain', narrative: 'none-pure-arcade', feel: 'snappy-instant', camJuice: 'punched-impact-shake' }, expectMode: '2d', checkCart: /economyModel:\s*'score-multiplier-chain'/ },
      { slug: 'e3d-fps', opts: { genreId: 'fps-tps-shooter', art: 'dark-gothic', hudStyle: 'cockpit-mfd', tone: 'tense-suspense', lighting: 'moonlit-silver', metaProg: 'meta-currency-shop', pacing: 'slow-burn-tension', controls: 'universal-hybrid', palette: 'cool-nordic-triad', failState: 'checkpoint-retry', combat: 'projectile-ranged', ai: 'tactical-flanking', vfx: 'cinematic-atmospheric', session: 'campaign-episodic', economy: 'ammo-scarcity-survival', narrative: 'radio-codec-comms', feel: 'weighty-momentum', camJuice: 'dynamic-lookahead' }, expectMode: '3d', checkCart: /pointerLock:\s*true/ },
      { slug: 'ec2d-deck', opts: { genreId: 'card-deckbuilder', art: 'hand-painted-parchment', hudStyle: 'parchment-ribbon', tone: 'melancholic-poetic', lighting: 'candlelit-warm', metaProg: 'unlock-codex', pacing: 'contemplative-turn', controls: 'pointer-drag-drop', palette: 'sepia-archival', failState: 'permadeath-run', combat: 'card-synergy-combo', ai: 'card-heuristic-bot', vfx: 'crisp-tactile', session: 'roguelike-25min', economy: 'deck-mana-curve', narrative: 'codex-lore-entries', feel: 'tactile-board-snap', camJuice: 'locked-static' }, expectMode: 'canvas2d', checkCart: /cameraJuice:\s*'locked-static'/ },
      { slug: 'eblk-art', opts: { archetype: 'blank', art: 'blueprint-schematic', hudStyle: 'minimal-floating', tone: 'cerebral-clinical', lighting: 'studio-flat', metaProg: 'star-rating-mastery', pacing: 'zen-meditative', controls: 'mouse-only-tactical', palette: 'style-native', failState: 'no-fail-cozy', combat: 'non-violent-puzzle', ai: 'passive-ambient-wildlife', vfx: 'minimal-clean', session: 'endless-chill', economy: 'none-pure-skill', narrative: 'environmental-props', feel: 'grid-step-crisp', camJuice: 'motion-safe-reduced' }, expectMode: 'canvas2d', checkCart: /physicsFeel:\s*'grid-step-crisp'/ },
    ];
    for (const c of cases) {
      const res = scaffoldNewGame({ slug: c.slug, ...c.opts, gamesDir: tmpGames, writeCatalog: false });
      assert.equal(res.mode, c.expectMode);
      assert.equal(res.lightingMood, c.opts.lighting);
      assert.equal(res.metaProgression, c.opts.metaProg);
      assert.equal(res.pacing, c.opts.pacing);
      assert.equal(res.controlScheme, c.opts.controls);
      assert.equal(res.colorPaletteMood, c.opts.palette);
      assert.equal(res.failStateStyle, c.opts.failState);
      assert.equal(res.combatStyle, c.opts.combat);
      assert.equal(res.aiBehavior, c.opts.ai);
      assert.equal(res.vfxDensity, c.opts.vfx);
      assert.equal(res.sessionLength, c.opts.session);
      assert.equal(res.economyModel, c.opts.economy);
      assert.equal(res.narrativeDelivery, c.opts.narrative);
      assert.equal(res.physicsFeel, c.opts.feel);
      assert.equal(res.cameraJuice, c.opts.camJuice);
      const gameDir = path.join(tmpGames, c.slug);
      const cartSrc = fs.readFileSync(path.join(gameDir, 'src', 'cartridge.ts'), 'utf8');
      assert.match(cartSrc, c.checkCart, `${c.slug}: cartridge.ts missing expected patched field`);
      if (c.slug === 'ec2d-deck') assert.match(cartSrc, /Drag cards from your hand/);
      const designMd = fs.readFileSync(path.join(gameDir, 'DESIGN.md'), 'utf8');
      assert.match(designMd, /28-Axis Composable Universal Matrix/);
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
    ]) {
      assert.equal(fpsEntry?.[k], v, `catalog fpsEntry.${k}`);
    }
  } finally {
    fs.rmSync(tmpGames, { recursive: true, force: true });
  }
});
