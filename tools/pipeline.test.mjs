/**
 * Toolchain regression tests covering TS-scanner audit edge cases, template escaping,
 * static-server path security, GLTF node-transform bounds, and PWA packaging.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { ROOT } from './lib/cli.mjs';
import { scanTsSource, stripCommentsAndStrings } from './audit.mjs';
import { resolveSafeStaticPath } from './lib/static-server.mjs';
import { inspectGlbBuffer } from './asset-norm.mjs';
import { packGame } from './pack.mjs';
import { resolveBranchTarget } from './branch.mjs';
import { validateGameJson, validatePortalMeta } from './lib/game-schema.mjs';
import {
  ART_STYLE_IDS,
  SETTING_IDS,
  composeGameBlueprint,
  buildControlsAndHowTo,
  buildMatrixDesignMd,
  formatMatrixSummary,
} from './lib/matrix.mjs';
import { BACKDROP_PRESETS, resolveBackdropPreset } from './art.mjs';
import { previewGameBlueprint, scaffoldNewGame } from './new-game.mjs';
import { buildCatalog } from './catalog.mjs';
import { runGameSim } from './sim.mjs';
import { evaluateCraftMetrics, primaryViewportForMeta } from './lib/craft-stages.mjs';
import { runAgencyProbe } from './lib/agency-probe.mjs';

test('audit.mjs TS scanner handles regex literals containing quotes/slashes and catches generic/union any', () => {
  const srcWithRegex = [
    'export const rx = /[\'"`]/g;',
    'export const urlRe = /https?:\\/\\//i;',
    'export const ok = 42;',
    'export type Bad1 = Record<string, any>;',
    'export type Bad2 = string | any;',
    'export const badFn = (): any => null;',
  ].join('\n');

  const { stripped } = stripCommentsAndStrings(srcWithRegex);
  assert.equal(stripped.split('\n').length, srcWithRegex.split('\n').length);

  const scan = scanTsSource(srcWithRegex, 'src/cartridge.ts');
  const anyHits = scan.violations.filter((v) => v.code === 'NO_ANY_TYPE');
  assert.equal(anyHits.length, 3, `Expected 3 NO_ANY_TYPE violations, got ${JSON.stringify(anyHits)}`);

  const simBad = [
    "import '@engine/2d';",
    'export function tick() { return globalThis && fetch("/x"); }',
  ].join('\n');
  const simScan = scanTsSource(simBad, 'src/sim/world.ts');
  const codes = new Set(simScan.violations.map((v) => v.code));
  assert.ok(codes.has('PURE_SIM_FORBIDDEN_IMPORT'));
  assert.ok(codes.has('PURE_SIM_NO_BROWSER_GLOBAL'));
});

test('static-server.mjs blocks traversal and hidden dot-paths (.git, .env, .opengames)', () => {
  assert.equal(resolveSafeStaticPath(ROOT, '/../../etc/passwd'), null);
  assert.equal(resolveSafeStaticPath(ROOT, '/.git/config'), null);
  assert.equal(resolveSafeStaticPath(ROOT, '/.env'), null);
  assert.equal(resolveSafeStaticPath(ROOT, '/.opengames/tmp/x.mjs'), null);
  assert.ok(resolveSafeStaticPath(ROOT, '/index.html')?.endsWith('index.html'));
});

test('asset-norm.mjs applies GLTF node translation/scale when computing bounding boxes', () => {
  const gltf = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, translation: [10, 0, 0], scale: [2, 2, 2] }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    accessors: [{ type: 'VEC3', componentType: 5126, count: 8, min: [-1, -1, -1], max: [1, 1, 1] }],
  };
  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  while (jsonBuf.length % 4 !== 0) jsonBuf = Buffer.concat([jsonBuf, Buffer.from([0x20])]);
  const totalLen = 12 + 8 + jsonBuf.length;
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);
  header.writeUInt32LE(jsonBuf.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  const glb = Buffer.concat([header, jsonBuf]);

  const info = inspectGlbBuffer(glb);
  assert.deepEqual(info.bounds.min, [8, -2, -2]);
  assert.deepEqual(info.bounds.max, [12, 2, 2]);
  assert.equal(info.bounds.maxExtent, 4);
});

test('pack.mjs cleans stale files, writes content-hashed sw.js + PWA zip, and branch.mjs rejects ".." tokens', async () => {
  assert.throws(() => resolveBranchTarget('foo..bar'), (err) => err.code === 'INVALID_BRANCH_TOKEN');

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'og-pack-pwa-'));
  try {
    const gamesDir = path.join(tmpRoot, 'games');
    const outDir = path.join(tmpRoot, 'out');
    const gameDir = path.join(gamesDir, 'pwa-demo');
    fs.mkdirSync(path.join(gameDir, 'dist'), { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'stale.ts'), 'export const leak = 1;', 'utf8');
    fs.writeFileSync(
      path.join(gameDir, 'game.json'),
      JSON.stringify({
        id: 'pwa-demo',
        title: 'PWA Demo',
        description: 'Polished test title used to validate PWA service-worker cache busting and stale file cleanup.',
        genre: 'Arcade',
        mode: '2d',
        quality: 'polished',
        howToPlay: ['Move smoothly across the arena to collect crystals.', 'Dodge incoming enemy hazards to extend your run.'],
        controls: [{ action: 'Move', keys: 'WASD' }],
        inputs: ['keyboard'],
        languages: ['en'],
      }),
      'utf8',
    );
    fs.writeFileSync(path.join(gameDir, 'dist', 'index.html'), '<!doctype html><html><HEAD></HEAD><BODY></BODY></html>', 'utf8');

    const res = await packGame('pwa-demo', { gamesDir, target: 'pwa', out: outDir });
    assert.equal(res.count, 1);
    assert.equal(fs.existsSync(path.join(outDir, 'stale.ts')), false, 'Stale files must be cleaned before packing');
    assert.ok(fs.existsSync(path.join(outDir, 'pwa-demo-pwa.zip')), 'Expected PWA zip archive');
    const sw = fs.readFileSync(path.join(outDir, 'sw.js'), 'utf8');
    assert.match(sw, /const CACHE = 'og-pwa-demo-[a-f0-9]{10}'/);
    assert.match(sw, /caches\.delete/);
    const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
    assert.match(html, /manifest\.webmanifest/);
    assert.match(html, /serviceWorker\.register/);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('game-schema & craft-stages support custom themes, canvas2d, zero-bloom, and non-avatar genreProfiles', () => {
  const valid = validateGameJson(
    {
      id: 'herb-garden',
      title: 'Herb Garden',
      description: 'Hand-illustrated botanical cluster puzzle built on Canvas2D with tactile parchment visuals and zero bloom.',
      genre: 'Puzzle',
      genreProfile: 'pointer-puzzle',
      mode: 'canvas2d',
      preset: 'custom',
      musicMood: 'none',
      stage: 'demo',
      quality: 'polished',
      howToPlay: ['Click matching botanical clusters on the board to clear tiles.', 'Reach the target score before running out of moves.'],
      controls: [{ action: 'Select', keys: 'Left Click / Tap' }],
      inputs: ['mouse', 'touch', 'keyboard'],
      languages: ['en'],
      dev: { playQuery: 'dev=1&auto=1&bot=1' },
    },
    'herb-garden',
  );
  assert.equal(valid.valid, true, `Expected valid custom canvas2d meta, got ${valid.errors.join('; ')}`);

  const pass = evaluateCraftMetrics(
    {
      backend: 'custom',
      heroScreenWidthPx: 0,
      heroScreenHeightPx: 0,
      heroScreenSizePx: 0,
      focalSubjectSizePx: 48,
      rawPrimitiveActors: 0,
      boundTextures: 0,
      litMaterialsOrSubparts: 16,
      depthLayers: 3,
      bloomThreshold: 0,
      bloomStrength: 0,
      debugGridActive: false,
      bespokeHudMounted: true,
    },
    { dominantBucketPct: 45, whiteBlowoutPct: 0.5 },
    { genre: 'Puzzle', genreProfile: 'pointer-puzzle' },
  );
  assert.equal(pass.ok, true, `Expected pointer-puzzle zero-bloom 3-layer metrics to pass: ${JSON.stringify(pass.violations)}`);

  // Light-paper zero-bloom art styles allow crisp paper highlights up to 45%, while bloomed or dark styles stay <= 6%
  const mangaMetrics = { backend: 'custom', heroScreenSizePx: 0, focalSubjectSizePx: 48, rawPrimitiveActors: 0, boundTextures: 0, litMaterialsOrSubparts: 12, depthLayers: 3, bloomThreshold: 1, bloomStrength: 0, debugGridActive: false, bespokeHudMounted: true };
  assert.equal(evaluateCraftMetrics(mangaMetrics, { dominantBucketPct: 50, whiteBlowoutPct: 22 }, { genreProfile: 'pointer-puzzle', artStyle: 'ink-cel-manga' }).ok, true);
  assert.equal(evaluateCraftMetrics({ ...mangaMetrics, bloomStrength: 0.15, bloomThreshold: 0.9 }, { dominantBucketPct: 50, whiteBlowoutPct: 22 }, { genreProfile: 'pointer-puzzle', artStyle: 'ink-cel-manga' }).ok, false);
  assert.equal(evaluateCraftMetrics(mangaMetrics, { dominantBucketPct: 50, whiteBlowoutPct: 12 }, { genreProfile: 'pointer-puzzle', artStyle: 'neon-cyber' }).ok, false);

  const fail = evaluateCraftMetrics(
    {
      backend: 'custom',
      heroScreenWidthPx: 0,
      heroScreenHeightPx: 0,
      heroScreenSizePx: 0,
      focalSubjectSizePx: 20,
      rawPrimitiveActors: 2,
      boundTextures: 0,
      litMaterialsOrSubparts: 2,
      depthLayers: 2,
      bloomThreshold: 0,
      bloomStrength: 0,
      debugGridActive: false,
      bespokeHudMounted: true,
    },
    { dominantBucketPct: 45, whiteBlowoutPct: 0.5 },
    { genre: 'Puzzle', genreProfile: 'pointer-puzzle' },
  );
  assert.equal(fail.ok, false);
  const codes = new Set(fail.violations.map((v) => v.code));
  assert.ok(codes.has('HERO_TOO_SMALL'));
  assert.ok(codes.has('RAW_PRIMITIVE_ACTORS'));
  assert.ok(codes.has('INSUFFICIENT_DEPTH_LAYERS'));
});

test('primaryViewportForMeta honors portrait orientation and runAgencyProbe flags autoplay vs healthy agency', () => {
  assert.deepEqual(primaryViewportForMeta({ viewport: { orientation: 'portrait' } }), { width: 720, height: 1280 });
  assert.deepEqual(primaryViewportForMeta({ viewport: { orientation: 'landscape' } }), { width: 1280, height: 720 });

  const healthyEngine = {
    runHeadlessSimulation: (_c, opts) => ({
      finalSnapshot: {
        score: !opts.useBot ? 0 : opts.skill > 0.5 ? 500 : 180,
        time: 30,
        mode: 'playing',
      },
    }),
  };
  const healthy = runAgencyProbe(healthyEngine, {}, { steps: 600, seed: 1, agencySeeds: 3 });
  assert.equal(healthy.ok, true);
  assert.equal(healthy.findings.length, 0);

  const autoplayEngine = {
    runHeadlessSimulation: () => ({
      finalSnapshot: { score: 100, time: 10, mode: 'victory' },
    }),
  };
  const bad = runAgencyProbe(autoplayEngine, {}, { steps: 600, seed: 1, agencySeeds: 2 });
  assert.equal(bad.ok, false);
  assert.ok(bad.findings.some((f) => f.code === 'IDLE_WINS_AUTOPLAY'));
});

test('game-schema validates 14-axis matrix fields, --preview dry-run, and 6 diverse corners with portal-safe copy', () => {
  const baseMeta = {
    id: 'matrix-check',
    title: 'Matrix Check',
    description: 'Cross-genre verification title exercising composable art, genre, play style, camera, and orientation fields cleanly.',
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
  assert.equal(validateGameJson({ ...baseMeta, artStyle: 'invalid-art' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, genreId: 'invalid-genre' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, playStyle: 'invalid-play' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, cameraStyle: 'invalid-cam' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, setting: 'invalid-setting' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, loopStyle: 'invalid-loop' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, audioStyle: 'invalid-audio' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, physicsModel: 'invalid-phys' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, playerMode: 'invalid-players' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, difficultyCurve: 'invalid-diff' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, worldGen: 'invalid-worldgen' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, hudStyle: 'invalid-hud' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, tone: 'invalid-tone' }, 'matrix-check').valid, false);
  assert.equal(validateGameJson({ ...baseMeta, viewport: { width: 720, height: 1280, orientation: 'diagonal' } }, 'matrix-check').valid, false);

  const prev = previewGameBlueprint({ fromPrompt: 'cozy underwater watercolor puzzle with diegetic hud' });
  assert.equal(prev.preview, true);
  assert.equal(prev.blueprint.setting, 'underwater-abyss');
  assert.equal(prev.blueprint.art, 'watercolor-storybook');
  assert.equal(prev.blueprint.hudStyle, 'diegetic-world');
  assert.equal(prev.blueprint.tone, 'cozy-wholesome');
  assert.equal(prev.howToPlay.length, 3);

  const corners = [
    { name: '8-bit pixel platformer', input: { art: 'pixel-8bit', genre: 'platformer-metroidvania' }, check: (b) => assert.equal(b.craftTargets.pixelArt, true) },
    { name: 'parchment card deckbuilder', input: { art: 'hand-painted-parchment', genre: 'card-deckbuilder' }, check: (b) => { assert.equal(b.mode, 'canvas2d'); assert.equal(b.craftTargets.bloomStrength, 0); } },
    { name: 'dark-gothic 3D FPS', input: { art: 'dark-gothic', genre: 'fps-tps-shooter' }, check: (b) => { assert.equal(b.mode, '3d'); assert.equal(b.pointerLock, true); } },
    { name: 'vertical portrait bullet-hell', input: { genre: 'shmup-bullet-hell', camera: 'vertical-scroll', orientation: 'portrait' }, check: (b) => { assert.equal(b.viewport.width, 720); assert.equal(b.viewport.height, 1280); } },
    { name: 'ink-cel tactical SRPG', input: { art: 'ink-cel-manga', genre: 'tactical-srpg' }, check: (b) => { assert.equal(b.play, 'turn-based'); assert.equal(b.craftTargets.bloomStrength, 0); } },
    { name: 'cozy pastel idle tycoon', input: { art: 'cozy-pastel', genre: 'tycoon-idle' }, check: (b) => { assert.equal(b.play, 'idle-incremental'); assert.equal(b.mode, 'canvas2d'); } },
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
    assert.ok(md.includes(bp.playbook) && md.includes(bp.art));
  }
  assert.match(formatMatrixSummary(), /HUD & UI Styles \(9\)/);
  assert.match(formatMatrixSummary(), /Narrative Tones \(8\)/);

  // Every ArtStyleId (21) and SettingId (16) maps to a valid offline WebGL2 backdrop preset
  assert.equal(BACKDROP_PRESETS.length, 8);
  for (const art of ART_STYLE_IDS) {
    assert.ok(BACKDROP_PRESETS.includes(resolveBackdropPreset({ art })), `Art style "${art}" missing backdrop mapping`);
  }
  for (const setting of SETTING_IDS) {
    assert.ok(BACKDROP_PRESETS.includes(resolveBackdropPreset({ setting })), `Setting "${setting}" missing backdrop mapping`);
  }
  assert.equal(resolveBackdropPreset({ art: 'dark-gothic' }), 'gothic-cathedral');
  assert.equal(resolveBackdropPreset({ setting: 'underwater-abyss' }), 'abyssal-ocean');
  assert.equal(resolveBackdropPreset({ preset: 'deep-nebula', art: 'cozy-pastel' }), 'deep-nebula');
});

test('E2E 14-axis scaffold across all 4 starter templates passes TS audit, headless sim determinism, and catalog preservation', async () => {
  const tmpGames = fs.mkdtempSync(path.join(os.tmpdir(), 'og-matrix-e2e-'));
  try {
    const cases = [
      { slug: 'e2d-shmup', opts: { genreId: 'shmup-bullet-hell', art: 'synthwave-vapor', orientation: 'portrait', hudStyle: 'arcade-marquee', tone: 'arcade-kinetic' }, expectMode: '2d', checkCart: /orientation:\s*'portrait'/ },
      { slug: 'e3d-fps', opts: { genreId: 'fps-tps-shooter', art: 'dark-gothic', hudStyle: 'cockpit-mfd', tone: 'tense-suspense' }, expectMode: '3d', checkCart: /pointerLock:\s*true/ },
      { slug: 'ec2d-deck', opts: { genreId: 'card-deckbuilder', art: 'hand-painted-parchment', hudStyle: 'parchment-ribbon', tone: 'melancholic-poetic' }, expectMode: 'canvas2d', checkCart: /hudStyle:\s*'parchment-ribbon'/ },
      { slug: 'eblk-art', opts: { archetype: 'blank', art: 'minimalist-bauhaus', hudStyle: 'minimal-floating', tone: 'whimsical-playful' }, expectMode: 'canvas2d', checkCart: /tone:\s*'whimsical-playful'/ },
    ];
    for (const c of cases) {
      const res = scaffoldNewGame({ slug: c.slug, ...c.opts, gamesDir: tmpGames, writeCatalog: false });
      assert.equal(res.mode, c.expectMode);
      const gameDir = path.join(tmpGames, c.slug);
      const cartSrc = fs.readFileSync(path.join(gameDir, 'src', 'cartridge.ts'), 'utf8');
      assert.match(cartSrc, c.checkCart, `${c.slug}: cartridge.ts missing expected patched field`);
      const designMd = fs.readFileSync(path.join(gameDir, 'DESIGN.md'), 'utf8');
      assert.match(designMd, /14-Axis Composable Universal Matrix/);
      // Scan every scaffolded TS file with audit.mjs TS scanner (zero violations!)
      const walk = (dir) => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) { walk(full); continue; }
          if (!ent.name.endsWith('.ts')) continue;
          const rel = path.relative(gameDir, full).replace(/\\/g, '/');
          const scan = scanTsSource(fs.readFileSync(full, 'utf8'), rel);
          assert.equal(scan.violations.length, 0, `${c.slug}/${rel} audit violations: ${JSON.stringify(scan.violations)}`);
        }
      };
      walk(path.join(gameDir, 'src'));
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
  } finally {
    fs.rmSync(tmpGames, { recursive: true, force: true });
  }
});
