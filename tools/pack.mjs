/**
 * Multi-target distribution packager (`packages-out/<slug>/<target>/` or `--out <custom-dir>`).
 * Targets: `single`, `itch`, `pages`, `pwa`, `portal` (or `all`).
 * Pre-validates portal `meta.json`, generates pure-Node `.zip` bundles for `itch`/`portal`,
 * and enforces zero `.ts`/`.map` source leakage.
 *
 * Usage:
 *   node tools/pack.mjs <slug> [--target all|single|itch|pages|pwa|portal] [--out <custom-dir>] [--allow-prototype] [--json]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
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
import { validatePortalMeta } from './lib/game-schema.mjs';
import { buildGame } from './build.mjs';

export const PACK_TARGETS = Object.freeze(['single', 'itch', 'pages', 'pwa', 'portal']);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Pure-Node ZIP archive writer (`DEFLATE`, zero external dependencies). */
export function writeZipArchive(entries, outZipPath) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8');
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data);
    const compressed = zlib.deflateRawSync(raw, { level: 9 });
    const crc = crc32(raw);

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHdr.writeUInt16LE(8, 8); // DEFLATE
    localHdr.writeUInt16LE(0, 10);
    localHdr.writeUInt16LE(0x5821, 12); // fixed deterministic DOS date
    localHdr.writeUInt32LE(crc, 14);
    localHdr.writeUInt32LE(compressed.length, 18);
    localHdr.writeUInt32LE(raw.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    const centralHdr = Buffer.alloc(46);
    centralHdr.writeUInt32LE(0x02014b50, 0);
    centralHdr.writeUInt16LE(20, 4);
    centralHdr.writeUInt16LE(20, 6);
    centralHdr.writeUInt16LE(0x0800, 8);
    centralHdr.writeUInt16LE(8, 10);
    centralHdr.writeUInt16LE(0, 12);
    centralHdr.writeUInt16LE(0x5821, 14);
    centralHdr.writeUInt32LE(crc, 16);
    centralHdr.writeUInt32LE(compressed.length, 20);
    centralHdr.writeUInt32LE(raw.length, 24);
    centralHdr.writeUInt16LE(nameBuf.length, 28);
    centralHdr.writeUInt32LE(offset, 42);

    localParts.push(localHdr, nameBuf, compressed);
    centralParts.push(centralHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  const full = Buffer.concat([...localParts, centralBuf, eocd]);
  fs.mkdirSync(path.dirname(outZipPath), { recursive: true });
  fs.writeFileSync(outZipPath, full);
  return full.length;
}

function verifyNoSourceLeakage(targetDir) {
  const leaks = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); continue; }
      if (/\.(?:ts|tsx|mts|cts|map)$/i.test(e.name)) {
        leaks.push(`Forbidden source/sourcemap file in package: ${e.name}`);
      } else if (/\.(?:html|js|mjs|css)$/i.test(e.name)) {
        const txt = fs.readFileSync(full, 'utf8');
        if (/\/\/[#@]\s*sourceMappingURL=/i.test(txt)) {
          leaks.push(`Source map directive leaked inside ${e.name}`);
        }
      }
    }
  };
  walk(targetDir);
  if (leaks.length > 0) {
    const err = new Error(leaks.join('; '));
    err.code = 'SOURCE_LEAKAGE_DETECTED';
    throw err;
  }
}

function buildPwaAssets(meta, html) {
  const hash = crypto.createHash('sha256').update(html).digest('hex').slice(0, 10);
  const cachePrefix = `og-${meta.id}-`;
  const manifest = {
    name: meta.title,
    short_name: meta.title.slice(0, 16),
    description: meta.description,
    start_url: './index.html',
    display: 'fullscreen',
    background_color: '#060913',
    theme_color: '#0f172a',
    icons: [{ src: './icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
  };
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="#0f172a"/><circle cx="128" cy="128" r="76" fill="none" stroke="#38bdf8" stroke-width="14"/><polygon points="108,88 168,128 108,168" fill="#38bdf8"/></svg>`;
  const swJs = `const CACHE = '${cachePrefix}${hash}';
const PREFIX = '${cachePrefix}';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))); });
`;
  const pwaHead = `<link rel="manifest" href="./manifest.webmanifest" />\n  <link rel="icon" href="./icon.svg" type="image/svg+xml" />\n  <link rel="apple-touch-icon" href="./icon.svg" />`;
  const pwaSwReg = `<script>if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}</script>`;
  const pwaHtml = html
    .replace(/<\/head>/i, () => `  ${pwaHead}\n</head>`)
    .replace(/<\/body>/i, () => `${pwaSwReg}\n</body>`);
  return { manifest, iconSvg, swJs, pwaHtml };
}

export async function packGame(slug, opts = {}) {
  const gamesDir = opts.gamesDir ? path.resolve(ROOT, String(opts.gamesDir)) : GAMES_DIR;
  const canonical = resolveGame(slug, gamesDir);
  const gameDir = path.join(gamesDir, canonical);
  const meta = readGameJson(canonical, gamesDir);
  if (!meta) {
    const err = new Error(`Missing games/${canonical}/game.json`);
    err.code = 'MISSING_GAME_JSON';
    throw err;
  }

  const quality = String(meta.quality || 'polished').toLowerCase();
  const allowPrototype = Boolean(opts.allowPrototype || opts['allow-prototype']);
  if (quality === 'prototype' && !allowPrototype) {
    const err = new Error(
      `Release packaging blocked for "${canonical}": game.json has "quality": "prototype". Upgrade to "polished" or "flagship", or pass --allow-prototype explicitly.`,
    );
    err.code = 'PROTOTYPE_RELEASE_BLOCKED';
    err.suggestedFix = 'Set "quality": "polished" (or "flagship") in game.json and pass `node tools/check.mjs`, or pass `--allow-prototype` for internal test builds.';
    throw err;
  }

  const reqTarget = String(opts.target || 'all').toLowerCase();
  const targets = reqTarget === 'all' ? [...PACK_TARGETS] : reqTarget.split(',').map((s) => s.trim()).filter(Boolean);
  for (const t of targets) {
    if (!PACK_TARGETS.includes(t)) {
      const err = new Error(`Unknown pack target "${t}". Allowed: all, ${PACK_TARGETS.join(', ')}`);
      err.code = 'INVALID_PACK_TARGET';
      throw err;
    }
  }

  const distPath = path.join(gameDir, 'dist', 'index.html');
  if (gamesDir === GAMES_DIR || !fs.existsSync(distPath)) {
    await buildGame(canonical, { dev: false, split: false, gamesDir });
  }
  const distHtml = fs.readFileSync(distPath, 'utf8');
  const thumbFile = path.join(gameDir, 'thumb.jpg');
  const thumbBuf = fs.existsSync(thumbFile) ? fs.readFileSync(thumbFile) : null;

  const customOut = opts.out ? path.resolve(ROOT, String(opts.out)) : null;
  const singleCustomDir = customOut && targets.length === 1;
  const packages = [];

  for (const target of targets) {
    const outDir = singleCustomDir
      ? customOut
      : path.join(customOut ?? path.join(ROOT, 'packages-out', canonical), target);
    if (fs.existsSync(outDir)) {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
    fs.mkdirSync(outDir, { recursive: true });

    if (target === 'single') {
      fs.writeFileSync(path.join(outDir, 'index.html'), distHtml, 'utf8');
    } else if (target === 'itch') {
      fs.writeFileSync(path.join(outDir, 'index.html'), distHtml, 'utf8');
      const zipEntries = [{ name: 'index.html', data: Buffer.from(distHtml, 'utf8') }];
      if (thumbBuf) {
        fs.writeFileSync(path.join(outDir, 'thumb.jpg'), thumbBuf);
        zipEntries.push({ name: 'thumb.jpg', data: thumbBuf });
      }
      writeZipArchive(zipEntries, path.join(outDir, `${canonical}-itch.zip`));
    } else if (target === 'pages') {
      fs.writeFileSync(path.join(outDir, 'index.html'), distHtml, 'utf8');
      fs.writeFileSync(path.join(outDir, '404.html'), distHtml, 'utf8');
      fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');
      if (thumbBuf) fs.writeFileSync(path.join(outDir, 'thumb.jpg'), thumbBuf);
    } else if (target === 'pwa') {
      const pwa = buildPwaAssets(meta, distHtml);
      const manifestStr = `${JSON.stringify(pwa.manifest, null, 2)}\n`;
      fs.writeFileSync(path.join(outDir, 'index.html'), pwa.pwaHtml, 'utf8');
      fs.writeFileSync(path.join(outDir, 'manifest.webmanifest'), manifestStr, 'utf8');
      fs.writeFileSync(path.join(outDir, 'sw.js'), pwa.swJs, 'utf8');
      fs.writeFileSync(path.join(outDir, 'icon.svg'), pwa.iconSvg, 'utf8');
      writeZipArchive(
        [
          { name: 'index.html', data: Buffer.from(pwa.pwaHtml, 'utf8') },
          { name: 'manifest.webmanifest', data: Buffer.from(manifestStr, 'utf8') },
          { name: 'sw.js', data: Buffer.from(pwa.swJs, 'utf8') },
          { name: 'icon.svg', data: Buffer.from(pwa.iconSvg, 'utf8') },
        ],
        path.join(outDir, `${canonical}-pwa.zip`),
      );
    } else if (target === 'portal') {
      const portalMeta = {
        id: meta.id,
        title: meta.title,
        ...(meta.subtitle ? { subtitle: meta.subtitle } : {}),
        genre: meta.genre,
        mode: meta.mode,
        description: meta.description,
        howToPlay: meta.howToPlay,
        controls: meta.controls,
        inputs: meta.inputs,
        languages: meta.languages,
        entry: 'index.html',
        ...(thumbBuf ? { thumbnail: 'thumb.jpg' } : {}),
      };
      const portalCheck = validatePortalMeta(portalMeta);
      if (!portalCheck.valid) {
        const err = new Error(`Portal meta.json validation failed: ${portalCheck.errors.join(' ')}`);
        err.code = 'PORTAL_META_INVALID';
        err.suggestedFix = 'Ensure game.json description is 80-500 chars (<=60 words), howToPlay has 2-5 steps (20-200 chars), and zero URLs/emails appear in text fields.';
        throw err;
      }
      const metaJsonStr = `${JSON.stringify(portalMeta, null, 2)}\n`;
      fs.writeFileSync(path.join(outDir, 'index.html'), distHtml, 'utf8');
      fs.writeFileSync(path.join(outDir, 'meta.json'), metaJsonStr, 'utf8');
      const zipEntries = [
        { name: 'index.html', data: Buffer.from(distHtml, 'utf8') },
        { name: 'meta.json', data: Buffer.from(metaJsonStr, 'utf8') },
      ];
      if (thumbBuf) {
        fs.writeFileSync(path.join(outDir, 'thumb.jpg'), thumbBuf);
        zipEntries.push({ name: 'thumb.jpg', data: thumbBuf });
      }
      writeZipArchive(zipEntries, path.join(outDir, `${canonical}-portal.zip`));
    }

    verifyNoSourceLeakage(outDir);
    const files = fs.readdirSync(outDir);
    const relOut = path.relative(ROOT, outDir).replace(/\\/g, '/');
    packages.push({
      target,
      dir: relOut.startsWith('..') ? outDir : relOut,
      files,
    });
  }

  return { slug: canonical, count: packages.length, packages };
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const slug = args._[0];
  if (!slug) {
    failResult(
      'MISSING_SLUG',
      'Usage: node tools/pack.mjs <slug> [--target all|single|itch|pages|pwa|portal] [--out <custom-dir>] [--allow-prototype] [--json]',
      'Pass a game <slug> under games/.',
      {},
      isJson,
    );
  }
  try {
    const res = await packGame(slug, {
      target: typeof args.target === 'string' ? args.target : 'all',
      out: typeof args.out === 'string' ? args.out : undefined,
      allowPrototype: Boolean(args['allow-prototype'] || args.allowPrototype),
      gamesDir: typeof args['games-dir'] === 'string' ? args['games-dir'] : undefined,
    });
    emitResult(res, isJson, (d) =>
      `[pack] ${d.slug}: exported ${d.count} package(s) -> ${d.packages.map((p) => `${p.target} (${p.dir})`).join(', ')}`);
  } catch (err) {
    failResult(err?.code || 'PACK_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
