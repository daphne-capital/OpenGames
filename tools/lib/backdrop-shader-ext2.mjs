/**
 * Extended WebGL2 fragment shader presets (20-29) for `tools/lib/backdrop-shader.mjs`:
 *   20 = zen-garden-mist, 21 = neoclassical-sky, 22 = submerged-sonar,
 *   23 = jade-temple-mist, 24 = aegean-vase-sunset, 25 = nordic-fjord-runes,
 *   26 = volcanic-caldera, 27 = bamboo-mist-dojo, 28 = coral-reef-sunbeams,
 *   29 = retro-arcade-carpet.
 */

export const BACKDROP_GLSL_EXT2 = `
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

vec3 renderJadeTempleMist(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.05, 0.19, 0.16), vec3(0.24, 0.52, 0.42), smoothstep(0.14, 0.95, uv.y));
  float rays = pow(clamp(fbm(vec2(((uv.x - 0.32) * 2.4 + (1.0 - uv.y) * 0.85) * 4.2 + uSeed, uv.y * 1.2)), 0.0, 1.0), 2.1);
  col += vec3(0.42, 0.56, 0.30) * rays * smoothstep(0.18, 0.96, uv.y) * 0.68;
  for (int m = 0; m < 2; m++) {
    float fm = float(m);
    float ridge = 0.56 - fm * 0.14 + (fbm(vec2(uv.x * (2.6 + fm * 1.8) + fm * 6.3 + uSeed, fm * 2.1)) - 0.5) * 0.14;
    if (uv.y < ridge) col = mix(col, mix(vec3(0.08, 0.26, 0.21), vec3(0.03, 0.12, 0.10), fm), 0.78);
  }
  float dx = abs(uv.x - 0.52);
  float tier = floor((uv.y - 0.12) * 18.0);
  float pyrW = max(0.0, 0.28 - tier * 0.034);
  if (uv.y >= 0.12 && uv.y < 0.52 && dx < pyrW) {
    float stone = fbm(uv * 28.0 + uSeed);
    float stepLine = 1.0 - smoothstep(0.0, 0.12, fract((uv.y - 0.12) * 18.0));
    vec3 jadeStone = mix(vec3(0.09, 0.24, 0.19), vec3(0.24, 0.46, 0.36), stone * 0.75 + stepLine * 0.25);
    col = mix(col, jadeStone, 0.94);
    if (dx < 0.036) col = mix(col, vec3(0.14, 0.32, 0.24), 0.45);
  }
  float altarD = length((uv - vec2(0.52, 0.53)) * aspect);
  col += vec3(0.22, 0.88, 0.66) * exp(-altarD * 7.5) * 0.62;
  float mist = fbm(vec2(uv.x * 3.6 + uSeed, uv.y * 5.8));
  col = mix(col, vec3(0.62, 0.82, 0.72), smoothstep(0.38, 0.84, mist) * exp(-abs(uv.y - 0.26) * 6.0) * 0.48);
  float mote = hash21(floor(uv * vec2(240.0, 140.0)));
  if (mote > 0.995) col += vec3(0.86, 0.94, 0.48) * fract(mote * 431.7) * 0.7;
  return col;
}

vec3 renderAegeanVaseSunset(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  float hor = 0.38;
  vec3 col = mix(vec3(0.92, 0.48, 0.24), vec3(0.58, 0.24, 0.18), smoothstep(hor, 0.72, uv.y));
  col = mix(col, vec3(0.16, 0.22, 0.38), smoothstep(0.62, 1.0, uv.y));
  float sunD = length((uv - vec2(0.54, 0.56)) * aspect);
  col += vec3(0.46, 0.28, 0.10) * exp(-sunD * 4.0);
  col = mix(col, vec3(0.98, 0.86, 0.56), smoothstep(0.082, 0.068, sunD) * 0.92);
  if (uv.y < hor) {
    float wave = fbm(vec2(uv.x * 14.0 + uSeed, (hor - uv.y) * 34.0));
    col = mix(vec3(0.10, 0.16, 0.28), vec3(0.22, 0.36, 0.52), smoothstep(0.0, hor, uv.y) * 0.8 + wave * 0.2);
    float refl = exp(-abs(uv.x - 0.54) * (10.0 + (hor - uv.y) * 16.0)) * step(0.42, wave);
    col += vec3(0.94, 0.62, 0.28) * refl * 0.62;
  }
  float isle = hor - 0.02 + max(0.0, 0.13 - abs(uv.x - 0.26) * 0.48) + (fbm(vec2(uv.x * 6.0 + uSeed, 1.4)) - 0.5) * 0.04;
  if (uv.y < isle && uv.y > hor - 0.05) col = mix(col, vec3(0.14, 0.09, 0.08), 0.88);
  if (uv.y < 0.12) {
    vec2 cell = floor(vec2(fract(uv.x * 16.0) * 4.0, (uv.y / 0.12) * 4.0));
    float keyLine = step(0.5, mod(cell.x + cell.y, 2.0)) * step(0.5, cell.y) * step(cell.y, 2.5);
    float border = step(abs(uv.y - 0.112), 0.008) + step(abs(uv.y - 0.012), 0.008);
    vec3 clay = mix(vec3(0.74, 0.36, 0.20), vec3(0.10, 0.08, 0.09), clamp(keyLine + border, 0.0, 1.0));
    col = mix(col, clay, 0.94);
  }
  return col;
}

vec3 renderNordicFjordRunes(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.08, 0.14, 0.24), vec3(0.03, 0.05, 0.13), smoothstep(0.24, 0.98, uv.y));
  float aWave = sin(uv.x * 5.2 + uSeed + fbm(vec2(uv.x * 2.8, uv.y * 1.4)) * 2.2);
  float aurora = exp(-abs(uv.y - (0.68 + aWave * 0.12)) * 7.8) * smoothstep(0.24, 0.82, fbm(vec2(uv.x * 6.5 + uSeed, uv.y * 1.5)));
  col += mix(vec3(0.18, 0.84, 0.66), vec3(0.46, 0.42, 0.88), uv.x) * aurora * 0.62;
  float st = hash21(floor(uv * vec2(320.0, 180.0)));
  if (st > 0.996 && uv.y > 0.48) col += vec3(0.72, 0.84, 0.96);
  float leftCliff = 0.62 - uv.x * 0.95 + (fbm(vec2(uv.x * 5.0 + uSeed, 2.1)) - 0.5) * 0.14;
  float rightCliff = 0.58 - (1.0 - uv.x) * 0.92 + (fbm(vec2(uv.x * 5.5 + uSeed * 1.3, 4.7)) - 0.5) * 0.14;
  float cliff = max(leftCliff, rightCliff);
  if (uv.y < 0.26) {
    float rip = fbm(vec2(uv.x * 16.0 + uSeed, uv.y * 42.0));
    col = mix(vec3(0.04, 0.08, 0.14), vec3(0.12, 0.24, 0.34), rip * 0.55 + (uv.y / 0.26) * 0.45);
    col += vec3(0.16, 0.58, 0.54) * aurora * 0.28;
  }
  if (uv.y < cliff) {
    float snow = smoothstep(0.32, 0.54, uv.y) * smoothstep(0.45, 0.72, fbm(uv * 14.0 + uSeed));
    col = mix(vec3(0.09, 0.11, 0.16), vec3(0.68, 0.76, 0.84), snow * 0.65);
  }
  vec2 rp = (uv - vec2(0.19, 0.22)) * aspect;
  if (abs(rp.x) < 0.055 && uv.y < 0.36 + (0.055 - abs(rp.x)) * 0.6) {
    float glyph = step(abs(rp.x), 0.006) + step(abs(abs(rp.x) - abs(uv.y - 0.24) * 0.55), 0.005) * step(0.14, uv.y) * step(uv.y, 0.30);
    col = mix(vec3(0.14, 0.17, 0.22), vec3(0.56, 0.86, 0.98), clamp(glyph, 0.0, 1.0) * 0.82);
  }
  return col;
}

vec3 renderVolcanicCaldera(vec2 uv) {
  vec3 col = mix(vec3(0.32, 0.09, 0.06), vec3(0.05, 0.03, 0.06), smoothstep(0.18, 0.95, uv.y));
  float plume = fbm(vec2(uv.x * 3.6 + uSeed, uv.y * 4.4 - 0.5));
  col = mix(col, vec3(0.16, 0.08, 0.10), smoothstep(0.38, 0.82, plume) * smoothstep(0.22, 0.92, uv.y) * 0.65);
  col += vec3(0.88, 0.28, 0.07) * exp(-abs(uv.y - 0.24) * 7.5) * 0.55;
  for (int r = 0; r < 2; r++) {
    float fr = float(r);
    float rim = 0.50 - fr * 0.14 + abs(uv.x - 0.5) * 0.32 + (fbm(vec2(uv.x * (4.2 + fr * 2.5) + uSeed + fr * 5.1, fr * 2.3)) - 0.5) * 0.14;
    if (uv.y < rim) col = mix(col, mix(vec3(0.11, 0.07, 0.09), vec3(0.04, 0.03, 0.05), fr), 0.90);
  }
  if (uv.y < 0.24) {
    float flow = fbm(vec2(uv.x * 7.5 + uSeed, uv.y * 22.0));
    float crack = smoothstep(0.46, 0.62, flow);
    vec3 lava = mix(vec3(0.08, 0.06, 0.08), mix(vec3(0.92, 0.28, 0.06), vec3(0.99, 0.82, 0.34), smoothstep(0.58, 0.80, flow)), crack);
    col = mix(col, lava, smoothstep(0.24, 0.19, uv.y));
  }
  float ember = hash21(floor(uv * vec2(260.0, 150.0)));
  if (ember > 0.9945) col += vec3(0.98, 0.52, 0.14) * fract(ember * 613.7) * 0.85;
  return col;
}

vec3 renderBambooMistDojo(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec3 col = mix(vec3(0.76, 0.85, 0.77), vec3(0.36, 0.56, 0.48), smoothstep(0.18, 0.96, uv.y));
  float sunD = length((uv - vec2(0.70, 0.74)) * aspect);
  col += vec3(0.22, 0.24, 0.16) * exp(-sunD * 4.4);
  col = mix(col, vec3(0.95, 0.96, 0.88), smoothstep(0.075, 0.06, sunD) * 0.65);
  float ridge = 0.42 + (fbm(vec2(uv.x * 3.0 + uSeed, 1.7)) - 0.5) * 0.14;
  if (uv.y < ridge) col = mix(col, vec3(0.22, 0.36, 0.30), 0.72);
  float roofDx = abs(uv.x - 0.52);
  float eave = 0.25 + max(0.0, 0.11 - roofDx * 0.58) + pow(max(0.0, roofDx - 0.14), 2.0) * 1.4;
  if (roofDx < 0.20 && uv.y > 0.16 && uv.y < eave) col = mix(col, vec3(0.11, 0.15, 0.14), 0.88);
  for (int b = 0; b < 3; b++) {
    float fb = float(b);
    float freq = 10.0 + fb * 6.0;
    float sway = sin(uv.y * 2.4 + fb * 1.7 + uSeed) * 0.014;
    float colId = floor((uv.x + sway) * freq + fb * 3.1);
    float fx = fract((uv.x + sway) * freq + fb * 3.1) - 0.5;
    float show = step(0.44 + fb * 0.06, hash21(vec2(colId, fb + 4.0)));
    float width = 0.12 - fb * 0.022;
    if (show > 0.5 && abs(fx) < width) {
      float node = 1.0 - smoothstep(0.0, 0.055, abs(fract(uv.y * (5.5 + fb * 2.0) + hash21(vec2(colId, 9.0))) - 0.5));
      float cyl = 0.72 + 0.34 * cos((fx / width) * 1.57);
      vec3 stalk = mix(vec3(0.26, 0.44, 0.32), vec3(0.08, 0.19, 0.14), fb / 2.0) * cyl + vec3(0.12, 0.16, 0.08) * node;
      col = mix(col, stalk, 0.58 + fb * 0.18);
    }
  }
  float mist = fbm(vec2(uv.x * 3.6 + uSeed, uv.y * 5.8));
  return mix(col, vec3(0.84, 0.90, 0.86), smoothstep(0.34, 0.82, mist) * exp(-abs(uv.y - 0.28) * 5.5) * 0.62);
}

vec3 renderCoralReefSunbeams(vec2 uv) {
  vec3 col = mix(vec3(0.04, 0.24, 0.38), vec3(0.14, 0.68, 0.78), pow(uv.y, 0.92));
  float rays = pow(clamp(fbm(vec2(((uv.x - 0.42) * 2.6 + (1.0 - uv.y) * 0.75) * 4.4 + uSeed, uv.y * 1.1)), 0.0, 1.0), 1.9);
  col += vec3(0.32, 0.66, 0.64) * rays * smoothstep(0.10, 0.98, uv.y) * 0.72;
  float caus = pow(clamp(1.0 - abs(fbm(uv * vec2(12.0, 8.0) + uSeed) - fbm(uv * vec2(16.0, 10.0) + 2.3)) * 5.5, 0.0, 1.0), 2.0);
  col += vec3(0.30, 0.76, 0.78) * caus * smoothstep(0.55, 1.0, uv.y) * 0.45;
  for (int r = 0; r < 3; r++) {
    float fr = float(r);
    float mound = 0.30 - fr * 0.075 + (fbm(vec2(uv.x * (4.2 + fr * 2.4) + fr * 5.3 + uSeed, fr * 2.1)) - 0.5) * 0.16;
    if (uv.y < mound) {
      vec3 reefCol = r == 0 ? vec3(0.12, 0.34, 0.46) : (r == 1 ? vec3(0.76, 0.32, 0.38) : vec3(0.86, 0.48, 0.28));
      float polyp = fbm(uv * (26.0 + fr * 12.0) + uSeed);
      col = mix(col, reefCol * (0.68 + polyp * 0.48), 0.86);
    }
  }
  float bub = hash21(floor(uv * vec2(220.0, 130.0)));
  if (bub > 0.9945) col += vec3(0.68, 0.96, 0.98) * fract(bub * 519.1) * 0.72;
  return col;
}

vec3 renderRetroArcadeCarpet(vec2 uv) {
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  float pile = fbm(uv * 54.0 + uSeed) * 0.6 + fbm(uv * 16.0) * 0.4;
  vec3 col = mix(vec3(0.04, 0.03, 0.13), vec3(0.09, 0.05, 0.22), pile);
  vec2 grid = uv * aspect * 6.5;
  vec2 cid = floor(grid);
  vec2 f = fract(grid) - 0.5;
  float h = hash21(cid + uSeed * 0.37);
  vec3 neon = h < 0.25 ? vec3(0.08, 0.92, 0.96) : (h < 0.50 ? vec3(0.96, 0.18, 0.64) : (h < 0.75 ? vec3(0.98, 0.86, 0.18) : vec3(0.56, 0.28, 0.98)));
  float kind = floor(fract(h * 17.3) * 4.0);
  float shape = 0.0;
  if (kind < 0.5) {
    float tri = max(abs(f.x) * 1.2 + f.y * 0.7, -f.y);
    shape = 1.0 - smoothstep(0.14, 0.17, tri);
  } else if (kind < 1.5) {
    float sq = abs(f.y - sin(f.x * 14.0) * 0.09);
    shape = (1.0 - smoothstep(0.025, 0.045, sq)) * step(abs(f.x), 0.32);
  } else if (kind < 2.5) {
    float r = length(f);
    float ring = 1.0 - smoothstep(0.018, 0.036, abs(r - 0.19));
    float core = 1.0 - smoothstep(0.07, 0.10, r);
    shape = max(ring, core * 0.8);
  } else {
    float ang = atan(f.y, f.x);
    float starR = 0.12 + 0.07 * cos(ang * 5.0);
    shape = 1.0 - smoothstep(starR - 0.02, starR + 0.02, length(f));
  }
  col = mix(col, neon, shape * 0.84);
  col += neon * exp(-length(f) * 7.5) * 0.18;
  float speck = hash21(floor(uv * vec2(180.0, 100.0)));
  if (speck > 0.992) col += mix(vec3(0.12, 0.92, 0.96), vec3(0.98, 0.26, 0.68), fract(speck * 73.1)) * 0.65;
  return col;
}
`;
