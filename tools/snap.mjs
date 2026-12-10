/**
 * Fast Multi-Moment Visual Snapshot Inspector (`tools/snap.mjs`).
 * Captures arbitrary gameplay timestamps, scenes, and viewports in ~2-4 seconds along with
 * VisualMetrics, pixel stats, and renderToText() snapshots for rapid visual iteration.
 *
 * Usage:
 *   node tools/snap.mjs <slug> [--at 0,5,15] [--scene <id>] [--query "dev=1&auto=1&bot=1"]
 *     [--viewport 1280x720] [--out games/<slug>/.shots/snap] [--build] [--thumb] [--gpu auto|gpu|swiftshader] [--json]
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
import { primaryViewportForMeta } from './lib/craft-stages.mjs';
import { buildGame } from './build.mjs';

function parseViewport(raw, meta) {
  if (typeof raw === 'string' && /^\d+x\d+$/i.test(raw.trim())) {
    const [w, h] = raw.trim().toLowerCase().split('x').map(Number);
    return { width: Math.max(240, w), height: Math.max(240, h) };
  }
  return primaryViewportForMeta(meta);
}

function parseTimes(raw) {
  if (raw === undefined || raw === null || raw === '') return [0, 5, 15];
  const parsed = String(raw)
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= 0)
    .sort((a, b) => a - b);
  return parsed.length > 0 ? parsed : [0, 5, 15];
}

function toRel(absPath) {
  const rel = path.relative(ROOT, absPath).replace(/\\/g, '/');
  return rel.startsWith('..') ? absPath : rel;
}

/** Capture one or more stepped visual snapshots + metrics for `<slug>`. */
export async function captureSnap(slug, opts = {}) {
  const gamesDir = opts.gamesDir ?? GAMES_DIR;
  const canonical = resolveGame(slug, gamesDir);
  const dir = path.join(gamesDir, canonical);
  const distFile = path.join(dir, 'dist', 'index.html');
  const relDist = path.relative(ROOT, distFile).replace(/\\/g, '/');
  const meta = readGameJson(canonical, gamesDir) ?? { id: canonical, title: canonical };

  if (opts.build || !fs.existsSync(distFile)) {
    await buildGame(canonical, { gamesDir, dev: false, split: false, updateCatalog: false });
  }

  const vp = parseViewport(opts.viewport, meta);
  const times = parseTimes(opts.at);
  const outDir = opts.out ? path.resolve(ROOT, String(opts.out)) : path.join(dir, '.shots', 'snap');
  fs.mkdirSync(outDir, { recursive: true });

  const baseQuery = String(opts.query || meta?.dev?.playQuery || 'dev=1&auto=1&bot=1').replace(/^\?/, '');
  const parts = [baseQuery, 'manual=1'];
  if (opts.scene) parts.push(`scene=${encodeURIComponent(String(opts.scene))}`);
  if (opts.lang) parts.push(`lang=${encodeURIComponent(String(opts.lang))}`);
  if (opts.seed !== undefined) parts.push(`seed=${encodeURIComponent(String(opts.seed))}`);
  const query = parts.filter(Boolean).join('&');

  const ownSession = !opts.session;
  const session = opts.session ?? await launchSession({ gpu: opts.gpu });
  const captures = [];
  try {
    const d = await openPage(session, relDist, { width: vp.width, height: vp.height, query });
    try {
      await d.load(query);
      await d.waitForReady();
      let elapsed = 0;
      for (const targetSec of times) {
        const delta = Math.max(0, targetSec - elapsed);
        if (delta > 0) {
          let rem = delta;
          while (rem > 0.0001) {
            const chunk = Math.min(5, rem);
            await d.page.evaluate((dt) => window.__GAME__?.step?.(dt), chunk);
            rem -= chunk;
          }
          elapsed = targetSec;
        }
        await sleep(25);
        const tag = opts.scene ? `${String(opts.scene).replace(/[^a-z0-9_-]/gi, '')}-` : '';
        const outPng = path.join(outDir, `${tag}t${String(targetSec).replace(/\./g, '_')}s-${vp.width}x${vp.height}.png`);
        const pngBuf = await d.page.screenshot({ path: outPng, type: 'png' });
        const stats = await d.frameStatsFromBuffer(pngBuf);
        const visualMetrics = await d.page.evaluate(() => window.__GAME__?.visualMetrics?.() ?? null);
        const snapshot = await d.page.evaluate(() => window.__GAME__?.renderToText?.() ?? null);
        captures.push({
          atSec: targetSec,
          file: toRel(outPng),
          stats,
          visualMetrics,
          mode: snapshot?.mode ?? null,
          score: snapshot?.score ?? null,
          wave: snapshot?.wave ?? null,
          level: snapshot?.level ?? null,
          warnings: snapshot?.warnings ?? [],
        });
      }
      let thumb = null;
      if (opts.thumb) {
        const thumbPath = path.join(dir, 'thumb.jpg');
        const saved = await saveThumbJpeg(d.page, thumbPath, 640, 360, 0.9);
        thumb = { file: toRel(saved.outPath), width: saved.width, height: saved.height, bytes: saved.bytes };
      }
      return {
        ok: d.errors.length === 0,
        slug: canonical,
        viewport: vp,
        query,
        captures,
        ...(thumb ? { thumb } : {}),
        errors: [...d.errors],
      };
    } finally {
      await d.close();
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
      'Usage: node tools/snap.mjs <slug> [--at 0,5,15] [--scene <id>] [--query "..."] [--viewport 1280x720] [--out <dir>] [--build] [--thumb] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const res = await captureSnap(slug, {
      at: args.at,
      scene: typeof args.scene === 'string' ? args.scene : undefined,
      query: typeof args.query === 'string' ? args.query : undefined,
      lang: typeof args.lang === 'string' ? args.lang : undefined,
      seed: args.seed,
      viewport: typeof args.viewport === 'string' ? args.viewport : undefined,
      out: typeof args.out === 'string' ? args.out : undefined,
      build: Boolean(args.build),
      thumb: Boolean(args.thumb),
      gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
    });
    if (!res.ok) {
      failResult('SNAP_RUNTIME_ERROR', `Snapshot captured ${res.errors.length} browser error(s).`, 'Fix runtime errors before proceeding.', res, isJson);
    }
    emitResult(res, isJson, (d) =>
      `[snap] ${d.slug} (${d.viewport.width}x${d.viewport.height}): ${d.captures.map((c) => `t=${c.atSec}s->${c.file}`).join(', ')}${d.thumb ? ` + ${d.thumb.file}` : ''}`);
  } catch (err) {
    failResult(err?.code || 'SNAP_ERROR', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
