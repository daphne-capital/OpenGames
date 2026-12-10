/**
 * Minimal, dependency-free local HTTP static file server for OpenGames tools and workbench.
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT } from './cli.mjs';

export const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.gz': 'application/gzip',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
});

/**
 * Resolve a URL pathname safely within `rootDir` (blocks path traversal).
 * @param {string} rootDir
 * @param {string} urlPathname
 * @returns {string | null}
 */
export function resolveSafeStaticPath(rootDir, urlPathname) {
  let decoded = '/';
  try {
    decoded = decodeURIComponent(urlPathname.split('?')[0].split('#')[0] || '/');
  } catch {
    return null;
  }
  const normalizedRoot = path.resolve(rootDir);
  const candidate = path.resolve(normalizedRoot, `.${decoded.startsWith('/') ? decoded : `/${decoded}`}`);
  const rel = path.relative(normalizedRoot, candidate);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  const parts = rel.split(/[\\/]/).filter(Boolean);
  if (parts.some((seg) => seg.startsWith('.'))) {
    return null;
  }
  return candidate;
}

/**
 * Serve a single static file request from `rootDir`.
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {string} rootDir
 */
export function serveStaticRequest(req, res, rootDir = ROOT) {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }
  const rawUrl = req.url || '/';
  let filePath = resolveSafeStaticPath(rootDir, rawUrl);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('Not Found');
      return;
    }
    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': 'no-store',
    });
    if (method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  } catch {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
  }
}

/**
 * Start a local HTTP static server bound to `host:port` (default `127.0.0.1:0`).
 * @param {{ rootDir?: string, host?: string, port?: number, handler?: (req: http.IncomingMessage, res: http.ServerResponse) => boolean | Promise<boolean> }} [opts]
 */
export async function startStaticServer(opts = {}) {
  const rootDir = opts.rootDir ?? ROOT;
  const host = opts.host ?? '127.0.0.1';
  const port = opts.port ?? 0;

  const server = http.createServer(async (req, res) => {
    if (typeof opts.handler === 'function') {
      try {
        const handled = await opts.handler(req, res);
        if (handled) return;
      } catch (err) {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        }
        res.end(JSON.stringify({ ok: false, error: String(err?.message ?? err) }));
        return;
      }
    }
    serveStaticRequest(req, res, rootDir);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.removeListener('error', reject);
      resolve(undefined);
    });
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const url = `http://${host}:${actualPort}`;

  return {
    server,
    host,
    port: actualPort,
    url,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections?.();
        server.close(() => resolve(undefined));
      }),
  };
}
