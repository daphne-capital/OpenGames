/**
 * GLB 3D binary asset inspector, bounding-box analyzer, and progressive gzip compressor.
 * `--gzip` writes `.glb.gz` into `games/<slug>/assets/deferred/` (or `--out`) for progressive single-HTML streaming.
 *
 * Usage:
 *   node tools/asset-norm.mjs <file-or-slug> [--gzip] [--out <dir>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  ROOT,
  GAMES_DIR,
  resolveGame,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';

const GLB_MAGIC = 0x46546c67; // 'glTF'
const CHUNK_JSON = 0x4e4f534a; // 'JSON'
const CHUNK_BIN = 0x004e4942; // 'BIN\0'

/**
 * Parse a GLB v2 buffer and compute mesh counts + exact 3D bounding box from POSITION accessors.
 * @param {Buffer} buf
 */
export function inspectGlbBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 20) {
    throw new Error('Invalid GLB file: buffer smaller than 20-byte header.');
  }
  const magic = buf.readUInt32LE(0);
  const version = buf.readUInt32LE(4);
  const totalLength = buf.readUInt32LE(8);
  if (magic !== GLB_MAGIC) {
    throw new Error(`Invalid GLB magic header (0x${magic.toString(16)}), expected 0x46546c67 ("glTF").`);
  }
  if (version !== 2) {
    throw new Error(`Unsupported GLB version ${version}; expected glTF 2.0.`);
  }

  let offset = 12;
  let gltf = null;
  let binChunk = null;
  while (offset + 8 <= Math.min(buf.length, totalLength)) {
    const chunkLen = buf.readUInt32LE(offset);
    const chunkType = buf.readUInt32LE(offset + 4);
    const chunkData = buf.subarray(offset + 8, offset + 8 + chunkLen);
    if (chunkType === CHUNK_JSON) {
      gltf = JSON.parse(chunkData.toString('utf8').replace(/\0+$/, ''));
    } else if (chunkType === CHUNK_BIN) {
      binChunk = chunkData;
    }
    offset += 8 + chunkLen;
  }
  if (!gltf) {
    throw new Error('GLB file is missing its JSON scene chunk.');
  }

  const accessors = Array.isArray(gltf.accessors) ? gltf.accessors : [];
  const bufferViews = Array.isArray(gltf.bufferViews) ? gltf.bufferViews : [];
  const meshes = Array.isArray(gltf.meshes) ? gltf.meshes : [];

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  let totalVertices = 0;

  for (const mesh of meshes) {
    for (const prim of mesh.primitives ?? []) {
      const posIdx = prim.attributes?.POSITION;
      if (typeof posIdx !== 'number' || !accessors[posIdx]) continue;
      const acc = accessors[posIdx];
      totalVertices += Number(acc.count ?? 0);

      if (Array.isArray(acc.min) && acc.min.length >= 3 && Array.isArray(acc.max) && acc.max.length >= 3) {
        for (let k = 0; k < 3; k++) {
          if (acc.min[k] < min[k]) min[k] = acc.min[k];
          if (acc.max[k] > max[k]) max[k] = acc.max[k];
        }
      } else if (binChunk && typeof acc.bufferView === 'number' && acc.componentType === 5126 && acc.type === 'VEC3') {
        const bv = bufferViews[acc.bufferView];
        if (!bv) continue;
        const baseOffset = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
        const stride = bv.byteStride || 12;
        const count = acc.count ?? 0;
        for (let v = 0; v < count; v++) {
          const p = baseOffset + v * stride;
          if (p + 12 > binChunk.length) break;
          const x = binChunk.readFloatLE(p);
          const y = binChunk.readFloatLE(p + 4);
          const z = binChunk.readFloatLE(p + 8);
          if (x < min[0]) min[0] = x;
          if (y < min[1]) min[1] = y;
          if (z < min[2]) min[2] = z;
          if (x > max[0]) max[0] = x;
          if (y > max[1]) max[1] = y;
          if (z > max[2]) max[2] = z;
        }
      }
    }
  }

  const hasBounds = Number.isFinite(min[0]) && Number.isFinite(max[0]);
  const bounds = hasBounds
    ? {
        min: min.map((n) => +n.toFixed(4)),
        max: max.map((n) => +n.toFixed(4)),
        size: [+(max[0] - min[0]).toFixed(4), +(max[1] - min[1]).toFixed(4), +(max[2] - min[2]).toFixed(4)],
        center: [+((min[0] + max[0]) / 2).toFixed(4), +((min[1] + max[1]) / 2).toFixed(4), +((min[2] + max[2]) / 2).toFixed(4)],
        maxExtent: +Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]).toFixed(4),
      }
    : null;

  const warnings = [];
  if (bounds) {
    if (bounds.maxExtent > 100 || bounds.maxExtent < 0.05) {
      warnings.push(`Extreme scale (maxExtent=${bounds.maxExtent}); normalize model scale toward ~1-10 world units.`);
    }
    const offCenter = Math.hypot(bounds.center[0], bounds.center[2]);
    if (offCenter > Math.max(1, bounds.maxExtent * 0.5)) {
      warnings.push(`Pivot is off-center in XZ (${bounds.center[0]}, ${bounds.center[2]}).`);
    }
  }

  return {
    version,
    bytes: buf.length,
    kb: +(buf.length / 1024).toFixed(2),
    meshes: meshes.length,
    materials: Array.isArray(gltf.materials) ? gltf.materials.length : 0,
    textures: Array.isArray(gltf.textures) ? gltf.textures.length : 0,
    animations: Array.isArray(gltf.animations) ? gltf.animations.length : 0,
    totalVertices,
    bounds,
    warnings,
  };
}

function findGlbFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'dist' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findGlbFiles(full, acc);
    else if (entry.isFile() && /\.glb$/i.test(entry.name)) acc.push(full);
  }
  return acc;
}

export function normalizeAssets(targetArg, opts = {}) {
  const candidatePath = path.resolve(ROOT, targetArg);
  let files = [];
  let gameRoot = null;

  if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
    files = [candidatePath];
    const rel = path.relative(GAMES_DIR, candidatePath);
    if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
      const slug = rel.split(path.sep)[0];
      if (slug) gameRoot = path.join(GAMES_DIR, slug);
    }
  } else if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isDirectory()) {
    files = findGlbFiles(candidatePath);
    gameRoot = candidatePath;
  } else {
    const slug = resolveGame(targetArg);
    gameRoot = path.join(GAMES_DIR, slug);
    files = findGlbFiles(gameRoot);
  }

  const assets = [];
  for (const file of files) {
    const buf = fs.readFileSync(file);
    const info = inspectGlbBuffer(buf);
    let gzipOut = null;

    if (opts.gzip) {
      const outDir = opts.out
        ? path.resolve(ROOT, opts.out)
        : gameRoot
          ? path.join(gameRoot, 'assets', 'deferred')
          : path.join(path.dirname(file), 'deferred');
      fs.mkdirSync(outDir, { recursive: true });
      const gzFile = path.join(outDir, `${path.basename(file)}.gz`);
      const gzBuf = zlib.gzipSync(buf, { level: 9 });
      fs.writeFileSync(gzFile, gzBuf);
      const relToGame = gameRoot ? path.relative(gameRoot, gzFile).replace(/\\/g, '/') : path.basename(gzFile);
      gzipOut = {
        file: path.relative(ROOT, gzFile).replace(/\\/g, '/'),
        bytes: gzBuf.length,
        kb: +(gzBuf.length / 1024).toFixed(2),
        ratio: +(gzBuf.length / Math.max(1, buf.length)).toFixed(3),
        buildDataEntry: {
          id: path.basename(file, path.extname(file)),
          file: relToGame,
          mime: 'model/gltf-binary',
        },
      };
    }

    assets.push({
      file: path.relative(ROOT, file).replace(/\\/g, '/'),
      ...info,
      ...(gzipOut ? { gzip: gzipOut } : {}),
    });
  }

  return { count: assets.length, assets };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const target = args._[0];
  if (!target) {
    failResult(
      'MISSING_TARGET',
      'Usage: node tools/asset-norm.mjs <file.glb|slug> [--gzip] [--out <dir>] [--json]',
      'Pass a .glb path or a game <slug>.',
      {},
      isJson,
    );
  }
  try {
    const res = normalizeAssets(target, {
      gzip: Boolean(args.gzip),
      out: typeof args.out === 'string' ? args.out : undefined,
    });
    emitResult(res, isJson, (d) =>
      `[asset-norm] Inspected ${d.count} GLB file(s): ${d.assets.map((a) => `${a.file} (${a.kb} KB, ${a.totalVertices} verts)`).join(', ') || 'none'}`);
  } catch (err) {
    failResult(err?.code || 'ASSET_NORM_FAILED', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
