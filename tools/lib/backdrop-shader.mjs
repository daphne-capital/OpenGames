/**
 * Deterministic multi-octave FBM WebGL2 fragment shader for `tools/art.mjs bake-backdrop`.
 * Presets: 0 = twilight-sky, 1 = deep-nebula, 2 = parchment-map, 3 = forest-canopy.
 */

export const BACKDROP_GLSL = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uSeed;
uniform int uPreset;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34 + uSeed * 0.17, 456.21 + uSeed * 0.31));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

vec3 renderTwilightSky(vec2 uv) {
  vec3 zenith = vec3(0.055, 0.075, 0.195);
  vec3 mid = vec3(0.215, 0.145, 0.345);
  vec3 horizon = vec3(0.845, 0.435, 0.255);
  vec3 col = mix(horizon, mid, smoothstep(0.08, 0.56, uv.y));
  col = mix(col, zenith, smoothstep(0.45, 0.98, uv.y));
  float sunGlow = exp(-length((uv - vec2(0.62, 0.26)) * vec2(1.6, 2.4)) * 3.4);
  col += vec3(0.48, 0.23, 0.11) * sunGlow;
  float clouds = fbm(vec2(uv.x * 4.5 + uSeed * 1.3, uv.y * 9.0));
  float cloudMask = smoothstep(0.46, 0.78, clouds) * smoothstep(0.18, 0.82, uv.y);
  col = mix(col, vec3(0.68, 0.36, 0.38), cloudMask * 0.52);
  float starCell = hash21(floor(uv * vec2(320.0, 180.0)));
  if (starCell > 0.9965 && uv.y > 0.45) {
    col += vec3(0.55, 0.62, 0.78) * smoothstep(0.45, 0.9, uv.y);
  }
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float freq = 2.6 + fl * 1.9;
    float baseH = 0.24 - fl * 0.065;
    float ridge = baseH + (fbm(vec2(uv.x * freq + fl * 11.3 + uSeed, fl * 4.1)) - 0.5) * (0.14 - fl * 0.025);
    if (uv.y < ridge) {
      vec3 mCol = mix(vec3(0.13, 0.10, 0.22), vec3(0.035, 0.04, 0.085), fl / 2.0);
      col = mix(col, mCol, 0.92);
    }
  }
  return col;
}

vec3 renderDeepNebula(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.6;
  vec2 q = vec2(fbm(p + uSeed * 0.7), fbm(p + vec2(5.2, 1.3)));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2)), fbm(p + 2.8 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 3.5 * r);
  vec3 col = mix(vec3(0.025, 0.035, 0.075), vec3(0.42, 0.14, 0.52), smoothstep(0.22, 0.68, f));
  col = mix(col, vec3(0.07, 0.44, 0.56), smoothstep(0.35, 0.85, q.x * f * 1.45));
  col += vec3(0.76, 0.38, 0.18) * pow(clamp(r.y * f, 0.0, 1.0), 2.4) * 0.85;
  float dust = smoothstep(0.54, 0.82, fbm(p * 2.4 - r * 1.8));
  col *= (1.0 - dust * 0.55);
  float st = hash21(floor(uv * vec2(420.0, 240.0)));
  if (st > 0.994) col += vec3(0.62, 0.72, 0.88) * fract(st * 913.7);
  return col;
}

vec3 renderParchmentMap(vec2 uv) {
  float fiber = fbm(uv * vec2(14.0, 10.0) + uSeed) * 0.5 + fbm(uv * 48.0) * 0.5;
  vec3 base = mix(vec3(0.68, 0.57, 0.41), vec3(0.84, 0.75, 0.58), fiber);
  float stain = fbm(uv * 4.2 + vec2(uSeed * 2.1, 3.7));
  base = mix(base, vec3(0.54, 0.42, 0.28), smoothstep(0.55, 0.88, stain) * 0.45);
  float topo = abs(fract(fbm(uv * 5.0 + uSeed * 0.5) * 9.0) - 0.5);
  base = mix(base, vec3(0.36, 0.27, 0.18), (1.0 - smoothstep(0.0, 0.045, topo)) * 0.26);
  vec2 vigUv = uv * (1.0 - uv.yx);
  float vig = clamp(pow(vigUv.x * vigUv.y * 16.0, 0.32), 0.25, 1.0);
  return base * mix(0.58, 1.0, vig);
}

vec3 renderForestCanopy(vec2 uv) {
  vec3 col = mix(vec3(0.06, 0.16, 0.14), vec3(0.14, 0.34, 0.32), smoothstep(0.0, 1.0, uv.y));
  float rayCoord = (uv.x - 0.35) * 2.2 + (1.0 - uv.y) * 0.9;
  float rays = pow(clamp(fbm(vec2(rayCoord * 4.5 + uSeed, uv.y * 1.4)), 0.0, 1.0), 2.3);
  col += vec3(0.34, 0.44, 0.24) * rays * smoothstep(0.1, 0.95, uv.y);
  for (int d = 0; d < 4; d++) {
    float fd = float(d);
    float scale = 3.5 + fd * 2.4;
    float canopy = fbm(vec2(uv.x * scale + fd * 7.7 + uSeed, uv.y * scale * 0.7));
    float sil = smoothstep(0.50 - fd * 0.03, 0.62 - fd * 0.03, canopy + (0.35 - uv.y) * 0.45);
    vec3 leafCol = mix(vec3(0.11, 0.27, 0.21), vec3(0.025, 0.075, 0.055), fd / 3.0);
    col = mix(col, leafCol, sil * (0.45 + fd * 0.15));
  }
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 col = uPreset == 0 ? renderTwilightSky(uv)
           : uPreset == 1 ? renderDeepNebula(uv)
           : uPreset == 2 ? renderParchmentMap(uv)
           : renderForestCanopy(uv);
  float grain = (hash21(gl_FragCoord.xy) - 0.5) * 0.018;
  col = clamp(col + grain, 0.02, 0.92);
  fragColor = vec4(col, 1.0);
}`;
