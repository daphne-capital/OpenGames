import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedObject3D } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadBinaryAsset } from '../assets/asset-loader.ts';
import type { DocumentLike } from '../assets/deferred-stream.ts';
import { disposeObject3D } from './kit3d.ts';

export interface LoadNormalizedGlbOptions {
  readonly targetSize?: number;
  readonly pivot?: 'bottom' | 'center';
  readonly castShadow?: boolean;
  readonly receiveShadow?: boolean;
  readonly anisotropy?: number;
  readonly doc?: DocumentLike | null;
}

export interface HitFlashBinding {
  setHitFlash(mix: number, hex?: number): void;
}

export class GlbInstanceGroup extends THREE.Group implements HitFlashBinding {
  private readonly flashBindings: readonly {
    readonly mat: THREE.MeshStandardMaterial;
    readonly baseEmissive: THREE.Color;
    readonly baseIntensity: number;
  }[];
  private readonly flashScratch = new THREE.Color();

  constructor(
    bindings: readonly {
      readonly mat: THREE.MeshStandardMaterial;
      readonly baseEmissive: THREE.Color;
      readonly baseIntensity: number;
    }[]
  ) {
    super();
    this.flashBindings = bindings;
  }

  setHitFlash(mix: number, hex = 0xffffff): void {
    const t = Math.max(0, Math.min(1, mix));
    if (t <= 0.001) {
      for (const b of this.flashBindings) {
        b.mat.emissive.copy(b.baseEmissive);
        b.mat.emissiveIntensity = b.baseIntensity;
      }
      return;
    }
    this.flashScratch.setHex(hex);
    for (const b of this.flashBindings) {
      b.mat.emissive.copy(b.baseEmissive).lerp(this.flashScratch, t);
      b.mat.emissiveIntensity = b.baseIntensity + t * 2.15;
    }
  }
}

export interface NormalizedGlbAsset {
  readonly template: THREE.Group;
  readonly animations: readonly THREE.AnimationClip[];
  readonly bounds: THREE.Box3;
  readonly size: THREE.Vector3;
  readonly scaleFactor: number;
  instantiate(): GlbInstanceGroup;
  dispose(): void;
}

const SRGB_TEXTURE_SLOTS = ['map', 'emissiveMap'] as const;
const LINEAR_TEXTURE_SLOTS = ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap', 'alphaMap'] as const;

function extractBasePath(idOrUrl: string): string {
  if (idOrUrl.startsWith('data:')) return '';
  const clean = idOrUrl.split('?')[0] ?? idOrUrl;
  const slash = clean.lastIndexOf('/');
  return slash >= 0 ? clean.slice(0, slash + 1) : '';
}

function configureMaterialTextures(mat: THREE.Material, anisotropy: number): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const slot of SRGB_TEXTURE_SLOTS) {
    const tex = rec[slot];
    if (tex instanceof THREE.Texture) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
    }
  }
  for (const slot of LINEAR_TEXTURE_SLOTS) {
    const tex = rec[slot];
    if (tex instanceof THREE.Texture) {
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = anisotropy;
    }
  }
}

function parseGlbBuffer(loader: GLTFLoader, ab: ArrayBuffer, basePath: string): Promise<GLTF> {
  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(
      ab,
      basePath,
      (gltf) => resolve(gltf),
      (err) => {
        const msg = err instanceof Error ? err.message : String(err);
        reject(new Error(`GLTFLoader failed to parse binary asset: ${msg}`));
      }
    );
  });
}

/**
 * Progressive single-file & dev HTTP `.glb` / `.glb.gz` loader:
 * - Streams & decompresses gzip via `loadBinaryAsset` (`DecompressionStream('gzip')`).
 * - Parses via `GLTFLoader.parse`, centers X/Z, snaps `min.y = 0` (`'bottom'`) or `'center'`,
 *   and normalizes maximum bounding dimension to `targetSize` (default `1.0` meter).
 * - `.instantiate()` deep-clones the hierarchy with independent `MeshStandardMaterial` hit-flash bindings.
 */
export async function loadNormalizedGlb(
  idOrUrl: string,
  opts?: LoadNormalizedGlbOptions
): Promise<NormalizedGlbAsset> {
  const targetSize = Math.max(1e-4, opts?.targetSize ?? 1.0);
  const pivot = opts?.pivot ?? 'bottom';
  const castShadow = opts?.castShadow ?? true;
  const receiveShadow = opts?.receiveShadow ?? true;
  const anisotropy = Math.max(1, opts?.anisotropy ?? 16);

  const bytes = await loadBinaryAsset(idOrUrl, opts?.doc);
  const ab: ArrayBuffer =
    bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? bytes.buffer
      : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

  const loader = new GLTFLoader();
  const gltf = await parseGlbBuffer(loader, ab, extractBasePath(idOrUrl));
  const modelRoot = gltf.scene;

  modelRoot.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = receiveShadow;
      if (obj.geometry instanceof THREE.BufferGeometry) {
        obj.geometry.userData['sharedAsset'] = true;
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m instanceof THREE.Material) {
          configureMaterialTextures(m, anisotropy);
          for (const val of Object.values(m)) {
            if (val instanceof THREE.Texture) {
              val.userData['sharedAsset'] = true;
            }
          }
        }
      }
    }
  });

  modelRoot.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(modelRoot);
  if (rawBox.isEmpty()) {
    rawBox.set(new THREE.Vector3(-0.5, -0.5, -0.5), new THREE.Vector3(0.5, 0.5, 0.5));
  }

  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  const maxDim = Math.max(1e-6, rawSize.x, rawSize.y, rawSize.z);
  const scaleFactor = targetSize / maxDim;

  modelRoot.scale.multiplyScalar(scaleFactor);
  const offsetY = pivot === 'center' ? -rawCenter.y * scaleFactor : -rawBox.min.y * scaleFactor;
  modelRoot.position.set(-rawCenter.x * scaleFactor, offsetY, -rawCenter.z * scaleFactor);

  const template = new THREE.Group();
  template.name = `glb:${idOrUrl}`;
  template.userData['isGlbAsset'] = true;
  template.add(modelRoot);
  template.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(template);
  const size = bounds.getSize(new THREE.Vector3());
  const animations: readonly THREE.AnimationClip[] = gltf.animations ?? [];

  return {
    template,
    animations,
    bounds,
    size,
    scaleFactor,
    instantiate(): GlbInstanceGroup {
      const clonedRoot = cloneSkinnedObject3D(template);
      const matClones = new Map<THREE.Material, THREE.Material>();
      const bindings: {
        readonly mat: THREE.MeshStandardMaterial;
        readonly baseEmissive: THREE.Color;
        readonly baseIntensity: number;
      }[] = [];

      const cloneMat = (src: THREE.Material): THREE.Material => {
        const existing = matClones.get(src);
        if (existing) return existing;
        const copy = src.clone();
        matClones.set(src, copy);
        if (copy instanceof THREE.MeshStandardMaterial) {
          bindings.push({
            mat: copy,
            baseEmissive: copy.emissive.clone(),
            baseIntensity: copy.emissiveIntensity,
          });
        }
        return copy;
      };

      clonedRoot.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map((m) => (m instanceof THREE.Material ? cloneMat(m) : m));
          } else if (obj.material instanceof THREE.Material) {
            obj.material = cloneMat(obj.material);
          }
        }
      });

      const group = new GlbInstanceGroup(bindings);
      group.name = template.name;
      group.userData['isGlbAsset'] = true;
      while (clonedRoot.children.length > 0) {
        const child = clonedRoot.children[0];
        if (!child) break;
        group.add(child);
      }
      return group;
    },
    dispose(): void {
      disposeObject3D(template, { includeShared: true });
    },
  };
}

/**
 * Binds independent hit-flash control onto any procedural multi-part `THREE.Object3D` hierarchy
 * by snapshotting baseline `MeshStandardMaterial` emissive colors.
 */
export function createHitFlashBinder(root: THREE.Object3D): HitFlashBinding {
  const seen = new Set<THREE.MeshStandardMaterial>();
  const bindings: {
    readonly mat: THREE.MeshStandardMaterial;
    readonly baseEmissive: THREE.Color;
    readonly baseIntensity: number;
  }[] = [];

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial && !seen.has(m)) {
          seen.add(m);
          bindings.push({
            mat: m,
            baseEmissive: m.emissive.clone(),
            baseIntensity: m.emissiveIntensity,
          });
        }
      }
    }
  });

  const scratch = new THREE.Color();
  return {
    setHitFlash(mix: number, hex = 0xffffff): void {
      const t = Math.max(0, Math.min(1, mix));
      if (t <= 0.001) {
        for (const b of bindings) {
          b.mat.emissive.copy(b.baseEmissive);
          b.mat.emissiveIntensity = b.baseIntensity;
        }
        return;
      }
      scratch.setHex(hex);
      for (const b of bindings) {
        b.mat.emissive.copy(b.baseEmissive).lerp(scratch, t);
        b.mat.emissiveIntensity = b.baseIntensity + t * 2.0;
      }
    },
  };
}
