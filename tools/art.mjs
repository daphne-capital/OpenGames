/**
 * Pluggable BYOK Art Provider & Offline Headless WebGL2 Atmospheric Backdrop Baker.
 *
 * Usage:
 *   node tools/art.mjs status [--json]
 *   node tools/art.mjs image --prompt "... no text, no watermark" --out <file.png> [--size 1024x1024] [--transparent] [--json]
 *   node tools/art.mjs bake-backdrop (--preset <id> | --art <ArtStyleId> | --setting <SettingId>) --out <file.png> [--w 1600 --h 900] [--seed 1] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';
import { findBrowserExecutable, launchSession } from './lib/browser-harness.mjs';
import { BACKDROP_GLSL, BACKDROP_PRESETS, resolveBackdropPreset } from './lib/backdrop-shader.mjs';
import { findBlenderExecutable } from './blender.mjs';

export { BACKDROP_PRESETS, resolveBackdropPreset };

const COPYCAT_RE = /\b(?:mario|zelda|pokemon|pikachu|nintendo|minecraft|fortnite|roblox|genshin|overwatch|valorant|call\s+of\s+duty|warcraft|diablo|elden\s+ring|hollow\s+knight|cuphead|celeste|undertale|stardew\s+valley|disney|pixar|marvel|star\s+wars|mickey\s+mouse|sonic\s+the\s+hedgehog)\b|(?:\bcopycat\b|\bclone\s+of\b|\bripoff\s+of\b|\bscreenshot\s+from\b)/i;

/** Report configured optional BYOK env-var art providers plus local Blender & offline backdrop baker availability. */
export function getArtStatus(env = process.env) {
  const blenderExe = findBlenderExecutable();
  let browserExe = null;
  try { browserExe = findBrowserExecutable(); } catch { browserExe = null; }

  const openaiBaseUrl = (env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  return {
    ok: true,
    providers: {
      openai: {
        supported: true,
        configured: Boolean(env.OPENAI_API_KEY),
        baseUrl: openaiBaseUrl,
        envVars: ['OPENAI_API_KEY', 'OPENAI_BASE_URL'],
      },
      gemini: {
        supported: false,
        configured: Boolean(env.GEMINI_API_KEY),
        envVars: ['GEMINI_API_KEY'],
      },
      comfyui: {
        supported: false,
        configured: Boolean(env.COMFYUI_URL),
        url: env.COMFYUI_URL || null,
        envVars: ['COMFYUI_URL'],
      },
      hy3d: {
        supported: false,
        configured: Boolean(env.HY3D_CMD),
        command: env.HY3D_CMD || null,
        envVars: ['HY3D_CMD'],
      },
    },
    localBakers: {
      blender: {
        available: Boolean(blenderExe),
        executable: blenderExe,
      },
      backdropBaker: {
        available: Boolean(browserExe),
        executable: browserExe,
        presets: [...BACKDROP_PRESETS],
      },
    },
  };
}

/** Enforce strict prompt hygiene: block franchise/brand copycats and require `"no text, no watermark"`. */
export function validateImagePrompt(prompt) {
  const text = String(prompt ?? '').trim();
  if (text.length < 8) {
    const err = new Error('Image --prompt must be at least 8 characters long.');
    err.code = 'MISSING_PROMPT';
    err.suggestedFix = 'Provide a descriptive art prompt ending with "no text, no watermark".';
    throw err;
  }
  const copyHit = COPYCAT_RE.exec(text);
  if (copyHit) {
    const err = new Error(`Prompt hygiene rejected brand/game copycat phrase: "${copyHit[0]}".`);
    err.code = 'PROMPT_HYGIENE_COPYCAT';
    err.suggestedFix = 'Describe original visual forms, materials, lighting, and palette instead of protected franchises or brands.';
    throw err;
  }
  if (!/\bno\s+text\b/i.test(text) || !/\bno\s+watermarks?\b/i.test(text)) {
    const err = new Error('Prompt hygiene rejected prompt missing required guard phrase "no text, no watermark".');
    err.code = 'PROMPT_HYGIENE_MISSING_GUARD';
    err.suggestedFix = 'Append ", no text, no watermark" to your --prompt.';
    throw err;
  }
  return text;
}

/** Generate a 2D image asset via OpenAI-compatible `v1/images/generations` when `OPENAI_API_KEY` is configured. */
export async function generateArtImage(opts = {}) {
  const cleanPrompt = validateImagePrompt(opts.prompt);
  if (!opts.out) {
    const err = new Error('Missing `--out <file.png>` output path.');
    err.code = 'MISSING_OUT_PATH';
    err.suggestedFix = 'Pass --out games/<slug>/assets/art.png.';
    throw err;
  }

  const env = opts.env || process.env;
  const apiKey = opts.apiKey ?? env.OPENAI_API_KEY;
  if (!apiKey) {
    const status = getArtStatus(env);
    const err = new Error('OPENAI_API_KEY is not configured for remote image generation.');
    err.code = 'ART_PROVIDER_UNCONFIGURED';
    err.suggestedFix =
      'Set OPENAI_API_KEY (and optional OPENAI_BASE_URL) for remote generation, or bake offline procedural art via `node tools/art.mjs bake-backdrop --preset twilight-sky --out <file.png> --json` and `node tools/blender.mjs run <script.py> --json`.';
    err.details = {
      providers: status.providers,
      localBakers: status.localBakers,
      offlineGuidance: [
        'node tools/art.mjs bake-backdrop --preset twilight-sky --out games/<slug>/assets/backdrop.png --json',
        'node tools/blender.mjs run <builder.py> --json (builds normalized .glb + 2D turntable spritesheets offline)',
      ],
    };
    throw err;
  }

  const baseUrl = String(opts.baseUrl ?? env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = String(opts.model ?? env.OPENAI_IMAGE_MODEL ?? 'gpt-image-1');
  const size = String(opts.size || '1024x1024');
  const transparent = Boolean(opts.transparent);
  const fetchFn = opts.fetchImpl || globalThis.fetch;

  const body = {
    model,
    prompt: cleanPrompt,
    size,
    n: 1,
    ...(transparent ? { background: 'transparent' } : {}),
    ...(model.startsWith('dall-e') ? { response_format: 'b64_json' } : {}),
  };

  const res = await fetchFn(`${baseUrl}/images/generations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    const err = new Error(`Image provider HTTP ${res.status}: ${errBody.slice(0, 320)}`);
    err.code = 'ART_PROVIDER_HTTP_ERROR';
    throw err;
  }

  const payload = await res.json();
  const item = payload?.data?.[0];
  let pngBuf = null;
  if (item?.b64_json) {
    pngBuf = Buffer.from(item.b64_json, 'base64');
  } else if (item?.url) {
    const imgRes = await fetchFn(item.url);
    if (!imgRes.ok) throw new Error(`Failed downloading generated image URL (HTTP ${imgRes.status}).`);
    pngBuf = Buffer.from(await imgRes.arrayBuffer());
  }
  if (!pngBuf || pngBuf.length < 32) {
    const err = new Error('Image provider returned empty image data.');
    err.code = 'ART_PROVIDER_EMPTY_RESPONSE';
    throw err;
  }

  const absOut = path.isAbsolute(opts.out) ? opts.out : path.resolve(process.cwd(), opts.out);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, pngBuf);
  const relOut = path.relative(ROOT, absOut).replace(/\\/g, '/');

  return {
    ok: true,
    provider: 'openai',
    model,
    size,
    transparent,
    outFile: relOut.startsWith('..') ? absOut : relOut,
    bytes: pngBuf.length,
  };
}

/** Render a `1600x900` multi-layered atmospheric backdrop PNG offline via headless Chromium WebGL2. */
export async function bakeBackdrop(opts = {}) {
  const preset = resolveBackdropPreset({ preset: opts.preset, art: opts.art, setting: opts.setting });
  const presetIdx = BACKDROP_PRESETS.indexOf(preset);
  if (presetIdx === -1) {
    const err = new Error(`Invalid backdrop preset "${opts.preset || opts.art || opts.setting || ''}". Allowed: ${BACKDROP_PRESETS.join(', ')}`);
    err.code = 'INVALID_BACKDROP_PRESET';
    err.suggestedFix = `Pass --preset <${BACKDROP_PRESETS.join('|')}>, or --art <ArtStyleId>, or --setting <SettingId>.`;
    throw err;
  }
  if (!opts.out) {
    const err = new Error('Missing `--out <file.png>` output path.');
    err.code = 'MISSING_OUT_PATH';
    err.suggestedFix = 'Pass --out games/<slug>/assets/backdrop.png.';
    throw err;
  }

  const width = Math.max(64, Math.min(4096, Number(opts.w || opts.width || 1600) | 0));
  const height = Math.max(64, Math.min(4096, Number(opts.h || opts.height || 900) | 0));
  const seed = Number.isFinite(Number(opts.seed)) ? Number(opts.seed) : 1;
  const absOut = path.isAbsolute(opts.out) ? opts.out : path.resolve(process.cwd(), opts.out);

  const session = await launchSession({ gpu: opts.gpu });
  try {
    const page = await session.browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    try {
      const b64Png = await page.evaluate(([W, H, seedVal, pIdx, fragSrc]) => {
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
        if (!gl) throw new Error('WebGL2 unavailable in backdrop baker.');

        const vertSrc = `#version 300 es
          in vec2 aPos;
          void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

        const compile = (type, src) => {
          const sh = gl.createShader(type);
          gl.shaderSource(sh, src);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            throw new Error(`Shader compile error: ${gl.getShaderInfoLog(sh)}`);
          }
          return sh;
        };

        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          throw new Error(`Shader link error: ${gl.getProgramInfoLog(prog)}`);
        }

        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        gl.viewport(0, 0, W, H);
        gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), W, H);
        gl.uniform1f(gl.getUniformLocation(prog, 'uSeed'), seedVal);
        gl.uniform1i(gl.getUniformLocation(prog, 'uPreset'), pIdx);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.finish();

        return canvas.toDataURL('image/png').split(',')[1];
      }, [width, height, seed, presetIdx, BACKDROP_GLSL]);

      const pngBuf = Buffer.from(b64Png, 'base64');
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, pngBuf);
      const relOut = path.relative(ROOT, absOut).replace(/\\/g, '/');
      return {
        ok: true,
        preset,
        width,
        height,
        seed,
        outFile: relOut.startsWith('..') ? absOut : relOut,
        bytes: pngBuf.length,
      };
    } finally {
      await page.close().catch(() => {});
    }
  } finally {
    await session.close();
  }
}

async function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const sub = String(args._[0] || '').toLowerCase();

  if (!sub || args.help) {
    failResult(
      'MISSING_SUBCOMMAND',
      'Usage: node tools/art.mjs <status|image|bake-backdrop> [options] [--json]',
      'Run `node tools/art.mjs status --json` or `node tools/art.mjs bake-backdrop --preset twilight-sky --out backdrop.png --json`.',
      {},
      isJson,
    );
  }

  try {
    if (sub === 'status') {
      const res = getArtStatus();
      emitResult(res, isJson, (d) =>
        `[art] openai=${d.providers.openai.configured} gemini=${d.providers.gemini.configured} comfyui=${d.providers.comfyui.configured} hy3d=${d.providers.hy3d.configured} blender=${d.localBakers.blender.available}`);
      return;
    }
    if (sub === 'image') {
      const res = await generateArtImage({
        prompt: typeof args.prompt === 'string' ? args.prompt : '',
        out: typeof args.out === 'string' ? args.out : '',
        size: typeof args.size === 'string' ? args.size : '1024x1024',
        ...(typeof args.model === 'string' ? { model: args.model } : {}),
        transparent: Boolean(args.transparent),
      });
      emitResult(res, isJson, (d) => `[art] Generated ${d.size} image -> ${d.outFile} (${d.bytes} bytes)`);
      return;
    }
    if (sub === 'bake-backdrop') {
      const res = await bakeBackdrop({
        preset: typeof args.preset === 'string' ? args.preset : '',
        art: typeof args.art === 'string' ? args.art : '',
        setting: typeof args.setting === 'string' ? args.setting : '',
        out: typeof args.out === 'string' ? args.out : '',
        w: args.w ? Number(args.w) : 1600,
        h: args.h ? Number(args.h) : 900,
        seed: args.seed !== undefined ? Number(args.seed) : 1,
        gpu: typeof args.gpu === 'string' ? args.gpu : undefined,
      });
      emitResult(res, isJson, (d) => `[art] Baked ${d.width}x${d.height} "${d.preset}" backdrop -> ${d.outFile} (${d.bytes} bytes)`);
      return;
    }
    failResult('UNKNOWN_SUBCOMMAND', `Unknown subcommand "${sub}".`, 'Expected: status, image, or bake-backdrop.', {}, isJson);
  } catch (err) {
    failResult(err?.code || 'ART_ERROR', err?.message || String(err), err?.suggestedFix || '', err?.details || {}, isJson);
  }
}

if (isMainModule(import.meta.url)) {
  main();
}
