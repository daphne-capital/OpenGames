/**
 * Deterministic multi-octave FBM WebGL2 fragment shader for `tools/art.mjs bake-backdrop`.
 * Presets (30):
 *   0 = twilight-sky, 1 = deep-nebula, 2 = parchment-map, 3 = forest-canopy,
 *   4 = gothic-cathedral, 5 = synthwave-horizon, 6 = abyssal-ocean, 7 = watercolor-meadow,
 *   8 = art-deco-sunburst, 9 = sumi-ink-mountains, 10 = blueprint-grid,
 *   11 = halftone-comic, 12 = chalkboard-slate, 13 = desert-mosaic,
 *   14 = vector-grid, 15 = aurora-glass, 16 = sunlit-ocean,
 *   17 = neon-rain-alley, 18 = foggy-gaslamp, 19 = crystalline-cavern,
 *   20 = zen-garden-mist, 21 = neoclassical-sky, 22 = submerged-sonar,
 *   23 = jade-temple-mist, 24 = aegean-vase-sunset, 25 = nordic-fjord-runes,
 *   26 = volcanic-caldera, 27 = bamboo-mist-dojo, 28 = coral-reef-sunbeams,
 *   29 = retro-arcade-carpet.
 */

import { ART_STYLE_RECIPES } from '../../engine/core/art-recipes.ts';
import { BACKDROP_GLSL_EXT } from './backdrop-shader-ext.mjs';
import { BACKDROP_GLSL_EXT2 } from './backdrop-shader-ext2.mjs';

export const BACKDROP_PRESETS = Object.freeze([
  'twilight-sky', 'deep-nebula', 'parchment-map', 'forest-canopy',
  'gothic-cathedral', 'synthwave-horizon', 'abyssal-ocean', 'watercolor-meadow',
  'art-deco-sunburst', 'sumi-ink-mountains', 'blueprint-grid', 'halftone-comic',
  'chalkboard-slate', 'desert-mosaic', 'vector-grid', 'aurora-glass', 'sunlit-ocean',
  'neon-rain-alley', 'foggy-gaslamp', 'crystalline-cavern',
  'zen-garden-mist', 'neoclassical-sky', 'submerged-sonar',
  'jade-temple-mist', 'aegean-vase-sunset', 'nordic-fjord-runes',
  'volcanic-caldera', 'bamboo-mist-dojo', 'coral-reef-sunbeams', 'retro-arcade-carpet',
]);

const SETTING_TO_BACKDROP = Object.freeze({
  'sci-fi-space': 'deep-nebula', 'cyberpunk-metro': 'synthwave-horizon',
  'high-fantasy': 'twilight-sky', 'dark-medieval': 'gothic-cathedral',
  'modern-urban': 'twilight-sky', 'post-apocalyptic': 'desert-mosaic',
  'historical-ancient': 'desert-mosaic', 'steampunk-clockwork': 'parchment-map',
  'cozy-pastoral': 'watercolor-meadow', 'underwater-abyss': 'abyssal-ocean',
  'microscopic-bio': 'abyssal-ocean', 'mythic-eastern': 'sumi-ink-mountains',
  'western-frontier': 'desert-mosaic', 'horror-eldritch': 'gothic-cathedral',
  'abstract-geometric': 'blueprint-grid', 'pirate-maritime': 'abyssal-ocean',
  'noir-detective-1940s': 'art-deco-sunburst', 'solarpunk-botanical': 'forest-canopy',
  'prehistoric-primal': 'forest-canopy', 'arctic-expedition': 'twilight-sky',
  'dreamcore-surreal': 'deep-nebula', 'feudal-edo-japan': 'sumi-ink-mountains',
  'ancient-egypt-desert': 'desert-mosaic', 'mythic-olympus': 'twilight-sky',
  'suburban-1990s-nostalgia': 'twilight-sky', 'alpine-mountain-peak': 'sumi-ink-mountains',
  'floating-sky-islands': 'watercolor-meadow', 'biopunk-organic': 'abyssal-ocean',
  'miniature-backyard-insects': 'forest-canopy',
  'victorian-london-fog': 'foggy-gaslamp', 'aztec-mesoamerican': 'desert-mosaic',
  'arabian-desert-bazaar': 'desert-mosaic', 'retro-1970s-space-age': 'deep-nebula',
  'deep-cave-crystalline': 'crystalline-cavern', 'volcanic-forge-citadel': 'gothic-cathedral',
  'haunted-mansion-estate': 'gothic-cathedral', 'cozy-train-express': 'watercolor-meadow',
  'zen-kyoto-garden': 'zen-garden-mist', 'roman-colosseum-arena': 'neoclassical-sky',
  'retro-1980s-mall': 'synthwave-horizon', 'subterranean-mine-shaft': 'crystalline-cavern',
  'safari-savanna-reserve': 'desert-mosaic', 'airspace-control-tower': 'vector-grid',
  'clockwork-observatory': 'art-deco-sunburst', 'coral-lagoon-atoll': 'submerged-sonar',
  'mayan-jungle-temple': 'jade-temple-mist', 'ancient-greece-aegean': 'aegean-vase-sunset',
  'nordic-fjord-longhouse': 'nordic-fjord-runes', 'persian-palace-courtyard': 'desert-mosaic',
  'busy-metro-hospital': 'aurora-glass', 'harbor-ferry-archipelago': 'sunlit-ocean',
  'bamboo-mountain-dojo': 'bamboo-mist-dojo', 'coral-reef-kingdom': 'coral-reef-sunbeams',
  'neon-arcade-1980s': 'retro-arcade-carpet', 'volcanic-obsidian-caldera': 'volcanic-caldera',
  'orbital-ring-megastructure': 'deep-nebula', 'cozy-lighthouse-coast': 'sunlit-ocean',
  custom: 'twilight-sky',
});

/** Resolve a backdrop shader preset from explicit `--preset`, `--art` (ArtStyleId), or `--setting` (SettingId). */
export function resolveBackdropPreset({ preset, art, setting } = {}) {
  const p = String(preset || '').trim().toLowerCase();
  if (p) return p;
  const a = String(art || '').trim().toLowerCase();
  if (a && a in ART_STYLE_RECIPES) return ART_STYLE_RECIPES[a].backdropPreset;
  const s = String(setting || '').trim().toLowerCase();
  if (s && s in SETTING_TO_BACKDROP) return SETTING_TO_BACKDROP[s];
  return '';
}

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
  vec3 col = mix(vec3(0.845, 0.435, 0.255), vec3(0.215, 0.145, 0.345), smoothstep(0.08, 0.56, uv.y));
  col = mix(col, vec3(0.055, 0.075, 0.195), smoothstep(0.45, 0.98, uv.y));
  col += vec3(0.48, 0.23, 0.11) * exp(-length((uv - vec2(0.62, 0.26)) * vec2(1.6, 2.4)) * 3.4);
  float clouds = fbm(vec2(uv.x * 4.5 + uSeed * 1.3, uv.y * 9.0));
  col = mix(col, vec3(0.68, 0.36, 0.38), smoothstep(0.46, 0.78, clouds) * smoothstep(0.18, 0.82, uv.y) * 0.52);
  float starCell = hash21(floor(uv * vec2(320.0, 180.0)));
  if (starCell > 0.9965 && uv.y > 0.45) col += vec3(0.55, 0.62, 0.78) * smoothstep(0.45, 0.9, uv.y);
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float ridge = 0.24 - fl * 0.065 + (fbm(vec2(uv.x * (2.6 + fl * 1.9) + fl * 11.3 + uSeed, fl * 4.1)) - 0.5) * (0.14 - fl * 0.025);
    if (uv.y < ridge) col = mix(col, mix(vec3(0.13, 0.10, 0.22), vec3(0.035, 0.04, 0.085), fl / 2.0), 0.92);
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
  col *= (1.0 - smoothstep(0.54, 0.82, fbm(p * 2.4 - r * 1.8)) * 0.55);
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
  return base * mix(0.58, 1.0, clamp(pow(vigUv.x * vigUv.y * 16.0, 0.32), 0.25, 1.0));
}

vec3 renderForestCanopy(vec2 uv) {
  vec3 col = mix(vec3(0.06, 0.16, 0.14), vec3(0.14, 0.34, 0.32), smoothstep(0.0, 1.0, uv.y));
  float rays = pow(clamp(fbm(vec2(((uv.x - 0.35) * 2.2 + (1.0 - uv.y) * 0.9) * 4.5 + uSeed, uv.y * 1.4)), 0.0, 1.0), 2.3);
  col += vec3(0.34, 0.44, 0.24) * rays * smoothstep(0.1, 0.95, uv.y);
  for (int d = 0; d < 4; d++) {
    float fd = float(d);
    float sc = 3.5 + fd * 2.4;
    float canopy = fbm(vec2(uv.x * sc + fd * 7.7 + uSeed, uv.y * sc * 0.7));
    float sil = smoothstep(0.50 - fd * 0.03, 0.62 - fd * 0.03, canopy + (0.35 - uv.y) * 0.45);
    col = mix(col, mix(vec3(0.11, 0.27, 0.21), vec3(0.025, 0.075, 0.055), fd / 3.0), sil * (0.45 + fd * 0.15));
  }
  return col;
}

vec3 renderGothicCathedral(vec2 uv) {
  vec3 col = mix(vec3(0.04, 0.03, 0.075), vec3(0.11, 0.085, 0.175), smoothstep(0.0, 0.9, uv.y));
  float dMoon = length((uv - vec2(0.72, 0.74)) * vec2(uRes.x / uRes.y, 1.0));
  col += vec3(0.32, 0.28, 0.42) * exp(-dMoon * 4.2) * 0.7 + vec3(0.68, 0.64, 0.74) * smoothstep(0.068, 0.055, dMoon) * 0.85;
  float mist = fbm(vec2(uv.x * 3.8 + uSeed * 0.9, uv.y * 5.2));
  col = mix(col, vec3(0.24, 0.16, 0.30), smoothstep(0.42, 0.82, mist) * smoothstep(0.0, 0.55, 1.0 - uv.y) * 0.58);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float spire = 0.22 - fi * 0.045 + abs(sin(uv.x * (5.5 + fi * 4.0) + fi * 1.9 + uSeed)) * (0.14 - fi * 0.03)
      + (fbm(vec2(uv.x * (3.0 + fi * 2.0) + uSeed, fi * 3.1)) - 0.5) * 0.06;
    if (uv.y < spire) col = mix(col, mix(vec3(0.085, 0.065, 0.125), vec3(0.03, 0.024, 0.045), fi / 2.0), 0.92);
  }
  return col + vec3(0.32, 0.06, 0.12) * exp(-abs(uv.y - 0.16) * 9.0) * 0.35;
}

vec3 renderSynthwaveHorizon(vec2 uv) {
  vec3 col = mix(vec3(0.86, 0.28, 0.44), vec3(0.31, 0.075, 0.36), smoothstep(0.28, 0.62, uv.y));
  col = mix(col, vec3(0.055, 0.035, 0.165), smoothstep(0.55, 0.98, uv.y));
  float sunD = length((uv - vec2(0.5, 0.44)) * vec2(uRes.x / uRes.y, 1.0));
  if (sunD < 0.19 && (step(0.18, fract(uv.y * 28.0)) + step(0.46, uv.y)) > 0.5) {
    col = mix(vec3(0.95, 0.32, 0.42), vec3(0.98, 0.80, 0.30), smoothstep(0.28, 0.62, uv.y));
  }
  col += vec3(0.45, 0.12, 0.38) * exp(-sunD * 3.2) * 0.55;
  if (hash21(floor(uv * vec2(360.0, 200.0))) > 0.996 && uv.y > 0.56) col += vec3(0.65, 0.85, 0.95);
  float mesa = 0.30 + (fbm(vec2(uv.x * 4.2 + uSeed, 1.7)) - 0.5) * 0.16;
  if (uv.y < mesa) {
    float g = smoothstep(0.0, mesa, uv.y);
    col = mix(vec3(0.06, 0.025, 0.12), vec3(0.16, 0.055, 0.24), g);
    col += vec3(0.0, 0.42, 0.52) * fbm(vec2(uv.x * 12.0, uv.y * 24.0)) * (1.0 - g) * 0.24;
  }
  return col;
}

vec3 renderAbyssalOcean(vec2 uv) {
  vec3 col = mix(vec3(0.02, 0.055, 0.125), vec3(0.055, 0.24, 0.34), pow(uv.y, 1.15));
  col = mix(col, vec3(0.16, 0.48, 0.54), smoothstep(0.72, 1.0, uv.y));
  float shafts = pow(clamp(fbm(vec2(((uv.x - 0.48) * 3.4 + (1.0 - uv.y) * 0.65) * 3.6 + uSeed, uv.y * 1.1)), 0.0, 1.0), 2.1);
  col += vec3(0.18, 0.44, 0.48) * shafts * smoothstep(0.12, 0.98, uv.y) * 0.72;
  col += vec3(0.10, 0.32, 0.38) * smoothstep(0.56, 0.84, fbm(vec2(uv.x * 10.0 + uSeed, uv.y * 6.0))) * uv.y * 0.35;
  if (uv.y < 0.20 + (fbm(vec2(uv.x * 3.2 + uSeed * 1.7, 2.3)) - 0.5) * 0.14) col = mix(col, vec3(0.025, 0.06, 0.11), 0.82);
  float mote = hash21(floor(uv * vec2(260.0, 150.0)));
  if (mote > 0.9945) col += vec3(0.32, 0.68, 0.74) * fract(mote * 711.3) * 0.6;
  return col;
}

vec3 renderWatercolorMeadow(vec2 uv) {
  float paper = fbm(uv * 32.0 + uSeed) * 0.5 + fbm(uv * 8.0) * 0.5;
  vec3 col = mix(vec3(0.92, 0.85, 0.76), vec3(0.72, 0.85, 0.91), smoothstep(0.28, 0.96, uv.y));
  float cloud = fbm(vec2(uv.x * 3.2 + uSeed, uv.y * 6.4));
  col = mix(col, vec3(0.96, 0.93, 0.88), smoothstep(0.48, 0.76, cloud) * smoothstep(0.35, 0.92, uv.y) * 0.55);
  for (int h = 0; h < 3; h++) {
    float fh = float(h);
    float ridge = 0.38 - fh * 0.095 + (fbm(vec2(uv.x * (2.2 + fh * 1.1) + fh * 5.7 + uSeed, fh * 2.1)) - 0.5) * 0.13;
    if (uv.y < ridge) {
      vec3 hill = h == 0 ? vec3(0.58, 0.72, 0.60) : (h == 1 ? vec3(0.46, 0.64, 0.48) : vec3(0.35, 0.54, 0.38));
      col = mix(col, hill, 0.88);
    }
  }
  return col * mix(0.92, 1.04, paper);
}

vec3 renderArtDecoSunburst(vec2 uv) {
  vec2 p = (uv - vec2(0.5, 0.24)) * vec2(uRes.x / uRes.y, 1.0);
  float r = length(p);
  float ang = atan(p.y, p.x);
  vec3 col = mix(vec3(0.05, 0.09, 0.11), vec3(0.10, 0.19, 0.21), smoothstep(0.0, 0.9, uv.y));
  float rays = smoothstep(0.15, 0.85, 0.5 + 0.5 * cos(ang * 24.0 + uSeed * 0.2));
  col += vec3(0.62, 0.47, 0.16) * rays * exp(-r * 1.35) * 0.48;
  float arc = abs(fract(r * 7.5) - 0.5);
  float fan = abs(fract((ang / 3.14159265) * 12.0) - 0.5);
  float goldLine = max(1.0 - smoothstep(0.0, 0.035, arc), (1.0 - smoothstep(0.0, 0.04, fan)) * smoothstep(0.12, 0.35, r));
  col = mix(col, vec3(0.84, 0.69, 0.26), goldLine * 0.42 * exp(-r * 0.6));
  float chev = abs(fract((uv.x * 10.0) + abs(uv.y * 8.0 - 4.0)) - 0.5);
  col = mix(col, vec3(0.76, 0.58, 0.20), (1.0 - smoothstep(0.0, 0.045, chev)) * smoothstep(0.28, 0.02, uv.y) * 0.36);
  return col;
}

vec3 renderSumiInkMountains(vec2 uv) {
  float rice = fbm(uv * 28.0 + uSeed) * 0.55 + fbm(uv * 6.0) * 0.45;
  vec3 col = mix(vec3(0.86, 0.83, 0.76), vec3(0.95, 0.93, 0.88), smoothstep(0.15, 0.95, uv.y)) * mix(0.94, 1.03, rice);
  float dSun = length((uv - vec2(0.76, 0.76)) * vec2(uRes.x / uRes.y, 1.0));
  col = mix(col, vec3(0.74, 0.22, 0.17), smoothstep(0.072, 0.062, dSun) * 0.78);
  for (int m = 0; m < 4; m++) {
    float fm = float(m);
    float ridge = 0.54 - fm * 0.11 + (fbm(vec2(uv.x * (2.4 + fm * 1.4) + fm * 7.1 + uSeed, fm * 3.3)) - 0.5) * (0.20 - fm * 0.025);
    float edge = smoothstep(ridge + 0.008, ridge - 0.012, uv.y);
    float mist = smoothstep(ridge - 0.18, ridge, uv.y);
    vec3 ink = mix(vec3(0.56, 0.57, 0.58), vec3(0.10, 0.11, 0.12), fm / 3.0);
    col = mix(col, mix(col, ink, 0.35 + 0.65 * mist), edge * (0.68 + fm * 0.09));
  }
  return col;
}
${BACKDROP_GLSL_EXT}
${BACKDROP_GLSL_EXT2}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 col = uPreset == 0 ? renderTwilightSky(uv) : uPreset == 1 ? renderDeepNebula(uv)
           : uPreset == 2 ? renderParchmentMap(uv) : uPreset == 3 ? renderForestCanopy(uv)
           : uPreset == 4 ? renderGothicCathedral(uv) : uPreset == 5 ? renderSynthwaveHorizon(uv)
           : uPreset == 6 ? renderAbyssalOcean(uv) : uPreset == 7 ? renderWatercolorMeadow(uv)
           : uPreset == 8 ? renderArtDecoSunburst(uv) : uPreset == 9 ? renderSumiInkMountains(uv)
           : uPreset == 10 ? renderBlueprintGrid(uv) : uPreset == 11 ? renderHalftoneComic(uv)
           : uPreset == 12 ? renderChalkboardSlate(uv) : uPreset == 13 ? renderDesertMosaic(uv)
           : uPreset == 14 ? renderVectorGrid(uv) : uPreset == 15 ? renderAuroraGlass(uv)
           : uPreset == 16 ? renderSunlitOcean(uv) : uPreset == 17 ? renderNeonRainAlley(uv)
           : uPreset == 18 ? renderFoggyGaslamp(uv) : uPreset == 19 ? renderCrystallineCavern(uv)
           : uPreset == 20 ? renderZenGardenMist(uv) : uPreset == 21 ? renderNeoclassicalSky(uv)
           : uPreset == 22 ? renderSubmergedSonar(uv) : uPreset == 23 ? renderJadeTempleMist(uv)
           : uPreset == 24 ? renderAegeanVaseSunset(uv) : uPreset == 25 ? renderNordicFjordRunes(uv)
           : uPreset == 26 ? renderVolcanicCaldera(uv) : uPreset == 27 ? renderBambooMistDojo(uv)
           : uPreset == 28 ? renderCoralReefSunbeams(uv) : renderRetroArcadeCarpet(uv);
  float grain = (hash21(gl_FragCoord.xy) - 0.5) * 0.018;
  col = clamp(col + grain, 0.02, 0.92);
  fragColor = vec4(col, 1.0);
}`;
