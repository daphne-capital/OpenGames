export const FULLSCREEN_VERT_SRC = `#version 300 es
precision highp float;
out vec2 v_uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const BACKDROP_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform vec3 u_bgTop, u_bgBottom, u_accent;
uniform vec4 u_gridColor;
uniform vec2 u_camPos, u_screen;
uniform float u_scale, u_camAngle;
out vec4 fragColor;
void main() {
  vec3 col = mix(u_bgBottom, u_bgTop, clamp(v_uv.y, 0.0, 1.0));
  vec2 centered = v_uv - 0.5;
  col += u_accent * (0.04 * max(0.0, 1.0 - dot(centered, centered) * 2.4));
  if (u_gridColor.a > 0.001) {
    vec2 sr = vec2((v_uv.x - 0.5) * u_screen.x, (0.5 - v_uv.y) * u_screen.y);
    float c = cos(u_camAngle), s = sin(u_camAngle), inv = 1.0 / max(u_scale, 1e-4);
    vec2 cr = vec2(sr.x * c + sr.y * s, -sr.x * s + sr.y * c), wp = u_camPos + cr * inv;
    vec2 g1 = abs(fract(wp / 48.0 - 0.5) - 0.5) * 48.0, g2 = abs(fract(wp / 240.0 - 0.5) - 0.5) * 240.0;
    float l1 = (1.0 - smoothstep(0.0, inv * 1.35, min(g1.x, g1.y))) * 0.36 * clamp(u_scale * 1.4, 0.08, 1.0);
    float l2 = (1.0 - smoothstep(0.0, inv * 1.75, min(g2.x, g2.y))) * 0.85;
    col = mix(col, u_gridColor.rgb, clamp((l1 + l2) * u_gridColor.a, 0.0, 0.85));
  }
  fragColor = vec4(col, 1.0);
}`;

export const SDF_VERT_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_quad;
layout(location = 1) in vec4 a_posRot;
layout(location = 2) in vec4 a_sizeParam;
layout(location = 3) in vec4 a_fillColor;
layout(location = 4) in vec4 a_outline;
uniform vec2 u_camPos, u_screen;
uniform float u_scale, u_camAngle;
out vec2 v_local;
flat out vec4 v_sizeParam;
flat out vec4 v_fillColor;
flat out vec4 v_outline;
flat out vec2 v_rotCS;
flat out int v_shape;
flat out int v_mat;
void main() {
  int packed = int(a_posRot.w + 0.5);
  int shape = packed & 15;
  int mat = packed >> 4;
  vec2 bh = a_sizeParam.xy;
  if (shape == 0 || shape == 4 || shape == 5) bh = vec2(a_sizeParam.x);
  else if (shape == 1) bh = vec2(a_sizeParam.x + a_sizeParam.z);
  else if (shape == 3) bh = vec2(a_sizeParam.x + a_sizeParam.y, a_sizeParam.y);
  float inv = 1.0 / max(u_scale, 1e-4);
  float effOut = a_outline.w > 0.0 ? a_outline.w : (mat == 1 ? 1.85 * inv : 0.0);
  float falloff = max(min(bh.x, bh.y) * 0.24 + 2.2 * inv, 2.2 * inv);
  float haloPad = (a_sizeParam.w > 0.001 && mat != 3) ? falloff * 2.5 : 0.0;
  vec2 local = a_quad * (bh + vec2(1.8 * inv + effOut + haloPad));
  float c = cos(a_posRot.z), s = sin(a_posRot.z);
  vec2 cr = (a_posRot.xy + vec2(local.x * c - local.y * s, local.x * s + local.y * c) - u_camPos) * u_scale;
  float cc = cos(u_camAngle), cs = sin(u_camAngle);
  vec2 rr = vec2(cr.x * cc - cr.y * cs, cr.x * cs + cr.y * cc);
  gl_Position = vec4(rr.x / (u_screen.x * 0.5), -rr.y / (u_screen.y * 0.5), 0.0, 1.0);
  v_local = local;
  v_sizeParam = a_sizeParam;
  v_fillColor = a_fillColor;
  v_outline = a_outline;
  v_rotCS = vec2(c, s);
  v_shape = shape;
  v_mat = mat;
}`;

export const SDF_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_local;
flat in vec4 v_sizeParam;
flat in vec4 v_fillColor;
flat in vec4 v_outline;
flat in vec2 v_rotCS;
flat in int v_shape;
flat in int v_mat;
uniform float u_scale;
out vec4 fragColor;
float distSqSeg(vec2 p, vec2 a, vec2 b) {
  vec2 e = b - a, w = p - a, d = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-6), 0.0, 1.0);
  return dot(d, d);
}
float sdChevron(vec2 p, float r) {
  vec2 q = vec2(p.x, abs(p.y)), a = vec2(r, 0.0), b = vec2(-0.78 * r, 0.72 * r), c = vec2(-0.36 * r, 0.0);
  vec2 ba = b - a, pa = q - a, bc = b - c, pc = q - c;
  bool inside = (ba.x * pa.y - ba.y * pa.x > 0.0) && (bc.x * pc.y - bc.y * pc.x < 0.0);
  float d = sqrt(min(distSqSeg(q, a, b), distSqSeg(q, b, c)));
  return (inside ? -d : d) - 0.03 * r;
}
float sdRegularPoly(vec2 p, float r, float sides) {
  float an = 3.14159265 / max(sides, 3.0), len = length(p);
  float bn = mod(len > 1e-6 ? atan(p.y, p.x) : 0.0, 2.0 * an) - an;
  vec2 q = len * vec2(cos(bn), abs(sin(bn)));
  float dx = q.x - r * cos(an), dy = max(q.y - r * sin(an), 0.0);
  return length(vec2(max(dx, 0.0), dy)) + min(dx, 0.0);
}
void main() {
  vec2 b = v_sizeParam.xy;
  float p1 = v_sizeParam.z, d = 0.0, minDim = b.x;
  if (v_shape == 0) d = length(v_local) - b.x;
  else if (v_shape == 1) { d = abs(length(v_local) - b.x) - p1; minDim = max(p1, 1e-3); }
  else if (v_shape == 2) {
    float cr = min(p1, min(b.x, b.y));
    vec2 q = abs(v_local) - b + cr;
    d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - cr;
    minDim = min(b.x, b.y);
  } else if (v_shape == 3) {
    d = length(vec2(v_local.x - clamp(v_local.x, -b.x, b.x), v_local.y)) - b.y;
    minDim = b.y;
  } else if (v_shape == 4) { d = sdChevron(v_local, b.x); minDim = b.x * 0.65; }
  else { d = sdRegularPoly(v_local, b.x, p1); minDim = b.x * 0.85; }

  float inv = 1.0 / max(u_scale, 1e-4), px = 1.1 * inv;

  if (v_mat == 3) {
    float pen = smoothstep(px * 1.5, -max(minDim * 0.92, 2.2 * inv), d);
    float shA = pen * pen * (3.0 - 2.0 * pen) * v_fillColor.a;
    if (shA < 0.002) discard;
    fragColor = vec4(v_fillColor.rgb * shA, shA);
    return;
  }

  vec3 baseRgb = v_fillColor.rgb;
  vec3 shaded = baseRgb;
  float bevel = clamp(-d / max(minDim * 0.72, 2.4 * inv), 0.0, 1.0);

  if (v_mat <= 2) {
    vec2 worldOff = vec2(
      v_local.x * v_rotCS.x - v_local.y * v_rotCS.y,
      v_local.x * v_rotCS.y + v_local.y * v_rotCS.x
    );
    float span = max(max(b.x, b.y), 1e-3);
    vec2 wn = clamp(worldOff / span, -1.0, 1.0);
    vec2 gRaw = vec2(dFdx(d), -dFdy(d));
    float gLen = length(gRaw);
    vec2 outDir = gLen > 1e-6 ? (gRaw / gLen) : wn;
    vec2 nXY = mix(outDir * (1.0 - bevel * 0.62), wn * 0.75, 0.36);
    float nZ = sqrt(max(0.10, 1.0 - min(dot(nXY, nXY), 0.90)));
    vec3 N = normalize(vec3(nXY, nZ));
    vec3 L = normalize(vec3(-0.5, -0.7, 0.5));
    float ndl = dot(N, L);

    if (v_mat == 0) {
      vec3 coolSh = baseRgb * vec3(0.60, 0.67, 0.82);
      vec3 warmLit = baseRgb * vec3(1.18, 1.14, 1.06);
      shaded = mix(coolSh, warmLit, smoothstep(-0.55, 0.72, ndl));
      float edgeBand = pow(1.0 - bevel, 2.2);
      shaded += vec3(1.0, 0.97, 0.90) * (edgeBand * smoothstep(0.08, 0.78, ndl) * 0.24);
      shaded += vec3(0.45, 0.62, 0.95) * (edgeBand * smoothstep(-0.1, -0.75, ndl) * 0.07);
    } else if (v_mat == 1) {
      vec3 gShadow = baseRgb * vec3(0.62, 0.68, 0.84);
      vec3 gMid = baseRgb * vec3(1.04, 1.02, 1.00);
      vec3 gLight = baseRgb * vec3(1.18, 1.15, 1.06) + vec3(0.045, 0.04, 0.025);
      float cel1 = smoothstep(-0.12, 0.14, ndl);
      float cel2 = smoothstep(0.48, 0.70, ndl);
      shaded = mix(mix(gShadow, gMid, cel1), gLight, cel2 * 0.75);
    } else {
      vec3 coolSh = baseRgb * vec3(0.56, 0.63, 0.80);
      vec3 warmLit = baseRgb * vec3(1.16, 1.13, 1.08);
      shaded = mix(coolSh, warmLit, smoothstep(-0.5, 0.7, ndl));
      float diag = wn.x * 0.72 + wn.y * 0.69;
      float sheenA = (1.0 - smoothstep(0.04, 0.20, abs(diag + 0.22))) * 0.42;
      float sheenB = (1.0 - smoothstep(0.015, 0.075, abs(diag - 0.14))) * 0.24;
      vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
      float spec = pow(max(dot(N, H), 0.0), 22.0) * 0.36;
      shaded += vec3(1.0, 0.99, 0.96) * (sheenA + sheenB + spec);
    }
  } else if (v_mat == 4) {
    float hotCore = pow(bevel, 1.3);
    shaded = mix(baseRgb * 1.06, mix(baseRgb, vec3(1.0), 0.56) * 1.24, hotCore);
  }

  float autoInk = (v_mat == 1 && v_outline.w <= 0.0) ? 1.75 * inv : 0.0;
  float outW = v_outline.w > 0.0 ? v_outline.w : autoInk;
  vec3 outCol = v_outline.w > 0.0 ? v_outline.rgb : mix(vec3(0.04, 0.05, 0.09), baseRgb * 0.24, 0.35);

  float bodyMask = 1.0 - smoothstep(-px, px, d);
  float rimMask = outW > 0.0 ? (1.0 - smoothstep(-px, px, abs(d) - outW * 0.5)) : 0.0;
  float solidAlpha = max(bodyMask, rimMask) * v_fillColor.a;
  vec3 solidRgb = mix(shaded, outCol, rimMask);
  if (v_shape == 3 && p1 > 0.0) solidRgb += vec3((1.0 - smoothstep(-b.y * 0.9, 0.0, d)) * p1);

  float halo = 0.0;
  if (v_sizeParam.w > 0.001) {
    float falloff = max(minDim * 0.24 + 2.2 * inv, 2.2 * inv), dPos = max(d, 0.0);
    float win = 1.0 - clamp(dPos / (falloff * 2.5), 0.0, 1.0);
    halo = exp(-dPos / falloff) * (win * win) * v_sizeParam.w * 0.24 * v_fillColor.a;
  }
  if (solidAlpha + halo < 0.001) discard;
  fragColor = vec4(solidRgb * solidAlpha + baseRgb * (halo * (1.0 - solidAlpha * 0.72)), solidAlpha);
}`;

export const BLOOM_EXTRACT_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform float u_threshold;
out vec4 fragColor;
void main() {
  vec3 c = texture(u_tex, v_uv).rgb;
  float br = max(c.r, max(c.g, c.b)), knee = u_threshold * 0.22 + 1e-4;
  float soft = clamp(br - u_threshold + knee, 0.0, 2.0 * knee);
  vec3 bright = c * max(max((soft * soft) / (4.0 * knee), br - u_threshold) / max(br, 1e-4), 0.0);
  fragColor = vec4(bright / (1.0 + dot(bright, vec3(0.2126, 0.7152, 0.0722)) * 0.16), 1.0);
}`;

export const BLOOM_BLUR_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_dir;
out vec4 fragColor;
void main() {
  vec3 sum = texture(u_tex, v_uv).rgb * 0.22702703;
  vec2 o1 = u_dir * 1.38461538, o2 = u_dir * 3.23076923;
  sum += (texture(u_tex, v_uv + o1).rgb + texture(u_tex, v_uv - o1).rgb) * 0.31621622;
  sum += (texture(u_tex, v_uv + o2).rgb + texture(u_tex, v_uv - o2).rgb) * 0.07027027;
  fragColor = vec4(sum, 1.0);
}`;

export const COMPOSITE_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_scene, u_bloom;
uniform float u_bloomIntensity, u_vignette, u_scanlines, u_grain, u_ditherSteps;
uniform vec4 u_flash;
out vec4 fragColor;
vec3 acesFilmic(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float bayer4x4(ivec2 p) {
  int x = p.x & 3, y = p.y & 3;
  int v = (((x ^ y) & 1) << 3) | ((y & 1) << 2) | ((((x >> 1) ^ (y >> 1)) & 1) << 1) | ((y >> 1) & 1);
  return (float(v) + 0.5) / 16.0;
}
void main() {
  vec3 hdr = texture(u_scene, v_uv).rgb + texture(u_bloom, v_uv).rgb * u_bloomIntensity;
  float peak = max(hdr.r, max(hdr.g, hdr.b));
  vec3 col = acesFilmic(hdr * 1.12);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), clamp((peak - 1.35) * 0.18, 0.0, 0.36));
  vec2 vc = v_uv - 0.5;
  col *= clamp(1.0 - dot(vc, vc) * u_vignette * 1.35, 0.15, 1.0);
  if (u_scanlines > 0.001) col *= 1.0 - u_scanlines * (0.35 + 0.65 * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.14159265))) * 0.45;
  if (u_grain > 0.001) {
    float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    col = clamp(col + g * u_grain, 0.0, 1.0);
  }
  if (u_ditherSteps > 1.5) {
    float steps = max(1.0, u_ditherSteps - 1.0);
    float thresh = bayer4x4(ivec2(gl_FragCoord.xy)) - 0.5;
    col = clamp(floor(col * steps + 0.5 + thresh) / steps, 0.0, 1.0);
  }
  fragColor = vec4(mix(col, u_flash.rgb, clamp(u_flash.a, 0.0, 1.0)), 1.0);
}`;

export interface Prog2D { readonly program: WebGLProgram; readonly u: Readonly<Record<string, WebGLUniformLocation | null>>; }
export interface FboTarget2D { readonly fbo: WebGLFramebuffer; readonly tex: WebGLTexture; readonly w: number; readonly h: number; }
export interface GpuState2D {
  isHdr: boolean; sceneRt: FboTarget2D; bloomARt: FboTarget2D; bloomBRt: FboTarget2D;
  readonly quadVao: WebGLVertexArrayObject; readonly sdfVao: WebGLVertexArrayObject;
  readonly quadBuf: WebGLBuffer; readonly instBuf: WebGLBuffer;
  readonly pBack: Prog2D; readonly pSdf: Prog2D; readonly pExt: Prog2D; readonly pBlur: Prog2D; readonly pComp: Prog2D;
}

export function compileShader2D(gl: WebGL2RenderingContext, type: number, source: string, label: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error(`[Stage2D] Failed to allocate shader (${label})`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'Unknown GLSL compile error';
    gl.deleteShader(shader);
    throw new Error(`[Stage2D] GLSL compile error in ${label}:\n${log}`);
  }
  return shader;
}

export function createProgram2D(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string, label: string): WebGLProgram {
  const vs = compileShader2D(gl, gl.VERTEX_SHADER, vertSrc, `${label}:vert`);
  const fs = compileShader2D(gl, gl.FRAGMENT_SHADER, fragSrc, `${label}:frag`);
  const prog = gl.createProgram();
  if (!prog) { gl.deleteShader(vs); gl.deleteShader(fs); throw new Error(`[Stage2D] Failed to allocate program (${label})`); }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.detachShader(prog, vs); gl.detachShader(prog, fs);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) ?? 'Unknown GLSL link error';
    gl.deleteProgram(prog);
    throw new Error(`[Stage2D] GLSL link error in ${label}:\n${log}`);
  }
  return prog;
}

export function createProg2D(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string, label: string, uniforms: readonly string[]): Prog2D {
  const program = createProgram2D(gl, vertSrc, fragSrc, label);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniforms) u[name] = gl.getUniformLocation(program, name);
  return { program, u };
}

export function allocFbo2D(gl: WebGL2RenderingContext, w: number, h: number, hdr: boolean): FboTarget2D | null {
  const tex = gl.createTexture(), fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
  if (!ok) { gl.deleteFramebuffer(fbo); gl.deleteTexture(tex); return null; }
  return { fbo, tex, w, h };
}

export function initGpu2D(gl: WebGL2RenderingContext, instByteLen: number, strideBytes: number): GpuState2D {
  let isHdr = Boolean(gl.getExtension('EXT_color_buffer_float'));
  let sceneRt = isHdr ? allocFbo2D(gl, 16, 16, true) : null;
  if (!sceneRt) { isHdr = false; sceneRt = allocFbo2D(gl, 16, 16, false); }
  const bloomARt = allocFbo2D(gl, 8, 8, isHdr), bloomBRt = allocFbo2D(gl, 8, 8, isHdr);
  if (!sceneRt || !bloomARt || !bloomBRt) throw new Error('[Stage2D] Framebuffer initialization failed');
  const pBack = createProg2D(gl, FULLSCREEN_VERT_SRC, BACKDROP_FRAG_SRC, 'backdrop2d', ['u_bgTop', 'u_bgBottom', 'u_gridColor', 'u_accent', 'u_camPos', 'u_screen', 'u_scale', 'u_camAngle']);
  const pSdf = createProg2D(gl, SDF_VERT_SRC, SDF_FRAG_SRC, 'sdf2d', ['u_camPos', 'u_screen', 'u_scale', 'u_camAngle']);
  const pExt = createProg2D(gl, FULLSCREEN_VERT_SRC, BLOOM_EXTRACT_FRAG_SRC, 'bloomExtract2d', ['u_tex', 'u_threshold']);
  const pBlur = createProg2D(gl, FULLSCREEN_VERT_SRC, BLOOM_BLUR_FRAG_SRC, 'bloomBlur2d', ['u_tex', 'u_dir']);
  const pComp = createProg2D(gl, FULLSCREEN_VERT_SRC, COMPOSITE_FRAG_SRC, 'composite2d', ['u_scene', 'u_bloom', 'u_bloomIntensity', 'u_vignette', 'u_scanlines', 'u_grain', 'u_ditherSteps', 'u_flash']);
  const quadVao = gl.createVertexArray(), sdfVao = gl.createVertexArray();
  const quadBuf = gl.createBuffer(), instBuf = gl.createBuffer();
  if (!quadVao || !sdfVao || !quadBuf || !instBuf) throw new Error('[Stage2D] Buffer/VAO allocation failed');
  gl.bindVertexArray(sdfVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  gl.bufferData(gl.ARRAY_BUFFER, instByteLen, gl.DYNAMIC_DRAW);
  for (let loc = 1; loc <= 4; loc += 1) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, strideBytes, (loc - 1) * 16);
    gl.vertexAttribDivisor(loc, 1);
  }
  gl.bindVertexArray(null);
  return { isHdr, sceneRt, bloomARt, bloomBRt, quadVao, sdfVao, quadBuf, instBuf, pBack, pSdf, pExt, pBlur, pComp };
}
