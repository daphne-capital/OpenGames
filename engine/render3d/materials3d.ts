import * as THREE from 'three';
import { loadImageAsset } from '../assets/asset-loader.ts';

export type ProceduralPbrKind =
  | 'panel-armor'
  | 'weathered-basalt'
  | 'verdant-terrain'
  | 'brushed-alloy'
  | 'energy-shield'
  | 'wood-planks'
  | 'stone-masonry'
  | 'snow-ice'
  | 'volcanic-rock';

export interface LoadTexture3DOptions {
  readonly srgb?: boolean;
  readonly repeat?: readonly [number, number];
  readonly anisotropy?: number;
}

export interface ProceduralPbrOptions {
  readonly colorHex?: number;
  readonly accentHex?: number;
  readonly repeat?: number;
  readonly resolution?: number;
  readonly seed?: number;
  readonly normalScale?: number;
  readonly emissiveIntensity?: number;
}

interface BakedTextureSet {
  readonly map: THREE.DataTexture;
  readonly normalMap: THREE.DataTexture;
  readonly ormMap: THREE.DataTexture;
}

const pbrTextureCache = new Map<string, BakedTextureSet>();

/**
 * High-resolution 3D texture loader enforcing `THREE.SRGBColorSpace` for albedo/emissive (`srgb !== false`)
 * and linear `THREE.NoColorSpace` for normal, roughness, metalness, and AO maps (`srgb === false`).
 */
export async function loadTexture3D(idOrUrl: string, opts?: LoadTexture3DOptions): Promise<THREE.Texture> {
  const img = await loadImageAsset(idOrUrl);
  const tex = new THREE.Texture(img);
  tex.colorSpace = opts?.srgb !== false ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts?.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.anisotropy = Math.max(1, opts?.anisotropy ?? 16);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function hash2D(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1597334677)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrapMod(i: number, period: number): number {
  const m = i % period;
  return m < 0 ? m + period : m;
}

function valueNoiseTileable(u: number, v: number, period: number, seed: number): number {
  const gx = u * period;
  const gy = v * period;
  const ix0 = Math.floor(gx);
  const iy0 = Math.floor(gy);
  const fx = gx - ix0;
  const fy = gy - iy0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const x0 = wrapMod(ix0, period);
  const x1 = wrapMod(ix0 + 1, period);
  const y0 = wrapMod(iy0, period);
  const y1 = wrapMod(iy0 + 1, period);
  const nx0 = hash2D(x0, y0, seed) * (1 - sx) + hash2D(x1, y0, seed) * sx;
  const nx1 = hash2D(x0, y1, seed) * (1 - sx) + hash2D(x1, y1, seed) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function fbmTileable(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let p = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoiseTileable(u, v, p, seed + o * 1013) * amp;
    norm += amp;
    amp *= 0.5;
    p *= 2;
  }
  return norm > 0 ? sum / norm : 0.5;
}

function worleyTileable(u: number, v: number, period: number, seed: number): { readonly f1: number; readonly f2: number; readonly cellId: number } {
  const gx = u * period;
  const gy = v * period;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  let f1 = 999;
  let f2 = 999;
  let cellId = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cy = iy + dy;
      const wx = wrapMod(cx, period);
      const wy = wrapMod(cy, period);
      const px = cx + 0.15 + hash2D(wx, wy, seed) * 0.7;
      const py = cy + 0.15 + hash2D(wx, wy, seed + 7919) * 0.7;
      const dist = Math.hypot(gx - px, gy - py);
      if (dist < f1) { f2 = f1; f1 = dist; cellId = hash2D(wx, wy, seed + 3571); }
      else if (dist < f2) { f2 = dist; }
    }
  }
  return { f1, f2, cellId };
}

function clampByte(v: number): number { return v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v); }
function clamp01(v: number): number { return v <= 0 ? 0 : v >= 1 ? 1 : v; }
function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0 || 1e-6));
  return t * t * (3 - 2 * t);
}

function normalizeKind(kind: ProceduralPbrKind): ProceduralPbrKind {
  const c = kind.trim();
  if (
    c === 'panel-armor' || c === 'weathered-basalt' || c === 'verdant-terrain' ||
    c === 'brushed-alloy' || c === 'energy-shield' || c === 'wood-planks' ||
    c === 'stone-masonry' || c === 'snow-ice' || c === 'volcanic-rock'
  ) return c;
  return 'panel-armor';
}

function defaultColors(kind: ProceduralPbrKind): { readonly base: number; readonly accent: number } {
  switch (kind) {
    case 'panel-armor': return { base: 0xd8e2ef, accent: 0x38bdf8 };
    case 'weathered-basalt': return { base: 0x4b5563, accent: 0x94a3b8 };
    case 'verdant-terrain': return { base: 0x2f6f4e, accent: 0x7c9a32 };
    case 'brushed-alloy': return { base: 0x94a3b8, accent: 0xe2e8f0 };
    case 'energy-shield': return { base: 0x38bdf8, accent: 0xe0f2fe };
    case 'wood-planks': return { base: 0x8b5a36, accent: 0x56341d };
    case 'stone-masonry': return { base: 0x5c6472, accent: 0x333944 };
    case 'snow-ice': return { base: 0xdce8f4, accent: 0x9ec5e6 };
    case 'volcanic-rock': return { base: 0x2a2428, accent: 0xea580c };
  }
}

function makeDataTexture(data: Uint8Array<ArrayBuffer>, size: number, repeat: number, srgb: boolean): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 16;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.userData['sharedProcedural'] = true;
  tex.needsUpdate = true;
  return tex;
}

function synthesizeTextureSet(
  kind: ProceduralPbrKind,
  baseHex: number,
  accentHex: number,
  repeat: number,
  size: number,
  seed: number
): BakedTextureSet {
  const count = size * size;
  const heights = new Float32Array(count);
  const albedo = new Uint8Array(count * 4);
  const orm = new Uint8Array(count * 4);
  const normals = new Uint8Array(count * 4);

  const baseCol = new THREE.Color(baseHex);
  const accCol = new THREE.Color(accentHex);
  const pixCol = new THREE.Color();
  let bumpStrength = 2.8;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const o = idx * 4;
      let h = 0.5; let ao = 1.0; let rough = 0.5; let metal = 0.5; let accentMix = 0; let shade = 1.0;

      if (kind === 'panel-armor') {
        bumpStrength = 3.6;
        const gx = (u * 4) % 1; const gy = (v * 4) % 1;
        const pidX = Math.floor(u * 4); const pidY = Math.floor(v * 4);
        const panelTone = (hash2D(pidX, pidY, seed) - 0.5) * 0.14;
        const bevel = smoothstep(0.015, 0.075, Math.min(gx, 1 - gx, gy, 1 - gy));
        const subSeam = smoothstep(0.008, 0.032, Math.abs(((u * 8 + (pidY & 1) * 0.5) % 1) - 0.5));
        const rivet = 1 - (1 - smoothstep(0.014, 0.032, Math.hypot(Math.min(gx, 1 - gx) - 0.12, Math.min(gy, 1 - gy) - 0.12))) * 0.45;
        const grain = valueNoiseTileable(u, v * 0.25, 32, seed + 17) * 0.07;
        const wear = fbmTileable(u, v, 8, 3, seed + 41) * 0.09;
        h = bevel * (0.72 + 0.16 * subSeam) * rivet + grain + wear;
        ao = 0.52 + 0.48 * bevel * Math.min(1, subSeam + 0.35);
        rough = clamp01(0.24 + (1 - bevel) * 0.32 + wear * 1.1);
        metal = clamp01(0.84 - (1 - bevel) * 0.25);
        shade = (0.86 + panelTone + grain * 0.5) * (0.68 + 0.32 * bevel);
        accentMix = pidY === 1 && bevel > 0.7 ? 0.28 : (1 - subSeam) * 0.18;
      } else if (kind === 'weathered-basalt') {
        bumpStrength = 4.5;
        const w1 = worleyTileable(u, v, 6, seed);
        const w2 = worleyTileable(u, v, 14, seed + 313);
        const ridge = clamp01((w1.f2 - w1.f1) * 1.65);
        const microCrack = clamp01((w2.f2 - w2.f1) * 1.9);
        const detail = fbmTileable(u, v, 8, 4, seed + 97);
        h = ridge * 0.52 + microCrack * 0.2 + detail * 0.36;
        ao = clamp01(0.42 + ridge * 0.42 + microCrack * 0.18);
        rough = clamp01(0.92 - ridge * 0.2 + (detail - 0.5) * 0.14);
        metal = clamp01(0.08 + (w1.cellId > 0.82 ? 0.22 : 0.04));
        shade = 0.62 + h * 0.55;
        accentMix = smoothstep(0.58, 0.92, h) * 0.38;
      } else if (kind === 'verdant-terrain') {
        bumpStrength = 3.1;
        const macro = fbmTileable(u, v, 5, 4, seed + 53);
        const turf = fbmTileable(u, v, 20, 3, seed + 191);
        const pebbles = worleyTileable(u, v, 16, seed + 607);
        const stoneMask = 1 - smoothstep(0.11, 0.22, pebbles.f1);
        h = macro * 0.55 + turf * 0.32 + stoneMask * 0.22;
        ao = clamp01(0.58 + macro * 0.3 + turf * 0.16);
        rough = clamp01(0.88 - stoneMask * 0.18 + (turf - 0.5) * 0.12);
        metal = 0.04;
        shade = 0.72 + macro * 0.38 + (turf - 0.5) * 0.22;
        accentMix = clamp01(smoothstep(0.46, 0.78, macro) * 0.55 + stoneMask * 0.25);
      } else if (kind === 'brushed-alloy') {
        bumpStrength = 2.4;
        const streak = valueNoiseTileable((u * 0.125) % 1, v, 64, seed + 71) * 0.55 +
          valueNoiseTileable(u, v, 64, seed + 11) * 0.25 +
          valueNoiseTileable(u * 0.25, v, 96, seed + 29) * 0.2;
        const rib = smoothstep(0.02, 0.06, Math.abs(((v * 3) % 1) - 0.5));
        h = rib * (0.65 + streak * 0.35);
        ao = 0.72 + 0.28 * rib;
        rough = clamp01(0.17 + streak * 0.19 + (1 - rib) * 0.18);
        metal = clamp01(0.92 - (1 - rib) * 0.12);
        shade = 0.88 + (streak - 0.5) * 0.22;
        accentMix = clamp01((streak - 0.45) * 0.65);
      } else if (kind === 'wood-planks') {
        bumpStrength = 2.6;
        const row = Math.floor(v * 6);
        const rv = v * 6 - row;
        const seamY = smoothstep(0.0, 0.04, rv) * smoothstep(0.0, 0.04, 1 - rv);
        const grain = Math.sin((v * 72 + fbmTileable(u, v * 2, 4, 3, seed + row * 23) * 8)) * 0.5 + 0.5;
        h = seamY * (0.55 + grain * 0.35);
        ao = 0.45 + 0.55 * seamY;
        rough = clamp01(0.62 + (1 - grain) * 0.22);
        metal = 0.02;
        shade = 0.72 + h * 0.36;
        accentMix = clamp01((1 - grain) * 0.55 + (1 - seamY) * 0.4);
      } else if (kind === 'stone-masonry') {
        bumpStrength = 3.8;
        const row = Math.floor(v * 6);
        const rv = v * 6 - row;
        const cu = (u * 4 + (row % 2) * 0.5) % 1;
        const mortar = smoothstep(0.0, 0.055, rv) * smoothstep(0.0, 0.055, 1 - rv) * smoothstep(0.0, 0.045, cu) * smoothstep(0.0, 0.045, 1 - cu);
        const rock = fbmTileable(u, v, 8, 4, seed + row * 17);
        h = mortar * (0.48 + rock * 0.46);
        ao = 0.38 + 0.62 * mortar;
        rough = clamp01(0.74 + (1 - rock) * 0.18);
        metal = 0.04;
        shade = 0.68 + h * 0.42;
        accentMix = clamp01((1 - mortar) * 0.75 + (1 - rock) * 0.2);
      } else if (kind === 'snow-ice') {
        bumpStrength = 1.6;
        const drift = fbmTileable(u, v, 5, 4, seed);
        const glaze = fbmTileable(u + 0.21, v + 0.13, 14, 2, seed + 59);
        h = drift * 0.7 + glaze * 0.3;
        ao = 0.84 + 0.16 * drift;
        rough = clamp01(0.24 + (1 - glaze) * 0.34);
        metal = 0.04;
        shade = 0.86 + h * 0.20;
        accentMix = clamp01((1 - drift) * 0.45);
      } else if (kind === 'volcanic-rock') {
        bumpStrength = 4.2;
        const crag = fbmTileable(u, v, 6, 4, seed);
        const crack = Math.abs(fbmTileable(u + 0.17, v + 0.41, 8, 3, seed + 131) - 0.5);
        const magma = smoothstep(0.06, 0.015, crack);
        h = crag * (1 - magma * 0.65);
        ao = 0.42 + 0.58 * crag;
        rough = clamp01(0.84 - magma * 0.45);
        metal = 0.06;
        shade = 0.55 + h * 0.42 + magma * 0.55;
        accentMix = clamp01(magma * 0.92);
      } else {
        bumpStrength = 3.0;
        const cells = worleyTileable(u, v, 10, seed + 809);
        const latticeEdge = 1 - smoothstep(0.02, 0.11, cells.f2 - cells.f1);
        const wave = 0.5 + 0.5 * Math.sin((u * 3 + v * 4) * Math.PI * 2);
        h = latticeEdge * 0.72 + wave * 0.28;
        ao = 0.85 + 0.15 * latticeEdge;
        rough = clamp01(0.12 + (1 - latticeEdge) * 0.16);
        metal = 0.18;
        shade = 0.78 + latticeEdge * 0.45;
        accentMix = clamp01(latticeEdge * 0.75 + wave * 0.15);
      }

      heights[idx] = h;
      pixCol.copy(baseCol).lerp(accCol, accentMix).multiplyScalar(shade);
      albedo[o] = clampByte(pixCol.r * 255);
      albedo[o + 1] = clampByte(pixCol.g * 255);
      albedo[o + 2] = clampByte(pixCol.b * 255);
      albedo[o + 3] = 255;

      orm[o] = clampByte(ao * 255);
      orm[o + 1] = clampByte(rough * 255);
      orm[o + 2] = clampByte(metal * 255);
      orm[o + 3] = 255;
    }
  }

  const gradScale = bumpStrength * (size / 256);
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size;
    const yp = ((y + 1) % size) * size;
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const nx = -((heights[row + xp] ?? 0) - (heights[row + xm] ?? 0)) * gradScale;
      const ny = -((heights[yp + x] ?? 0) - (heights[ym + x] ?? 0)) * gradScale;
      const invLen = 1 / Math.hypot(nx, ny, 1.0);
      const o = (row + x) * 4;
      normals[o] = clampByte((nx * invLen * 0.5 + 0.5) * 255);
      normals[o + 1] = clampByte((ny * invLen * 0.5 + 0.5) * 255);
      normals[o + 2] = clampByte((invLen * 0.5 + 0.5) * 255);
      normals[o + 3] = 255;
    }
  }

  return {
    map: makeDataTexture(albedo, size, repeat, true),
    normalMap: makeDataTexture(normals, size, repeat, false),
    ormMap: makeDataTexture(orm, size, repeat, false),
  };
}

function attachFresnelRimShader(mat: THREE.MeshStandardMaterial, rimColorHex: number): void {
  const rim = new THREE.Color(rimColorHex);
  mat.customProgramCacheKey = () => 'og-energy-shield-fresnel-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms['uFresnelColor'] = { value: rim };
    shader.fragmentShader = `uniform vec3 uFresnelColor;\n${shader.fragmentShader}`.replace(
      '#include <dithering_fragment>',
      [
        'float ogViewDot = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);',
        'float ogFresnel = pow(1.0 - ogViewDot, 2.4);',
        'gl_FragColor.rgb += uFresnelColor * (ogFresnel * 1.35);',
        'gl_FragColor.a = clamp(gl_FragColor.a + ogFresnel * 0.48, 0.18, 0.96);',
        '#include <dithering_fragment>',
      ].join('\n')
    );
  };
}

export function bakeProceduralPbrMaterial(
  kind: ProceduralPbrKind,
  opts?: ProceduralPbrOptions
): THREE.MeshStandardMaterial {
  const canonical = normalizeKind(kind);
  const defaults = defaultColors(canonical);
  const colorHex = opts?.colorHex ?? defaults.base;
  const accentHex = opts?.accentHex ?? defaults.accent;
  const repeat = Math.max(0.125, opts?.repeat ?? 1);
  const resolution = Math.max(64, Math.min(1024, Math.trunc(opts?.resolution ?? 256)));
  const seed = Math.trunc(opts?.seed ?? 1337);
  const normalScale = opts?.normalScale ?? 1.0;

  const cacheKey = `${canonical}|${colorHex}|${accentHex}|${repeat}|${resolution}|${seed}`;
  let texSet = pbrTextureCache.get(cacheKey);
  if (!texSet) {
    texSet = synthesizeTextureSet(canonical, colorHex, accentHex, repeat, resolution, seed);
    pbrTextureCache.set(cacheKey, texSet);
  }

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texSet.map,
    normalMap: texSet.normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    roughnessMap: texSet.ormMap,
    metalnessMap: texSet.ormMap,
    aoMap: texSet.ormMap,
    aoMapIntensity: 0.72,
    roughness: 1.0,
    metalness: 1.0,
  });

  if (canonical === 'energy-shield') {
    mat.transparent = true;
    mat.opacity = 0.56;
    mat.depthWrite = false;
    mat.side = THREE.DoubleSide;
    mat.emissive.setHex(colorHex);
    mat.emissiveMap = texSet.map;
    mat.emissiveIntensity = opts?.emissiveIntensity ?? 0.78;
    attachFresnelRimShader(mat, accentHex);
  } else if (opts?.emissiveIntensity !== undefined && opts.emissiveIntensity > 0) {
    mat.emissive.setHex(accentHex);
    mat.emissiveIntensity = opts.emissiveIntensity;
  }

  return mat;
}

export function clearProceduralPbrCache(): void {
  for (const entry of pbrTextureCache.values()) {
    entry.map.dispose();
    entry.normalMap.dispose();
    entry.ormMap.dispose();
  }
  pbrTextureCache.clear();
}
