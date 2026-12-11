import * as THREE from 'three';
import { loadImageAsset } from '../assets/asset-loader.ts';
import type { ArtPbrGroundKind } from '../core/art-recipes.ts';
import { clampByte } from '../core/math.ts';
import { wrapMod } from '../core/noise.ts';
import { DEFAULT_PBR_COLORS, evaluatePbrSample } from './materials3d-kinds.ts';

export type ProceduralPbrKind = ArtPbrGroundKind;

export const PROCEDURAL_PBR_KINDS: readonly ProceduralPbrKind[] = [
  'panel-armor', 'weathered-basalt', 'verdant-terrain', 'brushed-alloy',
  'energy-shield', 'wood-planks', 'stone-masonry', 'snow-ice',
  'volcanic-rock', 'terracotta-clay', 'ceramic-mosaic', 'riveted-brass',
  'woven-textile', 'drafting-grid', 'voxel-grid', 'concrete-slabs',
  'porcelain-tile', 'fresco-plaster', 'circuit-trace',
  'sand-zen-rake', 'marble-vein', 'copper-plate',
  'jade-carving', 'greek-terracotta', 'runestone-slate',
  'bamboo-tatami', 'lava-basalt', 'coral-reef',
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

function normalizeKind(kind: ProceduralPbrKind): ProceduralPbrKind {
  const c = kind.trim();
  return c in DEFAULT_PBR_COLORS ? (c as ProceduralPbrKind) : 'panel-armor';
}

function makeDataTexture(
  data: Uint8Array<ArrayBuffer>, size: number, repeat: number, srgb: boolean, nearestFilter: boolean,
): THREE.DataTexture {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = nearestFilter ? 1 : 16;
  tex.generateMipmaps = !nearestFilter;
  tex.minFilter = nearestFilter ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter;
  tex.magFilter = nearestFilter ? THREE.NearestFilter : THREE.LinearFilter;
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
      const s = evaluatePbrSample(kind, u, v, seed);
      bumpStrength = s.bumpStrength;
      heights[idx] = s.h;

      pixCol.copy(baseCol).lerp(accCol, s.accentMix).multiplyScalar(s.shade);
      albedo[o] = clampByte(pixCol.r * 255);
      albedo[o + 1] = clampByte(pixCol.g * 255);
      albedo[o + 2] = clampByte(pixCol.b * 255);
      albedo[o + 3] = 255;

      orm[o] = clampByte(s.ao * 255);
      orm[o + 1] = clampByte(s.rough * 255);
      orm[o + 2] = clampByte(s.metal * 255);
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
      ].join('\n'),
    );
  };
}

export function bakeProceduralPbrMaterial(
  kind: ProceduralPbrKind,
  opts?: ProceduralPbrOptions,
): THREE.MeshStandardMaterial {
  const canonical = normalizeKind(kind);
  const defaults = DEFAULT_PBR_COLORS[canonical];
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
