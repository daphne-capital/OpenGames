/**
 * 16-Axis Universal Matrix, light-paper detection, backdrop mapping, and 4-template E2E scaffold/determinism tests.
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
  ART_STYLE_IDS,
  GENRE_IDS,
  SETTING_IDS,
  LIGHTING_MOOD_IDS,
  META_PROGRESSION_IDS,
  MATRIX_AXIS_SPECS,
  pickMatrixMeta,
  blueprintToMatrixMeta,
  composeGameBlueprint,
  buildControlsAndHowTo,
  buildMatrixDesignMd,
  formatMatrixSummary,
} from './lib/matrix.mjs';
import { BACKDROP_PRESETS, resolveBackdropPreset } from './art.mjs';
import { previewGameBlueprint, scaffoldNewGame } from './new-game.mjs';
import { buildCatalog } from './catalog.mjs';
import { runGameSim } from './sim.mjs';

test('game-schema validates 16-axis matrix fields, --preview dry-run, and 6 diverse corners with portal-safe copy', () => {
  assert.equal(ART_STYLE_IDS.length, 39);
  assert.equal(GENRE_IDS.length, 44);
  assert.equal(LIGHTING_MOOD_IDS.length, 12);
  assert.equal(META_PROGRESSION_IDS.length, 9);
  assert.equal(MATRIX_AXIS_SPECS.length, 16);

  // Dynamic light-paper art styles include newly added bright zero-bloom styles
  for (const id of [
    'hand-painted-parchment', 'ink-cel-manga', 'comic-halftone',
    'rubberhose-1930s', 'sumi-e-wash', 'botanical-herbarium', 'embroidered-textile', 'retro-gb-4shade',
  ]) {
    assert.ok(LIGHT_PAPER_ART_STYLES.has(id), `Expected LIGHT_PAPER_ART_STYLES to include "${id}"`);
  }
  assert.equal(LIGHT_PAPER_ART_STYLES.has('neon-cyber'), false);
  assert.equal(LIGHT_PAPER_ART_STYLES.has('blueprint-schematic'), false);

  const baseMeta = {
    id: 'matrix-check',
    title: 'Matrix Check',
    description: 'Cross-genre verification title exercising all 16 composable matrix axes including lighting mood and meta progression cleanly.',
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
  ]) {
    assert.equal(validateGameJson({ ...baseMeta, [k]: badVal }, 'matrix-check').valid, false, `Expected invalid ${k} to fail`);
  }
  assert.equal(validateGameJson({ ...baseMeta, viewport: { width: 720, height: 1280, orientation: 'diagonal' } }, 'matrix-check').valid, false);

  const picked = pickMatrixMeta(baseMeta);
  assert.equal(picked.lightingMood, 'candlelit-warm');
  assert.equal(picked.metaProgression, 'unlock-codex');
  assert.equal(picked.genreProfile, 'pointer-puzzle');

  const prev = previewGameBlueprint({ fromPrompt: 'cozy underwater watercolor puzzle with diegetic hud and golden-hour lighting and codex' });
  assert.equal(prev.preview, true);
  assert.equal(prev.blueprint.setting, 'underwater-abyss');
  assert.equal(prev.blueprint.art, 'watercolor-storybook');
  assert.equal(prev.blueprint.hudStyle, 'diegetic-world');
  assert.equal(prev.blueprint.tone, 'cozy-wholesome');
  assert.equal(prev.blueprint.lightingMood, 'golden-hour');
  assert.equal(prev.blueprint.metaProgression, 'unlock-codex');
  assert.equal(prev.howToPlay.length, 3);

  const bpMeta = blueprintToMatrixMeta(prev.blueprint);
  assert.equal(bpMeta.lightingMood, 'golden-hour');
  assert.equal(bpMeta.metaProgression, 'unlock-codex');

  const corners = [
    { name: '8-bit pixel platformer', input: { art: 'pixel-8bit', genre: 'platformer-metroidvania' }, check: (b) => assert.equal(b.craftTargets.pixelArt, true) },
    { name: 'parchment card deckbuilder', input: { art: 'hand-painted-parchment', genre: 'card-deckbuilder' }, check: (b) => { assert.equal(b.mode, 'canvas2d'); assert.equal(b.craftTargets.bloomStrength, 0); } },
    { name: 'dark-gothic 3D FPS', input: { art: 'dark-gothic', genre: 'fps-tps-shooter' }, check: (b) => { assert.equal(b.mode, '3d'); assert.equal(b.pointerLock, true); } },
    { name: 'vertical portrait bullet-hell', input: { genre: 'shmup-bullet-hell', camera: 'vertical-scroll', orientation: 'portrait' }, check: (b) => { assert.equal(b.viewport.width, 720); assert.equal(b.viewport.height, 1280); } },
    { name: 'sumi-e tactical SRPG', input: { art: 'sumi-e-wash', genre: 'tactical-srpg', lightingMood: 'overcast-mist' }, check: (b) => { assert.equal(b.play, 'turn-based'); assert.equal(b.craftTargets.bloomStrength, 0); assert.equal(b.lightingMood, 'overcast-mist'); } },
    { name: 'first-person grid dungeon crawler', input: { art: 'dark-gothic', genre: 'dungeon-crawler-fp', metaProgression: 'skill-tree-rpg' }, check: (b) => { assert.equal(b.play, 'grid-step-turn'); assert.equal(b.camera, 'first-person-grid'); assert.equal(b.metaProgression, 'skill-tree-rpg'); } },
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
    assert.ok(md.includes(bp.playbook) && md.includes(bp.art) && md.includes(bp.lightingMood) && md.includes(bp.metaProgression));
  }
  const summary = formatMatrixSummary();
  assert.match(summary, /Art Styles \(39\)/);
  assert.match(summary, /Genres \(44\)/);
  assert.match(summary, /HUD & UI Styles \(14\)/);
  assert.match(summary, /Narrative Tones \(11\)/);
  assert.match(summary, /Lighting Moods \(12\)/);
  assert.match(summary, /Meta-Progressions \(9\)/);

  // Every ArtStyleId (39) and SettingId (22) maps to a valid offline WebGL2 backdrop preset
  assert.equal(BACKDROP_PRESETS.length, 14);
  for (const art of ART_STYLE_IDS) {
    const p = resolveBackdropPreset({ art });
    assert.ok(BACKDROP_PRESETS.includes(p), `Art style "${art}" mapped to invalid backdrop "${p}"`);
  }
  for (const setting of SETTING_IDS) {
    const p = resolveBackdropPreset({ setting });
    assert.ok(BACKDROP_PRESETS.includes(p), `Setting "${setting}" mapped to invalid backdrop "${p}"`);
  }
  assert.equal(resolveBackdropPreset({ art: 'dark-gothic' }), 'gothic-cathedral');
  assert.equal(resolveBackdropPreset({ setting: 'underwater-abyss' }), 'abyssal-ocean');
  assert.equal(resolveBackdropPreset({ preset: 'deep-nebula', art: 'cozy-pastel' }), 'deep-nebula');
});

test('E2E 16-axis scaffold across all 4 starter templates passes TS audit, headless sim determinism, and catalog preservation', async () => {
  const tmpGames = fs.mkdtempSync(path.join(os.tmpdir(), 'og-matrix-e2e-'));
  try {
    const cases = [
      { slug: 'e2d-shmup', opts: { genreId: 'shmup-bullet-hell', art: 'synthwave-vapor', orientation: 'portrait', hudStyle: 'arcade-marquee', tone: 'arcade-kinetic', lighting: 'neon-night', metaProg: 'score-only' }, expectMode: '2d', checkCart: /orientation:\s*'portrait'/ },
      { slug: 'e3d-fps', opts: { genreId: 'fps-tps-shooter', art: 'dark-gothic', hudStyle: 'cockpit-mfd', tone: 'tense-suspense', lighting: 'moonlit-silver', metaProg: 'meta-currency-shop' }, expectMode: '3d', checkCart: /pointerLock:\s*true/ },
      { slug: 'ec2d-deck', opts: { genreId: 'card-deckbuilder', art: 'hand-painted-parchment', hudStyle: 'parchment-ribbon', tone: 'melancholic-poetic', lighting: 'candlelit-warm', metaProg: 'unlock-codex' }, expectMode: 'canvas2d', checkCart: /lightingMood:\s*'candlelit-warm'/ },
      { slug: 'eblk-art', opts: { archetype: 'blank', art: 'blueprint-schematic', hudStyle: 'minimal-floating', tone: 'cerebral-clinical', lighting: 'studio-flat', metaProg: 'star-rating-mastery' }, expectMode: 'canvas2d', checkCart: /metaProgression:\s*'star-rating-mastery'/ },
    ];
    for (const c of cases) {
      const res = scaffoldNewGame({ slug: c.slug, ...c.opts, gamesDir: tmpGames, writeCatalog: false });
      assert.equal(res.mode, c.expectMode);
      assert.equal(res.lightingMood, c.opts.lighting);
      assert.equal(res.metaProgression, c.opts.metaProg);
      const gameDir = path.join(tmpGames, c.slug);
      const cartSrc = fs.readFileSync(path.join(gameDir, 'src', 'cartridge.ts'), 'utf8');
      assert.match(cartSrc, c.checkCart, `${c.slug}: cartridge.ts missing expected patched field`);
      // Verify starter flavor text was patched when matrix flags are passed
      if (c.slug === 'ec2d-deck') {
        assert.match(cartSrc, /Drag cards from your hand/);
      }
      const designMd = fs.readFileSync(path.join(gameDir, 'DESIGN.md'), 'utf8');
      assert.match(designMd, /16-Axis Composable Universal Matrix/);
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
    assert.equal(fpsEntry?.artStyle, 'dark-gothic');
    assert.equal(fpsEntry?.hudStyle, 'cockpit-mfd');
    assert.equal(fpsEntry?.tone, 'tense-suspense');
    assert.equal(fpsEntry?.lightingMood, 'moonlit-silver');
    assert.equal(fpsEntry?.metaProgression, 'meta-currency-shop');
  } finally {
    fs.rmSync(tmpGames, { recursive: true, force: true });
  }
});
