/**
 * Extended WebGL2 fragment shader presets (10-16) for `tools/lib/backdrop-shader.mjs`:
 *   10 = blueprint-grid, 11 = halftone-comic, 12 = chalkboard-slate, 13 = desert-mosaic,
 *   14 = vector-grid, 15 = aurora-glass, 16 = sunlit-ocean.
 */

export const BACKDROP_GLSL_EXT = `
vec3 renderBlueprintGrid(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  float wash = fbm(uv * 5.0 + uSeed) * 0.6 + fbm(uv * 22.0) * 0.4;
  vec3 col = mix(vec3(0.04, 0.16, 0.34), vec3(0.08, 0.27, 0.52), wash);
  vec2 gMin = abs(fract(uv * vec2(32.0, 18.0)) - 0.5);
  vec2 gMaj = abs(fract(uv * vec2(8.0, 4.5)) - 0.5);
  float minor = 1.0 - smoothstep(0.0, 0.035, min(gMin.x, gMin.y));
  float major = 1.0 - smoothstep(0.0, 0.022, min(gMaj.x, gMaj.y));
  float circ = abs(length((uv - vec2(0.5, 0.5)) * aspect) - 0.32);
  float arc = 1.0 - smoothstep(0.0, 0.004, circ);
  col = mix(col, vec3(0.86, 0.94, 1.0), clamp(minor * 0.18 + major * 0.45 + arc * 0.42, 0.0, 0.78));
  return col;
}

vec3 renderHalftoneComic(vec2 uv) {
  vec2 p = (uv - vec2(0.5, 0.32)) * vec2(uRes.x / uRes.y, 1.0);
  float ang = atan(p.y, p.x);
  float ray = step(0.0, sin(ang * 16.0 + uSeed * 0.5));
  vec3 col = mix(vec3(0.98, 0.89, 0.58), vec3(0.92, 0.32, 0.28), ray * smoothstep(0.08, 0.72, length(p)) * 0.55);
  mat2 rot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
  vec2 cell = fract((rot * (uv * vec2(uRes.x / uRes.y, 1.0))) * 46.0) - 0.5;
  float dotR = mix(0.12, 0.36, clamp(length(p) * 0.85, 0.0, 1.0));
  float dotMask = 1.0 - smoothstep(dotR - 0.04, dotR + 0.04, length(cell));
  col = mix(col, vec3(0.16, 0.14, 0.18), dotMask * 0.22);
  return col * mix(0.95, 1.03, fbm(uv * 24.0 + uSeed));
}

vec3 renderChalkboardSlate(vec2 uv) {
  float tooth = fbm(uv * 24.0 + uSeed) * 0.5 + fbm(uv * 6.0) * 0.5;
  vec3 col = mix(vec3(0.095, 0.135, 0.125), vec3(0.165, 0.215, 0.195), tooth);
  float smudge = smoothstep(0.42, 0.82, fbm(vec2(uv.x * 3.8 + uSeed, uv.y * 5.6))) * 0.18;
  float streak = smoothstep(0.55, 0.90, fbm(vec2(uv.x * 26.0, uv.y * 3.5 + uSeed))) * 0.08;
  col += vec3(0.84, 0.85, 0.80) * (smudge + streak);
  float rule = 1.0 - smoothstep(0.0, 0.025, abs(fract(uv.y * 12.0) - 0.5));
  col = mix(col, vec3(0.86, 0.86, 0.80), rule * 0.07);
  vec2 v = uv * (1.0 - uv.yx);
  return col * mix(0.68, 1.0, clamp(pow(v.x * v.y * 16.0, 0.28), 0.3, 1.0));
}

vec3 renderDesertMosaic(vec2 uv) {
  vec3 col = mix(vec3(0.92, 0.67, 0.40), vec3(0.18, 0.34, 0.54), smoothstep(0.32, 0.98, uv.y));
  float sunD = length((uv - vec2(0.35, 0.68)) * vec2(uRes.x / uRes.y, 1.0));
  col += vec3(0.45, 0.30, 0.12) * exp(-sunD * 3.6);
  for (int d = 0; d < 3; d++) {
    float fd = float(d);
    float dune = 0.44 - fd * 0.11 + (fbm(vec2(uv.x * (2.0 + fd) + fd * 4.3 + uSeed, fd * 1.9)) - 0.5) * 0.12;
    if (uv.y < dune) col = mix(vec3(0.78, 0.50, 0.30), vec3(0.48, 0.28, 0.18), fd / 2.0);
  }
  if (uv.y < 0.22) {
    vec2 tUv = uv * vec2(36.0, 20.0);
    vec2 tileId = floor(tUv);
    vec2 f = fract(tUv);
    float grout = smoothstep(0.04, 0.11, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
    float h = hash21(tileId);
    vec3 glaze = h < 0.33 ? vec3(0.15, 0.42, 0.56) : (h < 0.66 ? vec3(0.82, 0.62, 0.24) : vec3(0.72, 0.36, 0.24));
    col = mix(col, mix(vec3(0.22, 0.18, 0.15), glaze, grout), smoothstep(0.22, 0.16, uv.y) * 0.85);
  }
  return col;
}

vec3 renderVectorGrid(vec2 uv) {
  float hor = 0.44;
  vec3 col = mix(vec3(0.012, 0.018, 0.04), vec3(0.005, 0.008, 0.02), smoothstep(hor, 1.0, uv.y));
  if (uv.y > hor) {
    float st = hash21(floor(uv * vec2(340.0, 190.0)));
    if (st > 0.9968) col += vec3(0.55, 0.92, 0.95) * (0.5 + 0.5 * fract(st * 417.3));
    for (int m = 0; m < 2; m++) {
      float fm = float(m);
      float freq = 6.0 + fm * 4.0;
      float seg = uv.x * freq + fm * 3.7 + uSeed * 1.3;
      float i0 = floor(seg);
      float f0 = fract(seg);
      float h0 = 0.05 + hash21(vec2(i0, fm + 2.0)) * (0.21 - fm * 0.06);
      float h1 = 0.05 + hash21(vec2(i0 + 1.0, fm + 2.0)) * (0.21 - fm * 0.06);
      float ridge = hor + mix(h0, h1, f0);
      if (uv.y < ridge) {
        col = vec3(0.012, 0.024, 0.036);
        float rib = 1.0 - smoothstep(0.0, 0.035, min(f0, 1.0 - f0));
        float hRib = 1.0 - smoothstep(0.0, 0.045, abs(fract((uv.y - hor) * 28.0) - 0.5));
        col += mix(vec3(0.06, 0.72, 0.82), vec3(0.42, 0.96, 0.46), fm) * max(rib * 0.42, hRib * 0.24);
      }
      float crest = 1.0 - smoothstep(0.0, 0.0045, abs(uv.y - ridge));
      col += mix(vec3(0.12, 0.96, 0.98), vec3(0.48, 0.98, 0.42), fm) * crest * 0.92;
    }
  } else {
    float depth = 0.18 / max(0.012, hor - uv.y);
    float gx = abs(fract((uv.x - 0.5) * depth * 1.9 + 0.5) - 0.5);
    float gz = abs(fract(depth * 0.65 + uSeed * 0.2) - 0.5);
    float lx = 1.0 - smoothstep(0.0, 0.022 + 0.006 * depth, gx);
    float lz = 1.0 - smoothstep(0.0, 0.038, gz);
    float fade = smoothstep(hor, hor - 0.09, uv.y);
    col = mix(vec3(0.01, 0.03, 0.06), vec3(0.04, 0.14, 0.20), smoothstep(0.0, hor, uv.y));
    col += vec3(0.08, 0.88, 0.95) * max(lx, lz) * fade * 0.78;
  }
  col += vec3(0.08, 0.78, 0.88) * exp(-abs(uv.y - hor) * 34.0) * 0.52;
  return col;
}

vec3 renderAuroraGlass(vec2 uv) {
  vec3 col = mix(vec3(0.11, 0.13, 0.28), vec3(0.21, 0.24, 0.46), smoothstep(0.0, 0.52, uv.y));
  col = mix(col, vec3(0.07, 0.09, 0.22), smoothstep(0.50, 1.0, uv.y));
  float w1 = sin(uv.x * 4.8 + uSeed + fbm(vec2(uv.x * 2.4, uv.y * 1.2)) * 2.3);
  float c1 = exp(-abs(uv.y - (0.58 + w1 * 0.14)) * 7.2) * smoothstep(0.24, 0.82, fbm(vec2(uv.x * 6.2 + uSeed, uv.y * 1.3)));
  float w2 = cos(uv.x * 3.9 - uSeed * 0.7 + fbm(vec2(uv.x * 3.1 + 4.1, uv.y * 1.5)) * 2.1);
  float c2 = exp(-abs(uv.y - (0.43 + w2 * 0.15)) * 6.5) * smoothstep(0.26, 0.84, fbm(vec2(uv.x * 5.0 + 7.3, uv.y * 1.2)));
  col += vec3(0.22, 0.88, 0.72) * c1 * 0.62 + vec3(0.66, 0.44, 0.94) * c2 * 0.58;
  float prism = exp(-pow(fract((uv.x * 0.72 + uv.y * 0.54) * 1.65 + uSeed * 0.1) - 0.5, 2.0) * 38.0);
  float sheen = exp(-pow((uv.x * 0.64 - uv.y * 0.56 + 0.12) * 4.4, 2.0));
  col = mix(col, vec3(0.84, 0.94, 1.0), clamp(prism * 0.16 + sheen * 0.22, 0.0, 0.34));
  return col * mix(0.94, 1.05, fbm(uv * 34.0 + uSeed));
}

vec3 renderSunlitOcean(vec2 uv) {
  float hor = 0.42;
  if (uv.y >= hor) {
    vec3 sky = mix(vec3(0.46, 0.82, 0.96), vec3(0.11, 0.46, 0.88), smoothstep(hor, 0.98, uv.y));
    float dSun = length((uv - vec2(0.68, 0.78)) * vec2(uRes.x / uRes.y, 1.0));
    sky += vec3(0.42, 0.36, 0.18) * exp(-dSun * 4.5);
    sky = mix(sky, vec3(0.98, 0.96, 0.84), smoothstep(0.068, 0.056, dSun));
    float cN = fbm(vec2(uv.x * 3.8 + uSeed, (uv.y - hor) * 5.4)) * smoothstep(hor, hor + 0.14, uv.y) * smoothstep(0.98, 0.72, uv.y);
    float cMask = smoothstep(0.42, 0.45, cN);
    vec3 cTone = mix(vec3(0.76, 0.88, 0.96), vec3(0.97, 0.97, 0.93), smoothstep(0.48, 0.52, cN + (uv.y - 0.56) * 0.22));
    return mix(sky, cTone, cMask * 0.92);
  }
  float wy = hor - uv.y;
  float row = pow(wy / hor, 0.65) * 14.0;
  vec3 sea = mix(vec3(0.04, 0.42, 0.68), vec3(0.14, 0.78, 0.86), smoothstep(0.0, hor, uv.y));
  float wave = sin(uv.x * 24.0 + floor(row) * 3.7 + uSeed * 2.0) * 0.5 + 0.5;
  float foam = step(0.82, fract(row + wave * 0.22)) * step(0.36, fbm(vec2(uv.x * 7.5 + uSeed, row * 0.85)));
  sea = mix(sea, vec3(0.88, 0.98, 1.0), foam * 0.78);
  float gw = mix(0.025, 0.15, 1.0 - uv.y / hor);
  float glint = exp(-pow((uv.x - 0.68) / gw, 2.0)) * step(0.48, fract(row * 1.8 + sin(uv.x * 38.0) * 0.18));
  return sea + vec3(0.98, 0.94, 0.74) * glint * 0.58;
}
`;
