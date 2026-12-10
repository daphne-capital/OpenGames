// Portable Playwright-core browser harness for OpenGames screenshot, film, tour, and 20-stage acceptance checks.
// Discovers Chrome or Edge across Windows, macOS, and Linux, auto-selects hardware GPU with SwiftShader fallback,
// injects FPS/WebAudio/Gamepad probes, and exposes frameStats + analyzePngBuffer + tileContactSheet.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { ROOT, logProgress } from './cli.mjs';
import { startStaticServer } from './static-server.mjs';
import { analyzePngBuffer, analyzeRgbaBuffer, frameStats, saveThumbJpeg, stitchContactSheetWithBrowser } from './image-utils.mjs';

export { analyzePngBuffer, analyzeRgbaBuffer, frameStats, saveThumbJpeg };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const PAD = Object.freeze({
  A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7,
  BACK: 8, START: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15, GUIDE: 16,
});

const SOFTWARE_RE = /swiftshader|llvmpipe|lavapipe|softpipe|Basic Render Driver|\bWARP\b/i;
const SWIFTSHADER_ARGS = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'];
const HW_GPU_ARGS = process.platform === 'win32'
  ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
  : process.platform === 'darwin'
    ? ['--use-angle=metal', '--ignore-gpu-blocklist']
    : ['--use-gl=angle', '--ignore-gpu-blocklist'];

/** @type {import('playwright-core').Browser | null} */
let lastActiveBrowser = null;

/** Discover Chrome or Microsoft Edge executable across Windows, macOS, Linux, or CHROME_PATH. */
export function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates = [];
  if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const base of roots) {
      candidates.push(
        path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(base, 'Chromium', 'Application', 'chrome.exe'),
      );
    }
  } else if (process.platform === 'darwin') {
    const home = os.homedir();
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      path.join(home, 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'),
      path.join(home, 'Applications', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/opt/google/chrome/chrome',
      '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
    );
    const pathDirs = String(process.env.PATH || '').split(path.delimiter).filter(Boolean);
    for (const dir of pathDirs) {
      for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
        candidates.push(path.join(dir, bin));
      }
    }
  }
  try {
    const pwExec = chromium.executablePath();
    if (pwExec) candidates.push(pwExec);
  } catch { /* optional playwright-installed chromium */ }
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    const err = new Error(`No Chrome or Edge browser found. Checked: ${candidates.join(', ')}`);
    err.code = 'BROWSER_NOT_FOUND';
    err.suggestedFix = 'Install Google Chrome or Microsoft Edge, or set CHROME_PATH=/path/to/chrome.';
    throw err;
  }
  return found;
}

function pageProbe() {
  const raf = window.requestAnimationFrame.bind(window);
  const P = (window.__probe = {
    frames: 0, t0: performance.now(), last: 0, longFrames: 0, worst: 0, deltas: [],
    reset() { this.frames = 0; this.t0 = performance.now(); this.last = 0; this.longFrames = 0; this.worst = 0; this.deltas = []; },
    stats() {
      const el = (performance.now() - this.t0) / 1000;
      const d = this.deltas.slice().sort((a, b) => a - b);
      const pct = (p) => (d.length ? d[Math.min(d.length - 1, Math.floor(d.length * p))] : 0);
      return {
        seconds: +el.toFixed(2), frames: this.frames, fps: +(this.frames / Math.max(el, 1e-3)).toFixed(1),
        medianMs: +pct(0.5).toFixed(1), p95Ms: +pct(0.95).toFixed(1), worstMs: +this.worst.toFixed(1), longFrames: this.longFrames,
      };
    },
  });
  const tick = (now) => {
    if (P.last) {
      const dt = now - P.last;
      if (P.deltas.length < 12000) P.deltas.push(dt);
      if (dt > 34) P.longFrames++;
      if (dt > P.worst) P.worst = dt;
    }
    P.last = now; P.frames++;
    raf(tick);
  };
  raf(tick);
}

function audioTap() {
  const A = (window.__audio = { taps: [] });
  const origConnect = AudioNode.prototype.connect;
  const tapMap = new WeakMap();
  AudioNode.prototype.connect = function (target, ...rest) {
    try {
      const isOffline = typeof OfflineAudioContext !== 'undefined' && target?.context instanceof OfflineAudioContext;
      if (target instanceof AudioDestinationNode && !isOffline) {
        const ctx = target.context;
        let tap = tapMap.get(ctx);
        if (!tap) {
          const an = ctx.createAnalyser();
          an.fftSize = 4096; an.smoothingTimeConstant = 0;
          tap = { ctx, an, buf: new Float32Array(4096) };
          tapMap.set(ctx, tap); A.taps.push(tap);
        }
        if (typeof rest[0] === 'number') origConnect.call(this, tap.an, rest[0]);
        else origConnect.call(this, tap.an);
      }
    } catch { /* never disrupt game audio graph */ }
    return origConnect.call(this, target, ...rest);
  };
  A.sample = () => {
    let peak = 0, sum = 0, n = 0, running = 0;
    for (const t of A.taps) {
      if (t.ctx.state === 'running') running++;
      t.an.getFloatTimeDomainData(t.buf);
      for (let i = 0; i < t.buf.length; i++) {
        const v = Math.abs(t.buf[i]);
        if (v > peak) peak = v;
        sum += v * v; n++;
      }
    }
    return { contexts: A.taps.length, running, peak: +peak.toFixed(4), rms: +(n ? Math.sqrt(sum / n) : 0).toFixed(5) };
  };
}

function fakePad() {
  const pad = {
    id: 'OpenGames Standard Gamepad', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
    vibrationActuator: { playEffect: () => Promise.resolve('complete'), reset: () => Promise.resolve('complete') },
  };
  window.__pad = pad;
  window.__padPress = (btn, on) => {
    const b = pad.buttons[btn];
    if (b) { b.pressed = !!on; b.touched = !!on; b.value = on ? 1 : 0; pad.timestamp++; }
  };
  window.__padStick = (x, y, right = false) => {
    pad.axes[right ? 2 : 0] = x; pad.axes[right ? 3 : 1] = y; pad.timestamp++;
  };
  navigator.getGamepads = () => [pad, null, null, null];
}

async function probeWebGL2(browser) {
  const page = await browser.newPage({ locale: 'en-US' });
  try {
    return await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return null;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'WebGL2';
    });
  } finally {
    await page.close().catch(() => {});
  }
}

/** Launch headless Chrome/Edge + ephemeral 127.0.0.1:0 static server with automatic GPU -> SwiftShader fallback. */
export async function launchSession(opts = {}) {
  const executablePath = findBrowserExecutable();
  const mode = String(opts.gpu || process.env.OPENGAMES_GPU || 'auto').toLowerCase();
  const headless = opts.headless ?? true;
  const server = opts.server ?? await startStaticServer({ rootDir: opts.rootDir ?? ROOT });
  const ownServer = !opts.server;

  const launchMode = async (gpuArgs, requireHw) => {
    const browser = await chromium.launch({
      executablePath, headless,
      args: [
        '--no-sandbox', '--disable-dev-shm-usage', '--mute-audio', '--hide-scrollbars',
        ...(process.platform === 'win32' || process.platform === 'linux' ? ['--disable-audio-output'] : []),
        ...(opts.userGesture ? [] : ['--autoplay-policy=no-user-gesture-required']),
        '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows', ...gpuArgs,
      ],
    });
    try {
      const renderer = await probeWebGL2(browser);
      if (!renderer) throw new Error('WebGL2 context unavailable');
      if (requireHw && SOFTWARE_RE.test(renderer)) throw new Error(`Hardware GPU requested but got software (${renderer})`);
      return { browser, renderer };
    } catch (err) {
      await browser.close().catch(() => {});
      throw err;
    }
  };

  let launched, usedMode = mode === 'swiftshader' || mode === 'software' ? 'swiftshader' : 'gpu';
  try {
    if (usedMode === 'swiftshader') {
      launched = await launchMode(SWIFTSHADER_ARGS, false);
    } else {
      try {
        launched = await launchMode(HW_GPU_ARGS, mode === 'gpu');
      } catch (err) {
        if (mode !== 'auto') throw err;
        logProgress(`[browser-harness] Hardware WebGL2 unavailable (${err.message}); falling back to SwiftShader.`);
        usedMode = 'swiftshader';
        launched = await launchMode(SWIFTSHADER_ARGS, false);
      }
    }
  } catch (err) {
    if (ownServer) await server.close().catch(() => {});
    throw err;
  }

  lastActiveBrowser = launched.browser;
  return {
    browser: launched.browser, server, executablePath, gpu: usedMode,
    renderer: launched.renderer, software: SOFTWARE_RE.test(launched.renderer),
    async close() {
      if (lastActiveBrowser === launched.browser) lastActiveBrowser = null;
      await launched.browser.close().catch(() => {});
      if (ownServer) await server.close().catch(() => {});
    },
  };
}

/** Open an instrumented game page tracking console/page/network/external/dialog errors. */
export async function openPage(session, pagePath, opts = {}) {
  const width = opts.width ?? 1280, height = opts.height ?? 720;
  const context = opts.context ?? await session.browser.newContext({
    viewport: { width, height }, deviceScaleFactor: opts.dpr ?? 1,
    hasTouch: !!opts.touch, isMobile: !!opts.touch, locale: opts.locale ?? 'en-US',
  });
  const ownContext = !opts.context;
  const page = await context.newPage();
  await page.addInitScript(pageProbe);
  if (opts.audio !== false) await page.addInitScript(audioTap);
  if (opts.pad !== false) await page.addInitScript(fakePad);

  const errors = [], warnings = [];
  const origin = session.server.url;
  const rel = String(pagePath).replace(/^[/\\]+/, '').replace(/\\/g, '/');
  const baseFileHref = pathToFileURL(path.join(ROOT, rel)).href;
  const base = opts.file ? baseFileHref : `${origin}/${rel}`;
  const cleanDocUrl = baseFileHref.split('?')[0].split('#')[0];
  const note = (type, text) => { errors.push({ type, text }); };

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!/^Failed to load resource/.test(txt)) note('console.error', txt);
    } else if (msg.type() === 'warning') warnings.push(msg.text());
  });
  page.on('pageerror', (err) => note('pageerror', err?.stack || err?.message || String(err)));
  page.on('requestfailed', (req) => {
    const ft = req.failure()?.errorText || 'unknown';
    if (!/ERR_ABORTED/.test(ft)) note('requestfailed', `${req.url()} (${ft})`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) note(`http-${res.status()}`, res.url());
  });
  page.on('request', (req) => {
    const u = req.url();
    if (/^(?:data|blob|about|chrome|devtools):/i.test(u)) return;
    if (opts.file) {
      if (u.split('?')[0].split('#')[0] !== cleanDocUrl && !opts.allowExternal) note('external-request', u);
    } else if (!u.startsWith(origin) && !opts.allowExternal) {
      note('external-request', u);
    }
  });
  page.on('dialog', (d) => { note('dialog', `${d.type()}: ${d.message()}`); d.dismiss().catch(() => {}); });

  const urlFor = (q) => (q ? `${base}${base.includes('?') ? '&' : '?'}${String(q).replace(/^\?/, '')}` : base);
  return {
    page, context, session, errors, warnings, width, height, url: urlFor(opts.query),
    async load(query = opts.query) { this.url = urlFor(query); await page.goto(this.url, { waitUntil: 'load', timeout: 30000 }); },
    async waitForReady(timeoutMs = 15000) {
      const t0 = Date.now();
      while (Date.now() - t0 < timeoutMs) {
        const fatal = errors.find((e) => e.type === 'pageerror');
        if (fatal) throw new Error(`Uncaught error before ready: ${fatal.text.split('\n')[0]}`);
        const ok = await page.evaluate(() => Boolean(window.__GAME__ && window.__GAME__.ready)).catch(() => false);
        if (ok) return true;
        await sleep(40);
      }
      throw new Error(`Timed out after ${timeoutMs}ms waiting for window.__GAME__.ready`);
    },
    frameStats: () => frameStats(page),
    frameStatsFromBuffer: (buf) => analyzePngBuffer(session.browser, buf),
    audioSample: () => page.evaluate(() => (window.__audio ? window.__audio.sample() : null)),
    fpsStats: () => page.evaluate(() => (window.__probe ? window.__probe.stats() : null)),
    resetFps: () => page.evaluate(() => window.__probe?.reset()),
    async padTap(btn, holdMs = 80) {
      await page.evaluate((b) => window.__padPress?.(b, true), btn);
      await sleep(holdMs);
      await page.evaluate((b) => window.__padPress?.(b, false), btn);
    },
    async close() { await page.close().catch(() => {}); if (ownContext) await context.close().catch(() => {}); },
  };
}

/** Stitch `{ buffer: Buffer, label: string }[]` into a crisp labelled PNG contact sheet (`cols = 3` default). */
export async function tileContactSheet(frames, outPath, cols = 3, sessionOrBrowser = null) {
  if (!Array.isArray(frames) || frames.length === 0) throw new Error('tileContactSheet requires at least 1 frame.');
  let tempSession = null;
  let browser = sessionOrBrowser?.browser ?? sessionOrBrowser ?? lastActiveBrowser;
  if (!browser) { tempSession = await launchSession(); browser = tempSession.browser; }
  try {
    return await stitchContactSheetWithBrowser(browser, frames, outPath, cols);
  } finally {
    if (tempSession) await tempSession.close();
  }
}
