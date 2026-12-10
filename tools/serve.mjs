/**
 * Local OpenGames Portal Gallery & Live Demo Workbench HTTP server (`http://127.0.0.1:8080`).
 * Refreshes `catalog.js`, exposes `/api/catalog` and `/api/build?slug=<slug>` for 1-click live rebuilds,
 * and auto-builds `games/<slug>/dist/index.html` on demand if not yet bundled!
 *
 * Usage:
 *   node tools/serve.mjs [--port 8080] [--host 127.0.0.1] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  GAMES_DIR,
  resolveGame,
  logProgress,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { startStaticServer } from './lib/static-server.mjs';
import { buildCatalog } from './catalog.mjs';
import { buildGame } from './build.mjs';

function sendJson(res, status, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function isSameOriginLoopback(req, host, port) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const u = new URL(origin);
    const okHost = u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === host;
    const okPort = !u.port || Number(u.port) === port;
    return okHost && okPort;
  } catch {
    return false;
  }
}

export async function startWorkbenchServer(opts = {}) {
  const host = String(opts.host || '127.0.0.1');
  const port = Number(opts.port ?? 8080);

  try {
    buildCatalog({ write: true });
  } catch (err) {
    logProgress(`[serve] Initial catalog warning: ${err?.message ?? err}`);
  }

  return startStaticServer({
    rootDir: ROOT,
    host,
    port,
    handler: async (req, res) => {
      const parsed = new URL(req.url || '/', `http://${host}:${port || 8080}`);
      const pathname = parsed.pathname;

      if (pathname === '/api/catalog') {
        const cat = buildCatalog({ write: false });
        sendJson(res, 200, cat);
        return true;
      }

      if (pathname === '/catalog.js') {
        const cat = buildCatalog({ write: false });
        const js = `window.OPENGAMES_CATALOG = ${JSON.stringify(cat.entries, null, 2)};\n`;
        res.writeHead(200, {
          'Content-Type': 'text/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(js);
        return true;
      }

      if (pathname === '/api/build') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'Use POST /api/build?slug=<slug>' });
          return true;
        }
        if (!isSameOriginLoopback(req, host, port || 8080)) {
          sendJson(res, 403, { ok: false, error: 'Cross-origin build request rejected' });
          return true;
        }
        const slugParam = parsed.searchParams.get('slug');
        if (!slugParam) {
          sendJson(res, 400, { ok: false, error: 'Missing ?slug= parameter' });
          return true;
        }
        try {
          const canonical = resolveGame(slugParam);
          const built = await buildGame(canonical, { dev: parsed.searchParams.get('dev') === '1' });
          sendJson(res, 200, { ok: true, ...built });
        } catch (err) {
          sendJson(res, 500, { ok: false, error: String(err?.message ?? err) });
        }
        return true;
      }

      // Auto-build `games/<slug>/dist/index.html` on-the-fly if requested in workbench before building
      const distMatch = /^\/games\/([^/]+)\/dist\/index\.html$/i.exec(pathname);
      if (distMatch) {
        try {
          const canonical = resolveGame(decodeURIComponent(distMatch[1]));
          const distPath = path.join(GAMES_DIR, canonical, 'dist', 'index.html');
          if (!fs.existsSync(distPath)) {
            await buildGame(canonical, { dev: false });
          }
        } catch {
          // Fall through to standard 404 handler if game does not exist
        }
      }

      return false;
    },
  });
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const host = typeof args.host === 'string' ? args.host : '127.0.0.1';
  const port = args.port !== undefined ? Number(args.port) : 8080;

  try {
    const srv = await startWorkbenchServer({ host, port });
    emitResult(
      { ok: true, url: srv.url, host: srv.host, port: srv.port },
      isJson,
      (d) => `[serve] OpenGames Gallery & Live Demo Workbench listening at ${d.url}`,
    );

    const shutdown = async () => {
      await srv.close();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    failResult('SERVE_FAILED', err?.message || String(err), 'Try another port with --port 8081.', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
