/**
 * Automated Anti-Rubbish Toolchain Verification Suite.
 * Run via: `node --test tools/tools.test.mjs tools/anti-rubbish.test.mjs`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { ROOT, countLines, walkFiles } from './lib/cli.mjs';
import { analyzeRgbaBuffer } from './lib/image-utils.mjs';
import { WARN_LINES, MAX_LINES, scanTsSource, auditGame } from './audit.mjs';
import {
  minHeroPxForGenre,
  evaluateCraftMetrics,
  STAGE_NAMES,
  CORE_STAGE_NAMES,
} from './check.mjs';
import { packGame } from './pack.mjs';
import {
  BACKDROP_PRESETS,
  getArtStatus,
  validateImagePrompt,
  generateArtImage,
  bakeBackdrop,
} from './art.mjs';
import { computeSrcLocByFolder, scanForbiddenWords } from './review.mjs';

function readPngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.readUInt32BE(0), 0x89504e47, 'Expected PNG magic signature');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

test('Negative Rubbish-Trap 1 (audit.mjs): repeals 340-LOC choke (allows 800-LOC modules) while rejecting raw 3D primitives and missing mountHud', () => {
  assert.equal(WARN_LINES, 750);
  assert.equal(MAX_LINES, 900);

  // 800-line rich domain module must NOT fail (only emits a soft warning above 750, zero violations)
  const module800 = Array.from({ length: 800 }, (_, i) => `export const waveRule${i} = ${i};`).join('\n');
  const scan800 = scanTsSource(module800, 'src/sim/domain.ts');
  assert.equal(scan800.violations.length, 0, '800-line module must pass without FILE_TOO_LONG violation');
  assert.equal(scan800.warnings.length, 1);
  assert.equal(scan800.warnings[0].code, 'FILE_NEAR_LIMIT');

  const tmpGames = fs.mkdtempSync(path.join(os.tmpdir(), 'og-audit-trap-'));
  try {
    const tsconfigObj = {
      extends: path.join(ROOT, 'tsconfig.base.json').replace(/\\/g, '/'),
      include: ['src/**/*.ts'],
    };

    // Trap A: Polished 3D game using raw `new THREE.SphereGeometry` without GLB/PBR/12-part rig AND omitting `mountHud`
    const badDir = path.join(tmpGames, 'rubbish-spheres');
    fs.mkdirSync(path.join(badDir, 'src', 'render'), { recursive: true });
    fs.writeFileSync(path.join(badDir, 'game.json'), JSON.stringify({ id: 'rubbish-spheres', quality: 'polished', mode: '3d' }), 'utf8');
    fs.writeFileSync(path.join(badDir, 'tsconfig.json'), JSON.stringify(tsconfigObj, null, 2), 'utf8');
    fs.writeFileSync(
      path.join(badDir, 'src', 'render', 'scene.ts'),
      [
        "import { THREE } from '@engine/3d';",
        'export function buildPlaceholderActor(): THREE.Mesh {',
        '  const geom = new THREE.SphereGeometry(0.5, 12, 12);',
        '  return new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ color: 0xff0000 }));',
        '}',
      ].join('\n'),
      'utf8',
    );
    fs.writeFileSync(
      path.join(badDir, 'src', 'cartridge.ts'),
      `${module800}\nexport const ok800 = waveRule799;\n`,
      'utf8',
    );

    const badAudit = auditGame('rubbish-spheres', tmpGames);
    assert.equal(badAudit.ok, false);
    const badCodes = new Set(badAudit.violations.map((v) => v.code));
    assert.ok(badCodes.has('RAW_PRIMITIVE_3D_GEOMETRY'), 'Expected RAW_PRIMITIVE_3D_GEOMETRY violation');
    assert.ok(badCodes.has('MISSING_BESPOKE_HUD'), 'Expected MISSING_BESPOKE_HUD violation');
    assert.ok(!badCodes.has('FILE_TOO_LONG'), '800-line file must not trigger FILE_TOO_LONG');

    const rawViolation = badAudit.violations.find((v) => v.code === 'RAW_PRIMITIVE_3D_GEOMETRY');
    assert.match(rawViolation.suggestedFix, /blender\.mjs/);
    assert.match(rawViolation.suggestedFix, /loadNormalizedGlb/);

    // Clean Polished 3D fixture with GLB loader reference + mountHud + 800-line module passes 100%
    const goodDir = path.join(tmpGames, 'crafted-turret');
    fs.mkdirSync(path.join(goodDir, 'src', 'render'), { recursive: true });
    fs.writeFileSync(path.join(goodDir, 'game.json'), JSON.stringify({ id: 'crafted-turret', quality: 'polished', mode: '3d' }), 'utf8');
    fs.writeFileSync(path.join(goodDir, 'tsconfig.json'), JSON.stringify(tsconfigObj, null, 2), 'utf8');
    fs.writeFileSync(
      path.join(goodDir, 'src', 'render', 'scene.ts'),
      [
        "import { THREE } from '@engine/3d';",
        'export function loadNormalizedGlb(id: string): string { return id; }',
        'export function makeBoundsHelper(): THREE.BoxGeometry {',
        '  loadNormalizedGlb("hero-turret");',
        '  return new THREE.BoxGeometry(1, 1, 1);',
        '}',
      ].join('\n'),
      'utf8',
    );
    fs.writeFileSync(
      path.join(goodDir, 'src', 'cartridge.ts'),
      `${module800}\nexport const hudSpec = { mountHud: () => ({ update() {} }) };\n`,
      'utf8',
    );

    const goodAudit = auditGame('crafted-turret', tmpGames);
    assert.equal(goodAudit.ok, true, JSON.stringify(goodAudit.violations));
  } finally {
    fs.rmSync(tmpGames, { recursive: true, force: true });
  }
});

test('Negative Rubbish-Trap 2 (20-stage craft evaluator & pixel histogram): rejects tiny hero, raw primitives, debug grid, missing HUD, white blowout, and empty void', () => {
  assert.equal(CORE_STAGE_NAMES.length, 16);
  assert.equal(STAGE_NAMES.length, 20);
  assert.equal(minHeroPxForGenre('Platformer'), 64);
  assert.equal(minHeroPxForGenre('Arcade Brawler'), 64);
  assert.equal(minHeroPxForGenre('Tactical Tower Defense'), 48);

  // Synthetic 10x10 pixel buffer with 90% single dark background bucket + 10% blown-out pure white (250, 250, 250)
  const rgba = new Uint8ClampedArray(10 * 10 * 4);
  for (let i = 0; i < 100; i++) {
    const o = i * 4;
    if (i < 10) {
      rgba[o] = 250; rgba[o + 1] = 250; rgba[o + 2] = 250; rgba[o + 3] = 255;
    } else {
      rgba[o] = 5; rgba[o + 1] = 7; rgba[o + 2] = 11; rgba[o + 3] = 255;
    }
  }
  const hist = analyzeRgbaBuffer(rgba, 10, 10);
  assert.equal(hist.whiteBlowoutPct, 10);
  assert.equal(hist.dominantBucketPct, 90);

  // Rubbish visual metrics + muddy bloom / empty void histogram must trigger every single expected violation!
  const rubbishMetrics = {
    backend: '3d',
    heroScreenWidthPx: 16,
    heroScreenHeightPx: 18,
    heroScreenSizePx: 18,
    boundTextures: 0,
    litMaterialsOrSubparts: 2,
    rawPrimitiveActors: 2,
    depthLayers: 1,
    trianglesOrInstances: 120,
    bloomThreshold: 0.85,
    bloomStrength: 0.30,
    debugGridActive: true,
    bespokeHudMounted: false,
  };
  const rubbishStats = {
    whiteBlowoutPct: 11.5,
    dominantBucketPct: 91.0,
  };

  const trapRes = evaluateCraftMetrics(rubbishMetrics, rubbishStats, { genre: 'Action' });
  assert.equal(trapRes.ok, false);
  const codes = new Set(trapRes.violations.map((v) => v.code));
  assert.ok(codes.has('HERO_TOO_SMALL'), 'Must reject heroScreenSizePx: 18 (< 48px)');
  assert.ok(codes.has('EMPTY_VOID_DOMINANT_BG'), 'Must reject dominantBucketPct: 91.0 (> 82%)');
  assert.ok(codes.has('RAW_PRIMITIVE_ACTORS'), 'Must reject rawPrimitiveActors: 2');
  assert.ok(codes.has('DEBUG_GRID_ACTIVE'), 'Must reject debugGridActive: true');
  assert.ok(codes.has('MISSING_BESPOKE_HUD'), 'Must reject bespokeHudMounted: false');
  assert.ok(codes.has('WHITE_BLOWOUT_WASHOUT'), 'Must reject whiteBlowoutPct: 11.5 (> 6%)');

  // Platformer requires 64px hero (54px passes Action, fails Platformer)
  const healthyBase = {
    backend: '3d',
    heroScreenWidthPx: 50,
    heroScreenHeightPx: 54,
    heroScreenSizePx: 54,
    boundTextures: 3,
    litMaterialsOrSubparts: 8,
    rawPrimitiveActors: 0,
    depthLayers: 5,
    trianglesOrInstances: 4200,
    bloomThreshold: 0.90,
    bloomStrength: 0.24,
    debugGridActive: false,
    bespokeHudMounted: true,
  };
  const healthyStats = { whiteBlowoutPct: 1.2, dominantBucketPct: 44.0 };
  assert.equal(evaluateCraftMetrics(healthyBase, healthyStats, { genre: 'Action' }).ok, true);
  assert.equal(evaluateCraftMetrics(healthyBase, healthyStats, { genre: 'Precision Platformer' }).ok, false);

  // Also reject excessive bloomStrength (> 0.26), low bloomThreshold (< 0.88), insufficient depthLayers (< 5), and flat 2D primitives
  assert.equal(evaluateCraftMetrics({ ...healthyBase, bloomStrength: 0.30 }, healthyStats).ok, false);
  assert.equal(evaluateCraftMetrics({ ...healthyBase, bloomThreshold: 0.82 }, healthyStats).ok, false);
  assert.equal(evaluateCraftMetrics({ ...healthyBase, depthLayers: 3 }, healthyStats).ok, false);
  assert.equal(
    evaluateCraftMetrics({ ...healthyBase, backend: '2d', boundTextures: 0, litMaterialsOrSubparts: 3 }, healthyStats).ok,
    false,
  );
});

test('Negative Rubbish-Trap 3 (pack.mjs): blocks packaging quality="prototype" unless --allow-prototype is passed', async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'og-pack-trap-'));
  try {
    const gamesDir = path.join(tmpRoot, 'games');
    const outDir = path.join(tmpRoot, 'out');
    const gameDir = path.join(gamesDir, 'proto-box');
    fs.mkdirSync(path.join(gameDir, 'dist'), { recursive: true });
    fs.writeFileSync(
      path.join(gameDir, 'game.json'),
      JSON.stringify({
        id: 'proto-box',
        title: 'Proto Box',
        description: 'Internal rapid prototype used solely to verify release packaging blocks prototype quality builds.',
        genre: 'Arcade',
        mode: '2d',
        quality: 'prototype',
        howToPlay: ['Move around the test arena to dodge incoming obstacles.', 'Collect energy cells to extend the prototype timer.'],
        controls: [{ action: 'Move', keys: 'WASD' }],
        inputs: ['keyboard'],
        languages: ['en'],
      }),
      'utf8',
    );
    fs.writeFileSync(path.join(gameDir, 'dist', 'index.html'), '<!doctype html><html><head></head><body><canvas></canvas></body></html>', 'utf8');

    await assert.rejects(
      () => packGame('proto-box', { gamesDir, target: 'single', out: outDir }),
      (err) => err.code === 'PROTOTYPE_RELEASE_BLOCKED',
    );

    const allowed = await packGame('proto-box', {
      gamesDir,
      target: 'single',
      out: outDir,
      allowPrototype: true,
    });
    assert.equal(allowed.count, 1);
    assert.ok(fs.existsSync(path.join(outDir, 'index.html')));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('art.mjs & review.mjs: prompt hygiene, offline WebGL2 backdrop baker, LOC folder counter, and forbidden word scanner', async () => {
  const status = getArtStatus({});
  assert.equal(status.ok, true);
  assert.equal(typeof status.localBakers.blender.available, 'boolean');
  assert.deepEqual(status.localBakers.backdropBaker.presets, [...BACKDROP_PRESETS]);

  // Prompt hygiene rejects franchise copycat & missing "no text, no watermark"
  assert.throws(
    () => validateImagePrompt('Super Mario style mushroom castle, no text, no watermark'),
    (err) => err.code === 'PROMPT_HYGIENE_COPYCAT',
  );
  assert.throws(
    () => validateImagePrompt('Hand-painted obsidian citadel under aurora sky'),
    (err) => err.code === 'PROMPT_HYGIENE_MISSING_GUARD',
  );
  assert.equal(
    validateImagePrompt('Hand-painted obsidian citadel under aurora sky, no text, no watermark'),
    'Hand-painted obsidian citadel under aurora sky, no text, no watermark',
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-art-review-test-'));
  try {
    // Unconfigured OPENAI_API_KEY returns actionable setup + offline procedural guidance
    await assert.rejects(
      () => generateArtImage({
        prompt: 'Stylized brass clockwork sentinel, no text, no watermark',
        out: path.join(tmpDir, 'sentinel.png'),
        env: {},
      }),
      (err) => err.code === 'ART_PROVIDER_UNCONFIGURED' && Array.isArray(err.details?.offlineGuidance),
    );

    // Offline WebGL2 backdrop baker renders valid atmospheric PNG
    const backdropOut = path.join(tmpDir, 'twilight.png');
    const baked = await bakeBackdrop({ preset: 'twilight-sky', out: backdropOut, w: 320, h: 180, seed: 7 });
    assert.equal(baked.ok, true);
    const dims = readPngSize(backdropOut);
    assert.equal(dims.width, 320);
    assert.equal(dims.height, 180);

    // review.mjs LOC counter + forbidden word scanner (`TODO`, `placeholder`, `gacha`, `lootbox`, `vip`, `gems`)
    const fakeGame = path.join(tmpDir, 'suspect-game');
    fs.mkdirSync(path.join(fakeGame, 'src', 'sim'), { recursive: true });
    fs.mkdirSync(path.join(fakeGame, 'src', 'ui'), { recursive: true });
    fs.writeFileSync(path.join(fakeGame, 'game.json'), '{"id":"suspect-game","description":"Buy VIP gems lootbox"}', 'utf8');
    fs.writeFileSync(path.join(fakeGame, 'src', 'sim', 'world.ts'), '// TODO: replace placeholder\nexport const gacha = 1;\n', 'utf8');
    fs.writeFileSync(path.join(fakeGame, 'src', 'ui', 'hud.ts'), 'export function mountHud() {\n  const pickup = "collect radiant gems";\n  return { pickup, update() {} };\n}\n', 'utf8');

    const loc = computeSrcLocByFolder(path.join(fakeGame, 'src'));
    assert.equal(loc.totalFiles, 2);
    assert.equal(loc.byFolder.sim.loc, 2);
    assert.equal(loc.byFolder.ui.loc, 4);

    const hits = scanForbiddenWords(fakeGame);
    const foundWords = new Set(hits.map((h) => h.word.toLowerCase()));
    for (const w of ['todo', 'placeholder', 'gacha', 'lootbox', 'vip', 'gems']) {
      assert.ok(foundWords.has(w), `Expected forbidden word "${w}" to be detected`);
    }
    assert.equal(hits.some((h) => h.file.endsWith('hud.ts')), false, 'Gameplay pickup "gems" should not false-positive');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('tools/ file size invariant: every .mjs and .py file in tools/ stays strictly < 420 lines', () => {
  const files = walkFiles(path.join(ROOT, 'tools'), (_full, name) => /\.(?:mjs|py)$/i.test(name));
  for (const f of files) {
    const count = countLines(fs.readFileSync(f, 'utf8'));
    assert.ok(count < 420, `${path.relative(ROOT, f)} is ${count} lines (must be < 420)`);
  }
});
