/**
 * Zero-Config Live-Reload Dev Server for OpenGames (`tools/dev.mjs`).
 * Watches `games/<slug>/src/**`, `game.json`, and `assets/**`, incrementally rebuilds
 * `dist/index.html` via esbuild, and serves over localhost with SSE auto-reload.
 *
 * Usage:
 *   node tools/dev.mjs <slug> [--port 4173] [--host 127.0.0.1]
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  GAMES_DIR,
  resolveGame,
  parseArgs,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { buildGame } from './build.mjs';

const RELOAD_SNIPPET = `<script>
(() => {
  const es = new EventSource('/__og_reload');
  es.onmessage = (e) => { if (e.data === 'reload') location.reload(); };
})();
</script>`;

/** Start a live-reload HTTP dev server for `<slug>`. */
export async function startDevServer(slug, opts = {}) {
  const gamesDir = opts.gamesDir ?? GAMES_DIR;
  const canonical = resolveGame(slug, gamesDir);
  const dir = path.join(gamesDir, canonical);
  const distFile = path.join(dir, 'dist', 'index.html');
  const host = String(opts.host || '127.0.0.1');
  const port = Number(opts.port ?? 4173);

  /** @type {Set<http.ServerResponse>} */
  const clients = new Set();
  let building = false;
  let queued = false;
  let lastBuildError = null;

  const rebuild = async () => {
    if (building) {
      queued = true;
      return;
    }
    building = true;
    const t0 = Date.now();
    try {
      await buildGame(canonical, { gamesDir, dev: true, split: false, updateCatalog: false });
      lastBuildError = null;
      const ms = Date.now() - t0;
      if (!opts.quiet) process.stderr.write(`[dev] Rebuilt ${canonical} in ${ms}ms\n`);
      for (const res of clients) {
        try { res.write('data: reload\n\n'); } catch { clients.delete(res); }
      }
    } catch (err) {
      lastBuildError = err?.message || String(err);
      if (!opts.quiet) process.stderr.write(`[dev] Build error: ${lastBuildError}\n`);
    } finally {
      building = false;
      if (queued) {
        queued = false;
        void rebuild();
      }
    }
  };

  await rebuild();

  const server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];
    if (reqUrl === '/__og_reload') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write('data: connected\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    if (reqUrl === '/' || reqUrl === '/index.html') {
      if (lastBuildError) {
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html><html><body style="background:#111;color:#fda4af;font:15px/1.5 monospace;padding:24px"><h2>OpenGames Dev Build Error</h2><pre>${lastBuildError.replace(/</g, '&lt;')}</pre>${RELOAD_SNIPPET}</body></html>`);
        return;
      }
      if (!fs.existsSync(distFile)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('dist/index.html not built yet');
        return;
      }
      const html = fs.readFileSync(distFile, 'utf8');
      const injected = html.includes('</body>') ? html.replace('</body>', `${RELOAD_SNIPPET}</body>`) : `${html}${RELOAD_SNIPPET}`;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(injected);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve());
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const url = `http://${host}:${actualPort}/`;

  /** @type {fs.FSWatcher[]} */
  const watchers = [];
  let debounceTimer = null;
  const scheduleRebuild = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => { void rebuild(); }, 90);
  };

  for (const sub of ['src', 'assets']) {
    const target = path.join(dir, sub);
    if (!fs.existsSync(target)) continue;
    try {
      watchers.push(fs.watch(target, { recursive: true }, scheduleRebuild));
    } catch {
      watchers.push(fs.watch(target, scheduleRebuild));
    }
  }
  const gameJson = path.join(dir, 'game.json');
  if (fs.existsSync(gameJson)) {
    try { watchers.push(fs.watch(gameJson, scheduleRebuild)); } catch { /* ignore */ }
  }

  return {
    slug: canonical,
    url,
    port: actualPort,
    rebuild,
    async close() {
      if (debounceTimer) clearTimeout(debounceTimer);
      for (const w of watchers) { try { w.close(); } catch { /* ignore */ } }
      for (const res of clients) { try { res.end(); } catch { /* ignore */ } }
      clients.clear();
      await new Promise((resolve) => server.close(() => resolve()));
    },
  };
}

async function main() {
  const args = parseArgs();
  const slug = args._[0];
  if (!slug) {
    failResult('MISSING_SLUG', 'Usage: node tools/dev.mjs <slug> [--port 4173] [--host 127.0.0.1]', 'Pass a game <slug> under games/.', {}, false);
  }
  try {
    const srv = await startDevServer(slug, {
      port: args.port !== undefined ? Number(args.port) : 4173,
      host: typeof args.host === 'string' ? args.host : '127.0.0.1',
    });
    process.stdout.write(`[dev] Serving ${srv.slug} at ${srv.url} (watching src/ for live reload; Ctrl+C to stop)\n`);
    const shutdown = async () => {
      await srv.close();
      process.exit(0);
    };
    process.on('SIGINT', () => { void shutdown(); });
    process.on('SIGTERM', () => { void shutdown(); });
  } catch (err) {
    failResult(err?.code || 'DEV_SERVER_ERROR', err?.message || String(err), err?.suggestedFix || '', {}, false);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
