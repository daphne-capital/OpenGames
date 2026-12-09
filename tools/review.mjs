/**
 * One-Command Adversarial Review Packet Builder for Blind Critic Subagents.
 * Runs `gallery.mjs` + `check.mjs` (unless `--no-gate`), captures `title-1280x720.png`,
 * `busy-play-1280x720.png`, and `lang-xx.png` into `.shots/review/`, copies `gallery.png`
 * and `contact-sheet.png`, computes LOC per `src/` folder, executes a 15-seed headless
 * bot sweep, scans for forbidden monetization/placeholder words, and emits JSON evidence.
 *
 * Usage:
 *   node tools/review.mjs <slug> [--no-gate] [--gpu auto|gpu|swiftshader] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  GAMES_DIR,
  resolveGame,
  readGameJson,
  logProgress,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { launchSession, openPage, sleep } from './lib/browser-harness.mjs';
import { checkSteppedPlay } from './lib/check-stages.mjs';
import { buildGame } from './build.mjs';
import { captureGallery } from './gallery.mjs';
import { checkGame } from './check.mjs';
import { runGameSim } from './sim.mjs';

export const FORBIDDEN_REVIEW_WORDS = Object.freeze([
  'TODO',
  'placeholder',
  'gacha',
  'lootbox',
  'vip',
  'gems',
]);

const FORBIDDEN_WORD_RE = /\b(TODO|placeholder|gacha|lootbox|vip|gems)\b/gi;

/** Compute total & non-blank LOC grouped by top-level folder under `games/<slug>/src/`. */
export function computeSrcLocByFolder(srcDir) {
  /** @type {Record<string, { files: number, loc: number, nonEmptyLoc: number }>} */
  const byFolder = {};
  let totalFiles = 0;
  let totalLoc = 0;
  let totalNonEmptyLoc = 0;

  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(?:ts|tsx|mts|js|mjs|css|glsl|wgsl)$/i.test(entry.name)) continue;
      const rel = path.relative(srcDir, full).replace(/\\/g, '/');
      const parts = rel.split('/');
      const bucket = parts.length > 1 ? parts[0] : 'root';
      const raw = fs.readFileSync(full, 'utf8');
      const lines = raw.split(/\r?\n/);
      const loc = lines.length > 1 && lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
      const nonEmpty = lines.filter((l) => l.trim().length > 0).length;

      byFolder[bucket] ??= { files: 0, loc: 0, nonEmptyLoc: 0 };
      byFolder[bucket].files += 1;
      byFolder[bucket].loc += loc;
      byFolder[bucket].nonEmptyLoc += nonEmpty;
      totalFiles += 1;
      totalLoc += loc;
      totalNonEmptyLoc += nonEmpty;
    }
  };

  walk(srcDir);
  return { totalFiles, totalLoc, totalNonEmptyLoc, byFolder };
}

/** Scan `game.json` and `src/` for forbidden monetization or unfinished placeholder terms. */
export function scanForbiddenWords(gameDir) {
  /** @type {{ word: string, file: string, line: number, snippet: string }[]} */
  const hits = [];

  const scanFile = (absFile) => {
    if (!fs.existsSync(absFile)) return;
    const rel = path.relative(gameDir, absFile).replace(/\\/g, '/');
    const lines = fs.readFileSync(absFile, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      FORBIDDEN_WORD_RE.lastIndex = 0;
      let m;
      while ((m = FORBIDDEN_WORD_RE.exec(ln)) !== null) {
        hits.push({
          word: m[1],
          file: rel,
          line: i + 1,
          snippet: ln.trim().slice(0, 140),
        });
      }
    }
  };

  scanFile(path.join(gameDir, 'game.json'));
  const walkSrc = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkSrc(full);
      else if (/\.(?:ts|tsx|mts|js|mjs|css|html|json)$/i.test(entry.name)) scanFile(full);
    }
  };
  walkSrc(path.join(gameDir, 'src'));
  return hits;
}

function toRel(absPath) {
  const rel = path.relative(ROOT, absPath).replace(/\\/g, '/');
  return rel.startsWith('..') ? absPath : rel;
}

async function captureReviewStop(session, relDist, outPngPath, query, stepSec, stepChunks = 1) {
  const d = await openPage(session, relDist, { width: 1280, height: 720, query });
  try {
    await d.load(query);
    await d.waitForReady();
    const smoothTail = stepSec >= 1.0 ? 0.45 : 0;
    const bulkSec = Math.max(0, stepSec - smoothTail);
    if (bulkSec > 0) {
      const perChunk = bulkSec / Math.max(1, stepChunks);
      for (let i = 0; i < stepChunks; i++) {
        await d.page.evaluate((dt) => window.__GAME__?.step?.(dt), perChunk);
      }
    }
    if (smoothTail > 0) {
      await d.page.evaluate((tail) => {
        const sub = tail / 15;
        for (let k = 0; k < 15; k++) window.__GAME__?.step?.(sub);
      }, smoothTail);
    }
    await sleep(35);
    fs.mkdirSync(path.dirname(outPngPath), { recursive: true });
    await d.page.screenshot({ path: outPngPath, type: 'png' });
    const stats = await d.frameStats();
    const visualMetrics = await d.page.evaluate(() => window.__GAME__?.visualMetrics?.() ?? null);
    const snapshot = await d.page.evaluate(() => window.__GAME__?.renderToText?.() ?? null);
    return {
      file: toRel(outPngPath),
      stats,
      visualMetrics,
      mode: snapshot?.mode ?? null,
      score: snapshot?.score ?? null,
      wave: snapshot?.wave ?? null,
      level: snapshot?.level ?? null,
      errors: [...d.errors],
    };
  } finally {
    await d.close();
  }
}

/** Build the complete Adversarial Critic Review Packet for `<slug>`. */
export async function buildReviewPacket(slug, opts = {}) {
  const canonical = resolveGame(slug);
  const dir = path.join(GAMES_DIR, canonical);
  const distFile = path.join(dir, 'dist', 'index.html');
  const relDist = `games/${canonical}/dist/index.html`;
  const noGate = Boolean(opts.noGate || opts['no-gate']);
  const meta = readGameJson(canonical) ?? { id: canonical, title: canonical };
  const playQuery = String(meta?.dev?.playQuery || 'dev=1&auto=1&bot=1').replace(/^\?/, '');

  let gateReport = null;
  let galleryReport = null;

  if (!noGate) {
    if (!opts.quiet) logProgress(`[review] Running acceptance gate + gallery capture for "${canonical}"...`);
    gateReport = await checkGame(canonical, { gpu: opts.gpu, quiet: Boolean(opts.quiet) });
    galleryReport = await captureGallery(canonical, { gpu: opts.gpu });
  } else {
    if (!fs.existsSync(distFile)) {
      await buildGame(canonical, { dev: false, split: false });
    }
    if (!fs.existsSync(path.join(dir, '.shots', 'gallery.png'))) {
      try { galleryReport = await captureGallery(canonical, { gpu: opts.gpu }); } catch { /* captured below if possible */ }
    }
  }

  const reviewDir = path.join(dir, '.shots', 'review');
  fs.mkdirSync(reviewDir, { recursive: true });

  const titlePng = path.join(reviewDir, 'title-1280x720.png');
  const busyPng = path.join(reviewDir, 'busy-play-1280x720.png');
  const langXxPng = path.join(reviewDir, 'lang-xx.png');

  let titleCap, busyCap, langXxCap;
  const session = await launchSession({ gpu: opts.gpu });
  try {
    titleCap = await captureReviewStop(session, relDist, titlePng, 'dev=1&manual=1', 0.3, 1);
    busyCap = await captureReviewStop(session, relDist, busyPng, `${playQuery}&manual=1`, 25, 5);
    langXxCap = await captureReviewStop(session, relDist, langXxPng, 'dev=1&auto=1&bot=1&manual=1&lang=xx', 2.0, 1);
    if (!fs.existsSync(path.join(dir, '.shots', 'contact-sheet.png'))) {
      await checkSteppedPlay(session, relDist, dir);
    }
    if (!fs.existsSync(path.join(dir, '.shots', 'gallery.png'))) {
      galleryReport = await captureGallery(canonical, { session });
    }
  } finally {
    await session.close();
  }

  const srcGallery = path.join(dir, '.shots', 'gallery.png');
  const dstGallery = path.join(reviewDir, 'gallery.png');
  if (fs.existsSync(srcGallery)) fs.copyFileSync(srcGallery, dstGallery);

  const srcSheet = path.join(dir, '.shots', 'contact-sheet.png');
  const dstSheet = path.join(reviewDir, 'contact-sheet.png');
  if (fs.existsSync(srcSheet)) fs.copyFileSync(srcSheet, dstSheet);

  const loc = computeSrcLocByFolder(path.join(dir, 'src'));
  const simSweep = await runGameSim(canonical, {
    steps: Number(opts.steps || 1800),
    seed: 100,
    bot: true,
    sweep: 15,
  });
  const forbiddenWords = scanForbiddenWords(dir);
  const runtimeErrors = [...titleCap.errors, ...busyCap.errors, ...langXxCap.errors];
  const gateOk = noGate ? true : Boolean(gateReport?.ok);

  const packetFile = path.join(reviewDir, 'review-packet.json');
  const packet = {
    ok: gateOk && forbiddenWords.length === 0 && runtimeErrors.length === 0 && Boolean(simSweep.ok),
    slug: canonical,
    generatedAt: new Date().toISOString(),
    noGate,
    meta: {
      id: meta.id,
      title: meta.title,
      genre: meta.genre ?? null,
      mode: meta.mode ?? null,
      quality: meta.quality ?? 'polished',
      target: meta.target ?? 'demo',
      languages: meta.languages ?? ['en'],
    },
    gate: gateReport
      ? {
          ok: gateReport.ok,
          passedCount: gateReport.passedCount,
          totalStages: gateReport.totalStages,
          failedStages: gateReport.stages.filter((s) => !s.ok),
        }
      : null,
    gallery: galleryReport
      ? { distSha256: galleryReport.distSha256, uniqueColors: galleryReport.stats?.uniqueColors ?? null }
      : null,
    screenshots: {
      title: toRel(titlePng),
      busyPlay: toRel(busyPng),
      langXx: toRel(langXxPng),
      gallery: fs.existsSync(dstGallery) ? toRel(dstGallery) : null,
      contactSheet: fs.existsSync(dstSheet) ? toRel(dstSheet) : null,
    },
    captures: {
      title: titleCap,
      busyPlay: busyCap,
      langXx: langXxCap,
    },
    loc,
    botSweep15: simSweep.sweep,
    determinism: simSweep.determinism,
    forbiddenWords,
    runtimeErrors,
    packetFile: toRel(packetFile),
  };

  fs.writeFileSync(packetFile, `${JSON.stringify(packet, null, 2)}\n`, 'utf8');
  return packet;
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/review.mjs <slug> [--no-gate] [--gpu auto|gpu|swiftshader] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const packet = await buildReviewPacket(slug, {
      noGate: Boolean(args['no-gate'] || args.noGate),
      gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
      quiet: Boolean(args.quiet),
    });
    if (!packet.ok) {
      failResult(
        'REVIEW_PACKET_FLAGGED',
        `Review packet for "${packet.slug}" flagged issues (gateOk=${packet.gate?.ok ?? 'skipped'}, forbiddenWords=${packet.forbiddenWords.length}, runtimeErrors=${packet.runtimeErrors.length}).`,
        'Inspect packetFile and resolve failing gate stages or forbidden placeholder/monetization words.',
        packet,
        isJson,
      );
    }
    emitResult(packet, isJson, (d) =>
      `[review] ${d.slug}: packet ready -> ${d.packetFile} (LOC=${d.loc.totalLoc}, 15-seed avgScore=${d.botSweep15?.avgScore ?? 0}, forbidden=${d.forbiddenWords.length})`);
  } catch (err) {
    failResult(err?.code || 'REVIEW_ERROR', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
