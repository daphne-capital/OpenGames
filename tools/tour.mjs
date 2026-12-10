/**
 * Multi-scene & multi-language visual + WebAudio tour runner (`game.json` `dev.tour`).
 * Iterates tour stops across configured languages, stitches per-language contact sheets,
 * and measures WebAudio RMS/peak on `listen: true` stops.
 *
 * Usage:
 *   node tools/tour.mjs <slug> [--lang en,zh] [--gpu auto|gpu|swiftshader] [--json]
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

function buildStopQuery(baseQuery, lang, stop) {
  const raw = stop?.query ?? baseQuery ?? 'dev=1&auto=1&bot=1';
  const params = new URLSearchParams(String(raw).replace(/^\?/, ''));
  if (!params.has('dev')) params.set('dev', '1');
  params.set('lang', lang);
  if (stop?.scene) params.set('scene', String(stop.scene));
  if (stop?.listen) params.delete('mute');
  if (!stop?.listen && !params.has('manual')) params.set('manual', '1');
  return params.toString();
}

export async function runGameTour(slug, opts = {}) {
  const canonical = resolveGame(slug);
  const dir = path.join(GAMES_DIR, canonical);
  if (!fs.existsSync(path.join(dir, 'dist', 'index.html'))) {
    await buildGame(canonical);
  }
  const meta = readGameJson(canonical) ?? { id: canonical, languages: ['en'], dev: { playQuery: 'dev=1&auto=1&bot=1' } };
  const languages = opts.lang
    ? String(opts.lang).split(',').map((s) => s.trim()).filter(Boolean)
    : (Array.isArray(meta.languages) && meta.languages.length > 0 ? meta.languages : ['en']);

  const stops = Array.isArray(meta?.dev?.tour) && meta.dev.tour.length > 0
    ? meta.dev.tour
    : [
        { id: 'title', label: 'Title Screen', query: 'dev=1&manual=1', seconds: 0.5 },
        { id: 'gameplay', label: 'Bot Gameplay', query: meta?.dev?.playQuery || 'dev=1&auto=1&bot=1', seconds: 4, listen: true },
      ];

  const needsGesture = stops.some((s) => Boolean(s?.listen));
  const session = await launchSession({ gpu: opts.gpu, userGesture: needsGesture });
  const languageReports = [];
  const errors = [];

  try {
    for (const lang of languages) {
      /** @type {{ buffer: Buffer, label: string }[]} */
      const frames = [];
      const stopResults = [];

      for (let i = 0; i < stops.length; i++) {
        const stop = stops[i];
        const stopId = stop.id || stop.name || stop.scene || `stop-${i + 1}`;
        const query = buildStopQuery(meta?.dev?.playQuery, lang, stop);
        const driver = await openPage(session, `games/${canonical}/dist/index.html`, {
          query,
          audio: true,
          locale: lang,
        });

        try {
          await driver.load(query);
          await driver.waitForReady();

          const durationSec = Math.max(0.2, Number(stop.seconds ?? stop.at ?? 2));
          let audioMetrics = null;

          if (stop.listen) {
            await driver.page.mouse.click(driver.width / 2, driver.height / 2);
            await driver.page.keyboard.press('Space');
            await driver.page.evaluate(() => window.__GAME__?.setBot?.(true));
            let maxPeak = 0, maxRms = 0, maxRunning = 0, contexts = 0;
            const samples = Math.max(4, Math.ceil((durationSec * 1000) / 150));
            for (let s = 0; s < samples; s++) {
              await sleep(120);
              const a = await driver.audioSample();
              if (a) {
                contexts = Math.max(contexts, a.contexts);
                maxRunning = Math.max(maxRunning, a.running);
                maxPeak = Math.max(maxPeak, a.peak);
                maxRms = Math.max(maxRms, a.rms);
              }
            }
            audioMetrics = { contexts, running: maxRunning, peak: maxPeak, rms: maxRms };
            if (maxRunning < 1) {
              errors.push(`${lang}/${stopId}: AudioContext not running on listen stop (running=${maxRunning}).`);
            } else if (!(maxRms >= 0.002)) {
              errors.push(`${lang}/${stopId}: Audio too quiet on listen stop (rms=${maxRms}, expected >= 0.002).`);
            } else if (!(maxPeak < 0.99)) {
              errors.push(`${lang}/${stopId}: Audio clipping on listen stop (peak=${maxPeak}, expected < 0.99).`);
            }
          } else {
            await driver.page.evaluate((dt) => window.__GAME__?.step?.(dt), durationSec);
            await sleep(35);
          }

          const buffer = await driver.page.screenshot({ type: 'png' });
          const stats = await driver.frameStatsFromBuffer(buffer);
          const snap = await driver.page.evaluate(() => window.__GAME__?.renderToText?.() ?? null);
          frames.push({ buffer, label: `[${lang}] ${stop.label || stopId} (${snap?.mode ?? 'ok'})` });

          if (stats.uniqueColors < 3) {
            errors.push(`${lang}/${stopId}: Blank or flat frame (${stats.uniqueColors} unique colors).`);
          }
          for (const e of driver.errors) {
            errors.push(`${lang}/${stopId}: ${e.type}: ${e.text}`);
          }

          stopResults.push({
            id: stopId,
            lang,
            mode: snap?.mode ?? null,
            score: snap?.score ?? null,
            stats,
            ...(audioMetrics ? { audio: audioMetrics } : {}),
          });
        } finally {
          await driver.close();
        }
      }

      const sheetFile = path.join(dir, '.shots', `tour-${lang}.png`);
      const cols = Math.min(3, Math.max(1, frames.length));
      const sheet = await tileContactSheet(frames, sheetFile, cols, session);
      languageReports.push({
        lang,
        contactSheet: path.relative(ROOT, sheet.outPath).replace(/\\/g, '/'),
        stops: stopResults,
      });
    }
  } finally {
    await session.close();
  }

  return {
    ok: errors.length === 0,
    slug: canonical,
    languages,
    reports: languageReports,
    errors,
  };
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult('MISSING_SLUG', 'Usage: node tools/tour.mjs <slug> [--lang en,zh] [--json]', 'Pass a game <slug> under games/.', {}, isJson);
  }
  try {
    const res = await runGameTour(slug, {
      lang: typeof args.lang === 'string' ? args.lang : undefined,
      gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
    });
    if (!res.ok) {
      failResult('TOUR_FAILED', `Tour failed for "${res.slug}": ${res.errors[0]}`, 'Fix runtime/audio/rendering errors reported in tour output.', res, isJson);
    }
    emitResult(res, isJson, (d) =>
      `[tour] ${d.slug}: verified ${d.reports.length} language(s) -> ${d.reports.map((r) => r.contactSheet).join(', ')}`);
  } catch (err) {
    failResult(err?.code || 'TOUR_ERROR', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
