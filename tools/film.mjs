/**
 * Steps N frames of bot-driven gameplay (default `--every 5 --frames 9` with `dev=1&auto=1&bot=1&manual=1`)
 * and stitches a crisp labelled 3x3 PNG contact sheet to `games/<slug>/.shots/contact-sheet.png`.
 *
 * Usage:
 *   node tools/film.mjs <slug> [--every 5] [--frames 9] [--query "..."] [--w 1280] [--h 720] [--out <path>] [--json]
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
import { launchSession, openPage, tileContactSheet, sleep } from './lib/browser-harness.mjs';
import { buildGame } from './build.mjs';

function buildFilmQuery(baseQuery) {
  const params = new URLSearchParams(String(baseQuery || '').replace(/^\?/, ''));
  params.set('dev', '1');
  params.set('auto', '1');
  params.set('bot', '1');
  params.set('manual', '1');
  return params.toString();
}

export async function recordContactSheet(slug, opts = {}) {
  const canonical = resolveGame(slug);
  const dir = path.join(GAMES_DIR, canonical);
  const distFile = path.join(dir, 'dist', 'index.html');
  if (!fs.existsSync(distFile)) {
    await buildGame(canonical);
  }
  const meta = readGameJson(canonical);
  const every = Math.max(0.1, Number(opts.every ?? 5));
  const frameCount = Math.max(1, Math.trunc(Number(opts.frames ?? 9)));
  const cols = Math.max(1, Math.trunc(Number(opts.cols ?? 3)));
  const width = Number(opts.w || 1280);
  const height = Number(opts.h || 720);
  const query = opts.query ? String(opts.query) : buildFilmQuery(meta?.dev?.playQuery);
  const outPath = opts.out
    ? (path.isAbsolute(opts.out) ? opts.out : path.resolve(ROOT, opts.out))
    : path.join(dir, '.shots', 'contact-sheet.png');

  const ownSession = !opts.session;
  const session = opts.session ?? await launchSession({ gpu: opts.gpu });
  try {
    const driver = await openPage(session, `games/${canonical}/dist/index.html`, { width, height, query });
    try {
      await driver.load(query);
      await driver.waitForReady();

      /** @type {{ buffer: Buffer, label: string }[]} */
      const captured = [];
      const timeline = [];
      let totalSec = 0;

      for (let i = 0; i < frameCount; i++) {
        await driver.page.evaluate((dt) => window.__GAME__?.step(dt), every);
        totalSec = +(totalSec + every).toFixed(2);
        await sleep(25);

        const snap = await driver.page.evaluate(() => window.__GAME__?.renderToText?.() ?? null);
        const buffer = await driver.page.screenshot({ type: 'png' });
        const stats = await driver.frameStats();
        const simTime = snap?.time !== undefined ? `${Number(snap.time).toFixed(1)}s` : `${totalSec}s`;
        const mode = snap?.mode ?? 'unknown';
        const score = snap?.score ?? 0;
        const label = `#${i + 1} t=${simTime} ${mode} score=${score}`;

        captured.push({ buffer, label });
        timeline.push({
          frame: i + 1,
          stepSeconds: totalSec,
          simTime: snap?.time ?? totalSec,
          tick: snap?.tick ?? null,
          mode,
          score,
          stats,
        });
      }

      if (driver.errors.length > 0) {
        const err = new Error(`Film capture encountered ${driver.errors.length} page error(s): ${driver.errors[0].text}`);
        err.code = 'FILM_RUNTIME_ERROR';
        err.details = { errors: driver.errors };
        throw err;
      }

      const sheet = await tileContactSheet(captured, outPath, cols, session);
      return {
        slug: canonical,
        frames: frameCount,
        everySeconds: every,
        contactSheet: path.relative(ROOT, sheet.outPath).replace(/\\/g, '/'),
        sheetWidth: sheet.width,
        sheetHeight: sheet.height,
        bytes: sheet.bytes,
        timeline,
      };
    } finally {
      await driver.close();
    }
  } finally {
    if (ownSession) await session.close();
  }
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/film.mjs <slug> [--every 5] [--frames 9] [--query "..."] [--w 1280] [--h 720] [--out <path>] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const res = await recordContactSheet(slug, {
      every: args.every ? Number(args.every) : 5,
      frames: args.frames ? Number(args.frames) : 9,
      query: typeof args.query === 'string' ? args.query : undefined,
      w: args.w ? Number(args.w) : 1280,
      h: args.h ? Number(args.h) : 720,
      out: typeof args.out === 'string' ? args.out : undefined,
      gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
    });
    emitResult(res, isJson, (d) => `[film] ${d.slug}: stitched ${d.frames} frames -> ${d.contactSheet} (${d.sheetWidth}x${d.sheetHeight})`);
  } catch (err) {
    failResult(err?.code || 'FILM_FAILED', err?.message || String(err), err?.suggestedFix || '', err?.details || {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
