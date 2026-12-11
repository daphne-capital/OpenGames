/**
 * Extended WebGL2 fragment shader presets (10-22) for `tools/lib/backdrop-shader.mjs`:
 *   10 = blueprint-grid, 11 = halftone-comic, 12 = chalkboard-slate, 13 = desert-mosaic,
 *   14 = vector-grid, 15 = aurora-glass, 16 = sunlit-ocean,
 *   17 = neon-rain-alley, 18 = foggy-gaslamp, 19 = crystalline-cavern,
 *   20 = zen-garden-mist, 21 = neoclassical-sky, 22 = submerged-sonar.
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

vec3 renderNeonRainAlley(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.03, 0.04, 0.09), vec3(0.09, 0.06, 0.18), smoothstep(0.28, 0.96, uv.y));
  float mist = fbm(vec2(uv.x * 4.5 + uSeed, uv.y * 5.2));
  col += vec3(0.05, 0.14, 0.22) * mist * smoothstep(0.18, 0.85, uv.y) * 0.45;
  float wallH = 0.34 + abs(uv.x - 0.5) * 1.15 + floor(hash21(vec2(floor(uv.x * 14.0), 3.0)) * 4.0) * 0.06;
  if (uv.y < wallH && abs(uv.x - 0.5) > 0.16) {
    col = mix(vec3(0.035, 0.04, 0.075), vec3(0.08, 0.09, 0.15), hash21(floor(uv * vec2(14.0, 22.0))) * 0.35);
    vec2 win = fract(uv * vec2(28.0, 34.0));
    float lit = step(0.76, hash21(floor(uv * vec2(28.0, 34.0)))) * step(0.22, win.x) * step(win.x, 0.78) * step(0.26, win.y) * step(win.y, 0.74);
    col += mix(vec3(0.12, 0.78, 0.94), vec3(0.96, 0.28, 0.62), step(0.5, uv.x)) * lit * 0.42;
  }
  float dCyan = length((uv - vec2(0.26, 0.56)) * aspect);
  float dMag = length((uv - vec2(0.74, 0.52)) * aspect);
  col += vec3(0.08, 0.86, 0.96) * exp(-dCyan * 4.8) * 0.55 + vec3(0.96, 0.18, 0.58) * exp(-dMag * 4.6) * 0.58;
  if (uv.y < 0.32) {
    float ripple = fbm(vec2(uv.x * 16.0 + uSeed, uv.y * 52.0));
    float reflC = exp(-abs(uv.x - 0.26 + (ripple - 0.5) * 0.06) * 12.0);
    float reflM = exp(-abs(uv.x - 0.74 + (ripple - 0.5) * 0.06) * 12.0);
    col = mix(vec3(0.025, 0.035, 0.065), col, 0.28);
    col += (vec3(0.08, 0.82, 0.94) * reflC + vec3(0.94, 0.20, 0.56) * reflM) * (0.45 + 0.55 * ripple) * smoothstep(0.0, 0.32, uv.y) * 0.65;
  }
  float rain = smoothstep(0.72, 0.96, fbm(vec2((uv.x + uv.y * 0.18) * 68.0 + uSeed, uv.y * 9.0)));
  return col + vec3(0.45, 0.66, 0.86) * rain * 0.18;
}

vec3 renderFoggyGaslamp(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.11, 0.12, 0.13), vec3(0.04, 0.06, 0.09), smoothstep(0.18, 0.96, uv.y));
  float cloud = fbm(vec2(uv.x * 3.4 + uSeed, uv.y * 4.6));
  col = mix(col, vec3(0.19, 0.21, 0.20), smoothstep(0.36, 0.82, cloud) * 0.52);
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    float roof = 0.40 - fi * 0.07 + floor(hash21(vec2(floor(uv.x * (8.0 + fi * 5.0) + uSeed), fi + 1.0)) * 3.0) * 0.055;
    float chimney = step(0.84, fract(uv.x * (8.0 + fi * 5.0))) * 0.04;
    if (uv.y < roof + chimney) col = mix(col, mix(vec3(0.08, 0.09, 0.10), vec3(0.04, 0.045, 0.055), fi), 0.88);
  }
  float l1 = length((uv - vec2(0.28, 0.42)) * aspect);
  float l2 = length((uv - vec2(0.72, 0.38)) * aspect);
  col += vec3(0.96, 0.68, 0.28) * (exp(-l1 * 5.4) * 0.68 + exp(-l2 * 6.0) * 0.56);
  col += vec3(1.0, 0.88, 0.62) * (smoothstep(0.022, 0.008, l1) + smoothstep(0.019, 0.007, l2)) * 0.85;
  float fog = fbm(vec2(uv.x * 4.2 + uSeed * 1.4, uv.y * 6.5));
  col = mix(col, vec3(0.34, 0.33, 0.28), smoothstep(0.30, 0.84, fog) * smoothstep(0.62, 0.04, uv.y) * 0.58);
  if (uv.y < 0.20) {
    float cob = fbm(vec2(uv.x * 26.0, uv.y * 42.0 + uSeed));
    col = mix(col, vec3(0.09, 0.09, 0.10) + vec3(0.45, 0.30, 0.12) * exp(-abs(uv.x - 0.28) * 6.5) * cob, 0.62);
  }
  return col;
}

vec3 renderCrystallineCavern(vec2 uv) {
  vec3 col = mix(vec3(0.03, 0.04, 0.12), vec3(0.09, 0.12, 0.28), smoothstep(0.0, 0.58, uv.y));
  col = mix(col, vec3(0.02, 0.03, 0.09), smoothstep(0.55, 1.0, uv.y));
  float glow = fbm(vec2(uv.x * 4.2 + uSeed, uv.y * 3.8));
  col += vec3(0.14, 0.32, 0.56) * smoothstep(0.38, 0.84, glow) * 0.42;
  float ceilH = 0.82 - abs(sin(uv.x * 11.0 + uSeed)) * 0.14 - fbm(vec2(uv.x * 6.0, 2.3)) * 0.10;
  float floorH = 0.22 + abs(sin(uv.x * 9.0 + uSeed * 1.3)) * 0.11 + fbm(vec2(uv.x * 5.0 + 3.1, 1.7)) * 0.08;
  if (uv.y > ceilH || uv.y < floorH) col = mix(col, vec3(0.035, 0.04, 0.095), 0.88);
  for (int c = 0; c < 4; c++) {
    float fc = float(c);
    float cx = fract(0.16 + fc * 0.23 + hash21(vec2(fc, 7.1)) * 0.08);
    float h = 0.26 + hash21(vec2(fc, 2.9)) * 0.22;
    float w = 0.042 + hash21(vec2(fc, 5.3)) * 0.024;
    float dx = abs(uv.x - cx);
    float spire = h * max(0.0, 1.0 - dx / w);
    if (uv.y < spire + 0.12) {
      float facet = step(cx, uv.x) * 0.35 + smoothstep(0.0, spire, uv.y) * 0.65;
      vec3 crystal = mix(vec3(0.18, 0.78, 0.92), vec3(0.62, 0.34, 0.96), mod(fc, 2.0));
      col = mix(col, crystal * (0.45 + facet * 0.75), 0.90);
    }
    col += mix(vec3(0.14, 0.72, 0.90), vec3(0.56, 0.28, 0.88), mod(fc, 2.0)) * exp(-length(uv - vec2(cx, spire * 0.65)) * 7.5) * 0.34;
  }
  float mote = hash21(floor(uv * vec2(260.0, 150.0)));
  if (mote > 0.994) col += vec3(0.44, 0.90, 0.98) * fract(mote * 613.1) * 0.72;
  return col;
}

vec3 renderZenGardenMist(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.86, 0.87, 0.82), vec3(0.70, 0.77, 0.75), smoothstep(0.28, 0.98, uv.y));
  float sunD = length((uv - vec2(0.72, 0.74)) * aspect);
  col += vec3(0.18, 0.16, 0.11) * exp(-sunD * 4.2);
  col = mix(col, vec3(0.96, 0.94, 0.86), smoothstep(0.072, 0.058, sunD) * 0.72);
  for (int m = 0; m < 3; m++) {
    float fm = float(m);
    float ridge = 0.52 - fm * 0.095 + (fbm(vec2(uv.x * (2.6 + fm * 1.3) + fm * 6.4 + uSeed, fm * 2.7)) - 0.5) * 0.11;
    if (uv.y < ridge) {
      vec3 pine = mix(vec3(0.46, 0.54, 0.50), vec3(0.20, 0.28, 0.24), fm / 2.0);
      col = mix(col, pine, 0.65 + fm * 0.12);
    }
  }
  float mist = fbm(vec2(uv.x * 3.8 + uSeed, uv.y * 6.2));
  col = mix(col, vec3(0.90, 0.91, 0.88), smoothstep(0.36, 0.82, mist) * exp(-abs(uv.y - 0.36) * 6.5) * 0.72);
  if (uv.y < 0.28) {
    float sway = sin(uv.x * 12.566 + uSeed) * 0.28;
    float rake = 0.5 + 0.5 * sin((uv.y * 52.0 + sway) * 6.2831);
    float grit = fbm(uv * 38.0 + uSeed);
    vec3 sand = mix(vec3(0.75, 0.73, 0.68), vec3(0.90, 0.88, 0.83), rake * 0.72 + grit * 0.28);
    float rockD = length((uv - vec2(0.34, 0.14)) * aspect * vec2(0.85, 1.45));
    col = mix(col, sand, smoothstep(0.28, 0.24, uv.y));
    if (rockD < 0.085) col = mix(vec3(0.24, 0.26, 0.25), vec3(0.44, 0.48, 0.43), smoothstep(0.085, 0.02, rockD));
  }
  return col;
}

vec3 renderNeoclassicalSky(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.93, 0.87, 0.76), vec3(0.26, 0.52, 0.82), smoothstep(0.18, 0.96, uv.y));
  float sunD = length((uv - vec2(0.28, 0.76)) * aspect);
  col += vec3(0.34, 0.26, 0.14) * exp(-sunD * 3.8);
  float cloud = fbm(vec2(uv.x * 3.4 + uSeed, uv.y * 5.6));
  col = mix(col, vec3(0.97, 0.94, 0.88), smoothstep(0.46, 0.76, cloud) * smoothstep(0.32, 0.90, uv.y) * 0.65);
  float hill = 0.30 + (fbm(vec2(uv.x * 2.4 + uSeed, 1.9)) - 0.5) * 0.09;
  if (uv.y < hill) col = mix(col, vec3(0.56, 0.58, 0.52), 0.78);
  float inTemple = step(0.18, uv.x) * step(uv.x, 0.82);
  float pedH = 0.34 + max(0.0, 1.0 - abs(uv.x - 0.5) / 0.32) * 0.085;
  float colX = fract((uv.x - 0.18) * 15.625);
  float pillar = inTemple * step(0.16, uv.y) * step(uv.y, 0.32) * step(0.28, colX) * step(colX, 0.72);
  float cornice = inTemple * step(0.315, uv.y) * step(uv.y, pedH);
  float plinth = step(uv.y, 0.18);
  if (pillar > 0.5 || cornice > 0.5 || plinth > 0.5) {
    float vein = pow(1.0 - abs(sin((uv.x * 5.0 + uv.y * 7.0 + fbm(uv * 6.0 + uSeed) * 2.4) * 3.14159)), 5.0);
    vec3 marble = mix(vec3(0.91, 0.89, 0.85), vec3(0.54, 0.52, 0.50), vein * 0.45);
    float shade = pillar > 0.5 ? 0.84 + 0.18 * sin(colX * 3.14159) : (plinth > 0.5 ? 0.78 + uv.y * 0.7 : 0.92);
    col = mix(col, marble * shade, 0.92);
  }
  return col;
}

vec3 renderSubmergedSonar(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (uv - vec2(0.5, 0.48)) * aspect;
  float r = length(p);
  float ang = atan(p.y, p.x);
  vec3 col = mix(vec3(0.015, 0.055, 0.09), vec3(0.03, 0.16, 0.22), smoothstep(0.0, 0.95, uv.y));
  float bathy = fbm(vec2(uv.x * 5.2 + uSeed, uv.y * 4.4));
  float contour = 1.0 - smoothstep(0.0, 0.032, abs(fract(bathy * 7.0) - 0.5));
  col += vec3(0.04, 0.24, 0.30) * contour * 0.42;
  float rings = 1.0 - smoothstep(0.0, 0.018, abs(fract(r * 6.0) - 0.5));
  float spokes = (1.0 - smoothstep(0.0, 0.014, abs(fract((ang / 6.28318 + 0.5) * 12.0) - 0.5))) * smoothstep(0.04, 0.18, r);
  float sweepAng = fract(ang / 6.28318 + 0.22 + uSeed * 0.13);
  float beam = exp(-sweepAng * 5.8) * smoothstep(0.75, 0.06, r);
  col += vec3(0.08, 0.82, 0.74) * (rings * 0.34 + spokes * 0.18 + beam * 0.42);
  float reef = 0.18 + (fbm(vec2(uv.x * 4.0 + uSeed, 2.1)) - 0.5) * 0.12;
  if (uv.y < reef) col = mix(col, vec3(0.02, 0.07, 0.10), 0.78);
  float blip = hash21(floor(uv * vec2(180.0, 110.0)));
  if (blip > 0.9955 && r < 0.62) col += vec3(0.28, 0.96, 0.84) * (0.55 + 0.45 * fract(blip * 521.3));
  return col;
}
`;
