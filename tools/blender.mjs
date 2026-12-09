/**
 * Headless Blender 5.x procedural 3D asset builder & 4-view contact-sheet renderer.
 * Runs Blender strictly hidden (`--background --factory-startup -noaudio`, `windowsHide: true`)
 * with an isolated `TEMP`/`TMP` directory and `tools/blender` on `PYTHONPATH`.
 *
 * Usage:
 *   node tools/blender.mjs probe [--json]
 *   node tools/blender.mjs run <script.py> [args...] [--json]
 *   node tools/blender.mjs sheet <glbPath> --out <4view.png> [--res 512] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  ROOT,
  ensureTmpDir,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';

const execFileAsync = promisify(execFile);
export const BLENDER_KIT_DIR = path.join(ROOT, 'tools', 'blender');
export const BLENDER_KIT_PATH = path.join(BLENDER_KIT_DIR, 'og_blender_kit.py');

function scanBlenderFoundationDir(foundationDir) {
  if (!foundationDir || !fs.existsSync(foundationDir)) return [];
  try {
    return fs
      .readdirSync(foundationDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && /^Blender\b/i.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      .map((dirName) => path.join(foundationDir, dirName, 'blender.exe'))
      .filter((exe) => fs.existsSync(exe));
  } catch {
    return [];
  }
}

/**
 * Auto-discover a local headless-capable Blender executable across Windows, macOS, and Linux.
 * @returns {string | null}
 */
export function findBlenderExecutable() {
  if (process.env.BLENDER && fs.existsSync(process.env.BLENDER)) {
    return path.resolve(process.env.BLENDER);
  }

  const candidates = [];
  if (process.platform === 'win32') {
    const winRoots = Array.from(
      new Set(['C:\\Program Files', process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)),
    );
    for (const root of winRoots) {
      candidates.push(...scanBlenderFoundationDir(path.join(root, 'Blender Foundation')));
    }
  } else if (process.platform === 'darwin') {
    candidates.push('/Applications/Blender.app/Contents/MacOS/Blender');
    if (fs.existsSync('/Applications')) {
      try {
        const apps = fs
          .readdirSync('/Applications')
          .filter((n) => /^Blender.*\.app$/i.test(n))
          .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
        for (const app of apps) candidates.push(path.join('/Applications', app, 'Contents', 'MacOS', 'Blender'));
      } catch { /* ignore */ }
    }
  } else {
    candidates.push('/usr/bin/blender', '/usr/local/bin/blender', '/snap/bin/blender');
  }

  const pathDirs = String(process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const binName = process.platform === 'win32' ? 'blender.exe' : 'blender';
  for (const dir of pathDirs) {
    candidates.push(path.join(dir, binName));
  }

  const hit = candidates.find((p) => fs.existsSync(p));
  return hit ? path.resolve(hit) : null;
}

export function requireBlenderExecutable() {
  const exe = findBlenderExecutable();
  if (!exe) {
    const err = new Error('Blender executable not found in BLENDER env var or standard install locations.');
    err.code = 'BLENDER_NOT_FOUND';
    err.suggestedFix = 'Install Blender 4.2+/5.x or set BLENDER="/path/to/blender" in your environment.';
    throw err;
  }
  return exe;
}

function extractMarkerJson(stdout) {
  const lines = String(stdout || '').split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const idx = lines[i].indexOf('OG_BLENDER_JSON:');
    if (idx !== -1) {
      try {
        return JSON.parse(lines[i].slice(idx + 'OG_BLENDER_JSON:'.length));
      } catch { /* ignore malformed marker */ }
    }
  }
  return null;
}

function readPngDimensions(pngBuf) {
  if (!Buffer.isBuffer(pngBuf) || pngBuf.length < 24 || pngBuf.readUInt32BE(0) !== 0x89504e47) {
    throw new Error('Rendered output is not a valid PNG file.');
  }
  return {
    width: pngBuf.readUInt32BE(16),
    height: pngBuf.readUInt32BE(20),
  };
}

/**
 * Execute a Blender Python script strictly headless & hidden with an isolated temp dir.
 * @param {string} scriptPath
 * @param {readonly string[]} [scriptArgs]
 * @param {{ cwd?: string, timeoutMs?: number }} [opts]
 */
export async function runBlenderScript(scriptPath, scriptArgs = [], opts = {}) {
  const executable = requireBlenderExecutable();
  const absScript = path.isAbsolute(scriptPath)
    ? scriptPath
    : (fs.existsSync(path.resolve(process.cwd(), scriptPath))
        ? path.resolve(process.cwd(), scriptPath)
        : path.resolve(ROOT, scriptPath));

  if (!fs.existsSync(absScript)) {
    const err = new Error(`Blender Python script not found: ${scriptPath}`);
    err.code = 'SCRIPT_NOT_FOUND';
    err.suggestedFix = 'Pass a valid path to a .py Blender builder script.';
    throw err;
  }

  const isolatedTmp = fs.mkdtempSync(path.join(ensureTmpDir(), 'blender-'));
  const pythonPath = [BLENDER_KIT_DIR, process.env.PYTHONPATH].filter(Boolean).join(path.delimiter);
  const blenderArgs = [
    '--background',
    '--factory-startup',
    '-noaudio',
    '--threads',
    '4',
    '--python-use-system-env',
    '--python-exit-code',
    '1',
    '--python',
    absScript,
    '--',
    ...scriptArgs.map((a) => String(a)),
  ];

  try {
    const { stdout, stderr } = await execFileAsync(executable, blenderArgs, {
      cwd: opts.cwd || ROOT,
      windowsHide: true,
      timeout: opts.timeoutMs ?? 180000,
      maxBuffer: 32 * 1024 * 1024,
      env: {
        ...process.env,
        TEMP: isolatedTmp,
        TMP: isolatedTmp,
        TMPDIR: isolatedTmp,
        PYTHONPATH: pythonPath,
        PYTHONDONTWRITEBYTECODE: '1',
      },
    });
    const marker = extractMarkerJson(stdout);
    const tail = String(stdout || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith('OG_BLENDER_JSON:'))
      .slice(-12);

    return {
      ok: true,
      executable,
      script: path.relative(ROOT, absScript).replace(/\\/g, '/'),
      args: scriptArgs.map(String),
      ...(marker ? { result: marker } : {}),
      stdoutTail: tail,
      stderrTail: String(stderr || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(-6),
    };
  } catch (err) {
    const outText = `${err?.stdout || ''}\n${err?.stderr || ''}`.trim();
    const tailLines = outText.split(/\r?\n/).slice(-18).join('\n');
    const wrapped = new Error(`Headless Blender script failed (${path.basename(absScript)}): ${tailLines || err.message}`);
    wrapped.code = 'BLENDER_EXEC_FAILED';
    wrapped.suggestedFix = 'Inspect the Python traceback above and verify Blender 5.x bpy API calls.';
    throw wrapped;
  } finally {
    fs.rmSync(isolatedTmp, { recursive: true, force: true });
  }
}

/** Probe local Blender version, EEVEE/Cycles engines, and glTF 2.0 importer/exporter availability. */
export async function probeBlender() {
  const run = await runBlenderScript(BLENDER_KIT_PATH, ['__probe__']);
  const info = run.result;
  if (!info) {
    const err = new Error('Blender probe completed without emitting capability payload.');
    err.code = 'BLENDER_PROBE_FAILED';
    throw err;
  }
  if (!info.eevee && !info.cycles) {
    const err = new Error('Neither EEVEE nor Cycles render engine is available in headless Blender.');
    err.code = 'BLENDER_ENGINE_UNAVAILABLE';
    throw err;
  }
  if (!info.gltfExporter) {
    const err = new Error('Blender glTF 2.0 exporter (`bpy.ops.export_scene.gltf`) is unavailable.');
    err.code = 'BLENDER_GLTF_UNAVAILABLE';
    throw err;
  }
  return {
    ok: true,
    executable: run.executable,
    version: info.version,
    engines: { eevee: Boolean(info.eevee), cycles: Boolean(info.cycles) },
    gltfExporter: Boolean(info.gltfExporter),
    gltfImporter: Boolean(info.gltfImporter),
  };
}

/** Import any `.glb` in headless Blender and render a `2048x512` 4-view studio contact sheet (`Front`, `3/4`, `Side`, `Top`). */
export async function renderGlbSheet(glbPath, outPngPath, opts = {}) {
  if (!glbPath) {
    const err = new Error('Missing <glbPath> argument for `blender.mjs sheet`.');
    err.code = 'MISSING_GLB_PATH';
    throw err;
  }
  if (!outPngPath) {
    const err = new Error('Missing `--out <4view.png>` argument for `blender.mjs sheet`.');
    err.code = 'MISSING_OUT_PATH';
    err.suggestedFix = 'Pass --out <path/to/4view.png>.';
    throw err;
  }
  const absGlb = path.isAbsolute(glbPath) ? glbPath : path.resolve(process.cwd(), glbPath);
  if (!fs.existsSync(absGlb)) {
    const err = new Error(`GLB file not found: ${glbPath}`);
    err.code = 'GLB_NOT_FOUND';
    throw err;
  }
  const absOut = path.isAbsolute(outPngPath) ? outPngPath : path.resolve(process.cwd(), outPngPath);
  const resPerView = Math.max(64, Number(opts.res || 512) | 0);

  const run = await runBlenderScript(BLENDER_KIT_PATH, ['__sheet__', absGlb, absOut, String(resPerView)]);
  if (!fs.existsSync(absOut)) {
    const err = new Error(`Blender finished without writing 4-view sheet: ${absOut}`);
    err.code = 'SHEET_NOT_WRITTEN';
    throw err;
  }
  const buf = fs.readFileSync(absOut);
  const dims = readPngDimensions(buf);
  const relGlb = path.relative(ROOT, absGlb).replace(/\\/g, '/');
  const relOut = path.relative(ROOT, absOut).replace(/\\/g, '/');
  return {
    ok: true,
    executable: run.executable,
    glbFile: relGlb.startsWith('..') ? absGlb : relGlb,
    outFile: relOut.startsWith('..') ? absOut : relOut,
    width: dims.width,
    height: dims.height,
    bytes: buf.length,
    views: ['Front', '3/4', 'Side', 'Top'],
  };
}

function parseRunForwardArgs(rawArgv) {
  let isJson = false;
  const tokens = [];
  let passthroughAll = false;
  for (const tok of rawArgv) {
    if (passthroughAll) { tokens.push(tok); continue; }
    if (tok === '--') { passthroughAll = true; continue; }
    if (tok === '--json') { isJson = true; continue; }
    tokens.push(tok);
  }
  return { isJson, sub: tokens[0], script: tokens[1], scriptArgs: tokens.slice(2) };
}

async function main() {
  const rawArgv = process.argv.slice(2);
  const args = parseArgs(rawArgv);
  const sub = String(args._[0] || '').toLowerCase();
  const isJson = Boolean(args.json);

  if (!sub || args.help) {
    failResult(
      'MISSING_SUBCOMMAND',
      'Usage: node tools/blender.mjs <probe|run|sheet> [options] [--json]',
      'Use `probe`, `run <script.py> [args...]`, or `sheet <file.glb> --out <4view.png>`.',
      {},
      isJson,
    );
  }

  try {
    if (sub === 'probe') {
      const res = await probeBlender();
      emitResult(res, isJson, (d) => `[blender] Blender ${d.version} ready (${d.executable})`);
      return;
    }
    if (sub === 'run') {
      const fwd = parseRunForwardArgs(rawArgv);
      if (!fwd.script) {
        failResult('MISSING_SCRIPT', 'Usage: node tools/blender.mjs run <script.py> [args...] [--json]', 'Pass a .py script path.', {}, fwd.isJson);
      }
      const res = await runBlenderScript(fwd.script, fwd.scriptArgs);
      emitResult(res, fwd.isJson, (d) => `[blender] Executed ${d.script} (${d.args.length} arg(s)).`);
      return;
    }
    if (sub === 'sheet') {
      const glbPath = args._[1];
      const outPath = typeof args.out === 'string' ? args.out : undefined;
      const res = await renderGlbSheet(glbPath, outPath, { res: args.res ? Number(args.res) : 512 });
      emitResult(res, isJson, (d) => `[blender] Rendered ${d.width}x${d.height} 4-view sheet -> ${d.outFile} (${d.bytes} bytes)`);
      return;
    }
    failResult('UNKNOWN_SUBCOMMAND', `Unknown subcommand "${sub}".`, 'Expected: probe, run, or sheet.', {}, isJson);
  } catch (err) {
    failResult(err?.code || 'BLENDER_ERROR', err?.message || String(err), err?.suggestedFix || '', {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
