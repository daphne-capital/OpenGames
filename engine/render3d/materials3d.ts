import * as THREE from 'three';
import { loadImageAsset } from '../assets/asset-loader.ts';
import type { ArtPbrGroundKind } from '../core/art-recipes.ts';
import { clamp01, clampByte, smoothstep } from '../core/math.ts';
import {
  fbmTileable2D,
  hash2D,
  valueNoiseTileable2D,
  worleyTileable2D,
  wrapMod,
} from '../core/noise.ts';

export type ProceduralPbrKind = ArtPbrGroundKind;

export const PROCEDURAL_PBR_KINDS: readonly ProceduralPbrKind[] = [
  'panel-armor',
  'weathered-basalt',
  'verdant-terrain',
  'brushed-alloy',
  'energy-shield',
  'wood-planks',
  'stone-masonry',
  'snow-ice',
  'volcanic-rock',
  'terracotta-clay',
  'ceramic-mosaic',
  'riveted-brass',
  'woven-textile',
  'drafting-grid',
] as const;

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
  readonly nearestFilter?: boolean;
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

const DEFAULT_COLORS: Readonly<Record<ProceduralPbrKind, { readonly base: number; readonly accent: number }>> = {
  'panel-armor': { base: 0xd8e2ef, accent: 0x38bdf8 },
  'weathered-basalt': { base: 0x4b5563, accent: 0x94a3b8 },
  'verdant-terrain': { base: 0x2f6f4e, accent: 0x7c9a32 },
  'brushed-alloy': { base: 0x94a3b8, accent: 0xe2e8f0 },
  'energy-shield': { base: 0x38bdf8, accent: 0xe0f2fe },
  'wood-planks': { base: 0x8b5a36, accent: 0x56341d },
  'stone-masonry': { base: 0x5c6472, accent: 0x333944 },
  'snow-ice': { base: 0xdce8f4, accent: 0x9ec5e6 },
  'volcanic-rock': { base: 0x2a2428, accent: 0xea580c },
  'terracotta-clay': { base: 0xc27a56, accent: 0x8f4d32 },
  'ceramic-mosaic': { base: 0xb8764b, accent: 0x265c8f },
  'riveted-brass': { base: 0x8a6436, accent: 0xd9a441 },
  'woven-textile': { base: 0xc9b497, accent: 0x8f6e56 },
  'drafting-grid': { base: 0x134585, accent: 0xeaf4ff },
};

function normalizeKind(kind: ProceduralPbrKind): ProceduralPbrKind {
  const c = kind.trim();
  return c in DEFAULT_COLORS ? (c as ProceduralPbrKind) : 'panel-armor';
}

function makeDataTexture(
  data: Uint8Array<ArrayBuffer>,
  size: number,
  repeat: number,
  srgb: boolean,
  nearestFilter: boolean,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (nearestFilter) {
    tex.anisotropy = 1;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
  } else {
    tex.anisotropy = 16;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
  }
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
  seed: number,
  nearestFilter: boolean,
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
        const grain = valueNoiseTileable2D(u * 32, v * 8, 32, seed + 17) * 0.07;
        const wear = fbmTileable2D(u * 8, v * 8, 8, seed + 41, 3) * 0.09;
        h = bevel * (0.72 + 0.16 * subSeam) * rivet + grain + wear;
        ao = 0.52 + 0.48 * bevel * Math.min(1, subSeam + 0.35);
        rough = clamp01(0.24 + (1 - bevel) * 0.32 + wear * 1.1);
        metal = clamp01(0.84 - (1 - bevel) * 0.25);
        shade = (0.86 + panelTone + grain * 0.5) * (0.68 + 0.32 * bevel);
        accentMix = pidY === 1 && bevel > 0.7 ? 0.28 : (1 - subSeam) * 0.18;
      } else if (kind === 'weathered-basalt') {
        bumpStrength = 4.5;
        const w1 = worleyTileable2D(u * 6, v * 6, 6, seed);
        const w2 = worleyTileable2D(u * 14, v * 14, 14, seed + 313);
        const ridge = clamp01((w1.f2 - w1.f1) * 1.65);
        const microCrack = clamp01((w2.f2 - w2.f1) * 1.9);
        const detail = fbmTileable2D(u * 8, v * 8, 8, seed + 97, 4);
        h = ridge * 0.52 + microCrack * 0.2 + detail * 0.36;
        ao = clamp01(0.42 + ridge * 0.42 + microCrack * 0.18);
        rough = clamp01(0.92 - ridge * 0.2 + (detail - 0.5) * 0.14);
        metal = clamp01(0.08 + (w1.cellId > 0.82 ? 0.22 : 0.04));
        shade = 0.62 + h * 0.55;
        accentMix = smoothstep(0.58, 0.92, h) * 0.38;
      } else if (kind === 'verdant-terrain') {
        bumpStrength = 3.1;
        const macro = fbmTileable2D(u * 5, v * 5, 5, seed + 53, 4);
        const turf = fbmTileable2D(u * 20, v * 20, 20, seed + 191, 3);
        const pebbles = worleyTileable2D(u * 16, v * 16, 16, seed + 607);
        const stoneMask = 1 - smoothstep(0.11, 0.22, pebbles.f1);
        h = macro * 0.55 + turf * 0.32 + stoneMask * 0.22;
        ao = clamp01(0.58 + macro * 0.3 + turf * 0.16);
        rough = clamp01(0.88 - stoneMask * 0.18 + (turf - 0.5) * 0.12);
        metal = 0.04;
        shade = 0.72 + macro * 0.38 + (turf - 0.5) * 0.22;
        accentMix = clamp01(smoothstep(0.46, 0.78, macro) * 0.55 + stoneMask * 0.25);
      } else if (kind === 'brushed-alloy') {
        bumpStrength = 2.4;
        const streak = valueNoiseTileable2D(((u * 0.125) % 1) * 64, v * 64, 64, seed + 71) * 0.55 +
          valueNoiseTileable2D(u * 64, v * 64, 64, seed + 11) * 0.25 +
          valueNoiseTileable2D(u * 24, v * 96, 96, seed + 29) * 0.2;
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
        const grain = Math.sin((v * 72 + fbmTileable2D(u * 4, v * 8, 4, seed + row * 23, 3) * 8)) * 0.5 + 0.5;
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
        const rock = fbmTileable2D(u * 8, v * 8, 8, seed + row * 17, 4);
        h = mortar * (0.48 + rock * 0.46);
        ao = 0.38 + 0.62 * mortar;
        rough = clamp01(0.74 + (1 - rock) * 0.18);
        metal = 0.04;
        shade = 0.68 + h * 0.42;
        accentMix = clamp01((1 - mortar) * 0.75 + (1 - rock) * 0.2);
      } else if (kind === 'snow-ice') {
        bumpStrength = 1.6;
        const drift = fbmTileable2D(u * 5, v * 5, 5, seed, 4);
        const glaze = fbmTileable2D((u + 0.21) * 14, (v + 0.13) * 14, 14, seed + 59, 2);
        h = drift * 0.7 + glaze * 0.3;
        ao = 0.84 + 0.16 * drift;
        rough = clamp01(0.24 + (1 - glaze) * 0.34);
        metal = 0.04;
        shade = 0.86 + h * 0.20;
        accentMix = clamp01((1 - drift) * 0.45);
      } else if (kind === 'volcanic-rock') {
        bumpStrength = 4.2;
        const crag = fbmTileable2D(u * 6, v * 6, 6, seed, 4);
        const crack = Math.abs(fbmTileable2D((u + 0.17) * 8, (v + 0.41) * 8, 8, seed + 131, 3) - 0.5);
        const magma = smoothstep(0.06, 0.015, crack);
        h = crag * (1 - magma * 0.65);
        ao = 0.42 + 0.58 * crag;
        rough = clamp01(0.84 - magma * 0.45);
        metal = 0.06;
        shade = 0.55 + h * 0.42 + magma * 0.55;
        accentMix = clamp01(magma * 0.92);
      } else if (kind === 'terracotta-clay') {
        bumpStrength = 2.9;
        const mold = fbmTileable2D(u * 5, v * 5, 5, seed + 43, 4);
        const pores = worleyTileable2D(u * 18, v * 18, 18, seed + 251);
        const pit = smoothstep(0.08, 0.22, pores.f1);
        const grain = valueNoiseTileable2D(u * 32, v * 32, 32, seed + 509);
        h = mold * 0.58 + pit * 0.24 + grain * 0.18;
        ao = clamp01(0.56 + pit * 0.26 + mold * 0.18);
        rough = clamp01(0.82 + (1 - pit) * 0.12 + (grain - 0.5) * 0.08);
        metal = 0.02;
        shade = 0.78 + h * 0.34;
        accentMix = clamp01((1 - mold) * 0.45 + (1 - pit) * 0.35);
      } else if (kind === 'ceramic-mosaic') {
        bumpStrength = 3.5;
        const tiles = 8;
        const row = Math.floor(v * tiles);
        const rv = v * tiles - row;
        const ux = u * tiles + (row & 1 ? 0.5 : 0);
        const col = wrapMod(Math.floor(ux), tiles);
        const ru = ux - Math.floor(ux);
        const grout = smoothstep(0.025, 0.095, Math.min(ru, 1 - ru, rv, 1 - rv));
        const tileId = hash2D(col, row, seed + 89);
        const glaze = fbmTileable2D(u * 16, v * 16, 16, seed + 307, 3);
        h = grout * (0.64 + tileId * 0.16 + glaze * 0.2);
        ao = 0.36 + 0.64 * grout;
        rough = clamp01(0.88 - grout * 0.64 + (glaze - 0.5) * 0.12);
        metal = 0.06;
        shade = 0.66 + grout * 0.36 + (tileId - 0.5) * 0.18;
        accentMix = clamp01(grout > 0.5 ? tileId : 0.15);
      } else if (kind === 'riveted-brass') {
        bumpStrength = 3.7;
        const tiles = 4;
        const row = Math.floor(v * tiles);
        const ux = u * tiles + (row & 1 ? 0.5 : 0);
        const col = wrapMod(Math.floor(ux), tiles);
        const su = ux - Math.floor(ux);
        const sv = v * tiles - row;
        const bevel = smoothstep(0.015, 0.065, Math.min(su, 1 - su, sv, 1 - sv));
        const rDist = Math.hypot(Math.min(su, 1 - su) - 0.11, Math.min(sv, 1 - sv) - 0.11);
        const rivetDome = (1 - smoothstep(0.018, 0.045, rDist)) * 0.36;
        const brush = valueNoiseTileable2D(u * 12, v * 48, 48, seed + 163);
        const patina = fbmTileable2D(u * 6, v * 6, 6, seed + 409, 3);
        const plateTone = (hash2D(col, row, seed + 23) - 0.5) * 0.14;
        h = bevel * (0.58 + brush * 0.12) + rivetDome;
        ao = clamp01(0.45 + bevel * 0.5 + rivetDome * 0.2);
        rough = clamp01(0.24 + (1 - bevel) * 0.42 + patina * 0.18);
        metal = clamp01(0.88 - (1 - bevel) * 0.38 - patina * 0.1);
        shade = (0.82 + plateTone + brush * 0.16) * (0.64 + 0.36 * bevel) + rivetDome * 0.3;
        accentMix = clamp01(bevel * (0.45 + brush * 0.25) + rivetDome * 0.8);
      } else if (kind === 'woven-textile') {
        bumpStrength = 3.2;
        const threads = 16;
        const tx = Math.floor(u * threads);
        const ty = Math.floor(v * threads);
        const fx = u * threads - tx;
        const fy = v * threads - ty;
        const over = ((tx + ty) & 1) === 0;
        const arch = over
          ? Math.sin(fx * Math.PI) * 0.72 + Math.sin(fy * Math.PI) * 0.28
          : Math.sin(fy * Math.PI) * 0.72 + Math.sin(fx * Math.PI) * 0.28;
        const fiber = fbmTileable2D(u * 24, v * 24, 24, seed + 179, 3);
        h = arch * 0.74 + fiber * 0.26;
        ao = clamp01(0.5 + arch * 0.48);
        rough = clamp01(0.86 + (1 - arch) * 0.1 + (fiber - 0.5) * 0.06);
        metal = 0.01;
        shade = 0.76 + h * 0.32;
        accentMix = clamp01((over ? 0.2 : 0.65) + (fiber - 0.5) * 0.25);
      } else if (kind === 'drafting-grid') {
        bumpStrength = 2.2;
        const major = 4;
        const minor = 16;
        const mx = Math.min((u * major) % 1, 1 - ((u * major) % 1));
        const my = Math.min((v * major) % 1, 1 - ((v * major) % 1));
        const nx = Math.min((u * minor) % 1, 1 - ((u * minor) % 1));
        const ny = Math.min((v * minor) % 1, 1 - ((v * minor) % 1));
        const majLine = 1 - smoothstep(0.008, 0.022, Math.min(mx, my));
        const minLine = (1 - smoothstep(0.014, 0.042, Math.min(nx, ny))) * 0.45;
        const line = Math.max(majLine, minLine);
        const paper = fbmTileable2D(u * 8, v * 8, 8, seed + 61, 4);
        h = paper * 0.62 + line * 0.38;
        ao = 0.84 + paper * 0.16;
        rough = clamp01(0.84 - line * 0.24 + (paper - 0.5) * 0.08);
        metal = 0.02;
        shade = 0.84 + paper * 0.22;
        accentMix = clamp01(line * 0.82);
      } else {
        bumpStrength = 3.0;
        const cells = worleyTileable2D(u * 10, v * 10, 10, seed + 809);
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
    const ym = wrapMod(y - 1, size) * size;
    const yp = wrapMod(y + 1, size) * size;
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const xm = wrapMod(x - 1, size);
      const xp = wrapMod(x + 1, size);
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
    map: makeDataTexture(albedo, size, repeat, true, nearestFilter),
    normalMap: makeDataTexture(normals, size, repeat, false, nearestFilter),
    ormMap: makeDataTexture(orm, size, repeat, false, nearestFilter),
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
  const defaults = DEFAULT_COLORS[canonical];
  const colorHex = opts?.colorHex ?? defaults.base;
  const accentHex = opts?.accentHex ?? defaults.accent;
  const repeat = Math.max(0.125, opts?.repeat ?? 1);
  const resolution = Math.max(64, Math.min(1024, Math.trunc(opts?.resolution ?? 256)));
  const seed = Math.trunc(opts?.seed ?? 1337);
  const normalScale = opts?.normalScale ?? 1.0;
  const nearestFilter = Boolean(opts?.nearestFilter);

  const cacheKey = `${canonical}|${colorHex}|${accentHex}|${repeat}|${resolution}|${seed}|${nearestFilter ? 1 : 0}`;
  let texSet = pbrTextureCache.get(cacheKey);
  if (!texSet) {
    texSet = synthesizeTextureSet(canonical, colorHex, accentHex, repeat, resolution, seed, nearestFilter);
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
