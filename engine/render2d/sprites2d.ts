import { writeHexRgba } from './palettes.ts';
import { createProg2D, type Prog2D } from './shaders2d.ts';

export interface Texture2DHandle {
  readonly tex: WebGLTexture;
  readonly width: number;
  readonly height: number;
  readonly id: string;
}

export interface Texture2DOptions {
  readonly nearest?: boolean;
  readonly repeat?: boolean;
}

export type TextureSource2D = TexImageSource | HTMLCanvasElement | OffscreenCanvas | ImageBitmap;

export interface SpriteDrawOpts2D {
  readonly u0?: number;
  readonly v0?: number;
  readonly u1?: number;
  readonly v1?: number;
  readonly rotation?: number;
  readonly flipX?: boolean;
  readonly flipY?: boolean;
  readonly anchor?: 'center' | 'topLeft';
  readonly tint?: number;
  readonly alpha?: number;
  readonly glow?: number;
  readonly lit?: number;
  readonly entityId?: string;
}

export const SPRITE_VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_quad;
layout(location = 1) in vec4 a_posSize;
layout(location = 2) in vec4 a_uvRect;
layout(location = 3) in vec4 a_tint;
layout(location = 4) in vec4 a_params;
uniform vec2 u_camPos, u_screen;
uniform float u_scale, u_camAngle;
out vec2 v_uv;
out vec2 v_normQuad;
flat out vec4 v_tint;
flat out vec4 v_params;
void main() {
  vec2 uv01 = a_quad + 0.5;
  v_uv = mix(a_uvRect.xy, a_uvRect.zw, uv01);
  float rot = a_params.x;
  float c = cos(rot), s = sin(rot);
  vec2 local = a_quad * a_posSize.zw;
  vec2 worldOff = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  v_normQuad = vec2(a_quad.x * c - a_quad.y * s, a_quad.x * s + a_quad.y * c) * 2.0;
  vec2 cr = (a_posSize.xy + worldOff - u_camPos) * u_scale;
  float cc = cos(u_camAngle), cs = sin(u_camAngle);
  vec2 rr = vec2(cr.x * cc - cr.y * cs, cr.x * cs + cr.y * cc);
  gl_Position = vec4(rr.x / (u_screen.x * 0.5), -rr.y / (u_screen.y * 0.5), 0.0, 1.0);
  v_tint = a_tint;
  v_params = a_params;
}`;

export const SPRITE_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
in vec2 v_normQuad;
flat in vec4 v_tint;
flat in vec4 v_params;
uniform sampler2D u_tex;
uniform float u_hdrBoost;
out vec4 fragColor;
void main() {
  vec4 texel = texture(u_tex, v_uv);
  if (texel.a < 0.002 || v_tint.a < 0.002) discard;
  vec3 rgb = texel.rgb * v_tint.rgb;
  float litAmt = v_params.y;
  if (litAmt > 0.001) {
    vec2 n2 = clamp(v_normQuad, -1.0, 1.0);
    float r2 = clamp(dot(n2, n2), 0.0, 1.0);
    vec3 N = normalize(vec3(n2 * 0.76, sqrt(max(0.16, 1.0 - r2 * 0.76))));
    vec3 L = normalize(vec3(-0.5, -0.7, 0.55));
    float ndl = dot(N, L);
    vec3 ramp = mix(vec3(0.76, 0.81, 0.94), vec3(1.18, 1.14, 1.06), smoothstep(-0.55, 0.75, ndl));
    vec2 aGrad = vec2(dFdx(texel.a), -dFdy(texel.a));
    float silRim = clamp(dot(-aGrad, vec2(-0.58, -0.81)) * 1.55, 0.0, 0.30) * texel.a;
    float domeRim = pow(r2, 1.5) * smoothstep(0.12, 0.82, ndl) * 0.12 * texel.a;
    vec3 litRgb = rgb * ramp + vec3(1.0, 0.97, 0.90) * (silRim + domeRim);
    rgb = mix(rgb, litRgb, clamp(litAmt, 0.0, 1.0));
  }
  float gain = 1.0 + max(0.0, v_params.z) * u_hdrBoost;
  float outA = texel.a * v_tint.a;
  fragColor = vec4(rgb * (gain * v_tint.a), outA);
}`;

function readSourceDims(source: TextureSource2D): { readonly width: number; readonly height: number } {
  if ('naturalWidth' in source && source.naturalWidth > 0) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  if ('videoWidth' in source && source.videoWidth > 0) {
    return { width: source.videoWidth, height: source.videoHeight };
  }
  if ('displayWidth' in source && source.displayWidth > 0) {
    return { width: source.displayWidth, height: source.displayHeight };
  }
  if ('width' in source) {
    return {
      width: Math.max(1, Number(source.width) || 1),
      height: Math.max(1, Number(source.height) || 1),
    };
  }
  return { width: 1, height: 1 };
}

/**
 * Uploads an ImageBitmap, HTMLImageElement, HTMLCanvasElement, OffscreenCanvas, or ImageData
 * into a premultiplied WebGL2 texture with optional mipmapping and wrap repeat.
 */
export function createTextureFromSource2D(
  gl: WebGL2RenderingContext,
  id: string,
  source: TextureSource2D,
  opts?: Texture2DOptions,
): Texture2DHandle {
  const tex = gl.createTexture();
  if (!tex) throw new Error(`[Stage2D] Failed to allocate texture "${id}"`);
  const dims = readSourceDims(source);
  const nearest = Boolean(opts?.nearest);
  const wrap = opts?.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);

  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  if (nearest) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  } else {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  gl.bindTexture(gl.TEXTURE_2D, null);

  return { tex, width: dims.width, height: dims.height, id };
}

/**
 * Bakes a high-DPI procedural sprite sheet, tileset, or painterly prop atlas on an offscreen
 * 2D canvas and uploads it into a WebGL2 Texture2DHandle.
 */
export function bakeProceduralAtlas2D(
  gl: WebGL2RenderingContext,
  id: string,
  width: number,
  height: number,
  painter: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: Texture2DOptions,
): Texture2DHandle {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (typeof document === 'undefined') {
    throw new Error(`[Stage2D] bakeProceduralAtlas2D("${id}") requires a browser DOM canvas`);
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error(`[Stage2D] Failed to acquire 2D context for atlas "${id}"`);
  ctx.clearRect(0, 0, w, h);
  painter(ctx, w, h);
  return createTextureFromSource2D(gl, id, canvas, opts);
}

const SPRITE_STRIDE = 16;

interface QueuedSpriteRun {
  tex: Texture2DHandle;
  start: number;
  count: number;
}

/**
 * Instanced WebGL2 textured quad batcher supporting sprite-sheet UV sub-rectangles,
 * rotation, horizontal/vertical flipping, tint, HDR emissive boost, and directional 2D lighting.
 */
export class SpriteBatch2D {
  readonly gl: WebGL2RenderingContext;
  private readonly prog: Prog2D;
  private readonly vao: WebGLVertexArrayObject;
  private readonly quadBuf: WebGLBuffer;
  private readonly instBuf: WebGLBuffer;
  private cap = 1024;
  private data = new Float32Array(1024 * SPRITE_STRIDE);
  private instCount = 0;
  private uploaded = false;
  private readonly runs: QueuedSpriteRun[] = [];

  constructor(gl: WebGL2RenderingContext, initialCapacity = 1024) {
    this.gl = gl;
    this.cap = Math.max(64, initialCapacity | 0);
    this.data = new Float32Array(this.cap * SPRITE_STRIDE);
    this.prog = createProg2D(gl, SPRITE_VERT_SRC, SPRITE_FRAG_SRC, 'sprite2d', [
      'u_camPos',
      'u_screen',
      'u_scale',
      'u_camAngle',
      'u_tex',
      'u_hdrBoost',
    ]);
    const vao = gl.createVertexArray();
    const quadBuf = gl.createBuffer();
    const instBuf = gl.createBuffer();
    if (!vao || !quadBuf || !instBuf) {
      throw new Error('[SpriteBatch2D] Failed to allocate WebGL2 buffers');
    }
    this.vao = vao;
    this.quadBuf = quadBuf;
    this.instBuf = instBuf;

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let loc = 1; loc <= 4; loc += 1) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, SPRITE_STRIDE * 4, (loc - 1) * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindVertexArray(null);
  }

  get count(): number {
    return this.instCount;
  }

  begin(): void {
    this.instCount = 0;
    this.uploaded = false;
    this.runs.length = 0;
  }

  pushInstance(
    tex: Texture2DHandle,
    x: number,
    y: number,
    w: number,
    h: number,
    opts?: SpriteDrawOpts2D,
  ): number {
    if (this.instCount >= this.cap) {
      this.cap *= 2;
      const grown = new Float32Array(this.cap * SPRITE_STRIDE);
      grown.set(this.data);
      this.data = grown;
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.instBuf);
      this.gl.bufferData(this.gl.ARRAY_BUFFER, this.data.byteLength, this.gl.DYNAMIC_DRAW);
    }
    const idx = this.instCount;
    const o = idx * SPRITE_STRIDE;
    const d = this.data;
    const cx = opts?.anchor === 'topLeft' ? x + w * 0.5 : x;
    const cy = opts?.anchor === 'topLeft' ? y + h * 0.5 : y;
    const rawU0 = opts?.u0 ?? 0;
    const rawV0 = opts?.v0 ?? 0;
    const rawU1 = opts?.u1 ?? 1;
    const rawV1 = opts?.v1 ?? 1;

    d[o] = cx;
    d[o + 1] = cy;
    d[o + 2] = w;
    d[o + 3] = h;
    d[o + 4] = opts?.flipX ? rawU1 : rawU0;
    d[o + 5] = opts?.flipY ? rawV1 : rawV0;
    d[o + 6] = opts?.flipX ? rawU0 : rawU1;
    d[o + 7] = opts?.flipY ? rawV0 : rawV1;
    writeHexRgba(d, o + 8, opts?.tint ?? 0xffffff, Math.max(0, Math.min(1, opts?.alpha ?? 1)), 1);
    d[o + 12] = opts?.rotation ?? 0;
    d[o + 13] = opts?.lit ?? 0.35;
    d[o + 14] = Math.max(0, opts?.glow ?? 0);
    d[o + 15] = 0;

    const tail = this.runs[this.runs.length - 1];
    if (tail && tail.tex.tex === tex.tex && tail.start + tail.count === idx) {
      tail.count += 1;
    } else {
      this.runs.push({ tex, start: idx, count: 1 });
    }
    this.instCount += 1;
    this.uploaded = false;
    return idx;
  }

  upload(): void {
    if (this.uploaded || this.instCount === 0) return;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.instBuf);
    this.gl.bufferSubData(this.gl.ARRAY_BUFFER, 0, this.data, 0, this.instCount * SPRITE_STRIDE);
    this.uploaded = true;
  }

  drawRange(
    tex: Texture2DHandle,
    start: number,
    count: number,
    camX: number,
    camY: number,
    cssW: number,
    cssH: number,
    scale: number,
    camAngle: number,
    isHdr: boolean,
  ): void {
    if (count <= 0) return;
    this.upload();
    const gl = this.gl;
    const u = this.prog.u;
    const strideBytes = SPRITE_STRIDE * 4;
    const byteOffset = start * strideBytes;

    gl.useProgram(this.prog.program);
    gl.uniform2f(u['u_camPos'] ?? null, camX, camY);
    gl.uniform2f(u['u_screen'] ?? null, cssW, cssH);
    gl.uniform1f(u['u_scale'] ?? null, scale);
    gl.uniform1f(u['u_camAngle'] ?? null, camAngle);
    gl.uniform1i(u['u_tex'] ?? null, 0);
    gl.uniform1f(u['u_hdrBoost'] ?? null, isHdr ? 0.45 : 0.12);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex.tex);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    for (let loc = 1; loc <= 4; loc += 1) {
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, strideBytes, byteOffset + (loc - 1) * 16);
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.bindVertexArray(null);
  }

  flush(
    camX: number,
    camY: number,
    cssW: number,
    cssH: number,
    scale: number,
    camAngle: number,
    isHdr: boolean,
  ): void {
    if (this.instCount === 0) return;
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const run of this.runs) {
      this.drawRange(run.tex, run.start, run.count, camX, camY, cssW, cssH, scale, camAngle, isHdr);
    }
    gl.disable(gl.BLEND);
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteBuffer(this.quadBuf);
    gl.deleteBuffer(this.instBuf);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.prog.program);
  }
}
