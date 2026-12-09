/**
 * Captures single or multi-step (`--steps 2,10,30`) gameplay screenshots and optional `640x360` `thumb.jpg`.
 * Fails with non-zero exit on any console, uncaught page, or network error.
 *
 * Usage:
 *   node tools/shot.mjs <slug> [--steps 2,10,30] [--query "..."] [--w 1280] [--h 720] [--out <path>] [--file] [--thumb] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  GAMES_DIR,
  resolveGame,
  readGameJson,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { launchSession, openPage, saveThumbJpeg, sleep } from './lib/browser-harness.mjs';
import { buildGame } from './build.mjs';

function mergeManualQuery(baseQuery) {
  const params = new URLSearchParams(String(baseQuery || 'dev=1&auto=1&bot=1').replace(/^\?/, ''));
  if (!params.has('dev')) params.set('dev', '1');
  if (!params.has('auto')) params.set('auto', '1');
  if (!params.has('manual')) params.set('manual', '1');
  return params.toString();
}

export async function captureShots(slug, opts = {}) {
  const canonical = resolveGame(slug);
  const dir = path.join(GAMES_DIR, canonical);
  const distFile = path.join(dir, 'dist', 'index.html');
  if (!fs.existsSync(distFile)) {
    await buildGame(canonical);
  }
  const meta = readGameJson(canonical);
  const width = Number(opts.w || 1280);
  const height = Number(opts.h || 720);
  const stepList = opts.steps
    ? String(opts.steps)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n >= 0)
        .sort((a, b) => a - b)
    : [2];

  const query = opts.query
    ? String(opts.query)
    : mergeManualQuery(meta?.dev?.playQuery || 'dev=1&auto=1&bot=1');

  const session = await launchSession({ gpu: opts.gpu });
  try {
    const driver = await openPage(session, `games/${canonical}/dist/index.html`, {
      width,
      height,
      file: Boolean(opts.file),
      query,
    });
    try {
      await driver.load(query);
      await driver.waitForReady();

      let currentSec = 0;
      const shots = [];
      const shotsDir = path.join(dir, '.shots');
      fs.mkdirSync(shotsDir, { recursive: true });

      for (let i = 0; i < stepList.length; i++) {
        const targetSec = stepList[i];
        const delta = Math.max(0, targetSec - currentSec);
        if (delta > 0) {
          await driver.page.evaluate((dt) => window.__GAME__?.step(dt), delta);
          currentSec = targetSec;
        }
        await sleep(35);

        let outPath;
        if (opts.out && stepList.length === 1) {
          outPath = path.isAbsolute(opts.out) ? opts.out : path.resolve(ROOT, opts.out);
        } else {
          const outDir = opts.out
            ? (path.isAbsolute(opts.out) ? opts.out : path.resolve(ROOT, opts.out))
            : shotsDir;
          outPath = path.join(outDir, stepList.length === 1 ? 'shot.png' : `shot-${String(i + 1).padStart(2, '0')}-${targetSec}s.png`);
        }

        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        await driver.page.screenshot({ path: outPath, type: 'png' });
        const stats = await driver.frameStats();
        const snap = await driver.page.evaluate(() => window.__GAME__?.renderToText?.() ?? null);

        shots.push({
          atSeconds: targetSec,
          file: path.relative(ROOT, outPath).replace(/\\/g, '/'),
          stats,
          mode: snap?.mode ?? null,
          score: snap?.score ?? null,
        });
      }

      let thumb = null;
      if (opts.thumb) {
        const thumbPath = path.join(dir, 'thumb.jpg');
        const saved = await saveThumbJpeg(driver.page, thumbPath, 640, 360, 0.9);
        thumb = {
          file: path.relative(ROOT, saved.outPath).replace(/\\/g, '/'),
          width: saved.width,
          height: saved.height,
          bytes: saved.bytes,
        };
      }

      if (driver.errors.length > 0) {
        const err = new Error(`Page reported ${driver.errors.length} error(s): ${driver.errors[0].type}: ${driver.errors[0].text}`);
        err.code = 'PAGE_RUNTIME_ERROR';
        err.details = { errors: driver.errors, shots };
        throw err;
      }

      return {
        slug: canonical,
        gpu: session.gpu,
        renderer: session.renderer,
        fileMode: Boolean(opts.file),
        shots,
        ...(thumb ? { thumb } : {}),
      };
    } finally {
      await driver.close();
    }
  } finally {
    await session.close();
  }
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/shot.mjs <slug> [--steps 2,10,30] [--query "..."] [--w 1280] [--h 720] [--out <path>] [--file] [--thumb] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const res = await captureShots(slug, {
      steps: typeof args.steps === 'string' ? args.steps : undefined,
      query: typeof args.query === 'string' ? args.query : undefined,
      w: args.w ? Number(args.w) : 1280,
      h: args.h ? Number(args.h) : 720,
      out: typeof args.out === 'string' ? args.out : undefined,
      file: Boolean(args.file),
      thumb: Boolean(args.thumb),
      gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
    });
    emitResult(res, isJson, (d) =>
      `[shot] ${d.slug}: captured ${d.shots.length} shot(s) (${d.shots.map((s) => s.file).join(', ')})${d.thumb ? ` + ${d.thumb.file}` : ''}`);
  } catch (err) {
    failResult(err?.code || 'SHOT_FAILED', err?.message || String(err), err?.suggestedFix || '', err?.details || {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
