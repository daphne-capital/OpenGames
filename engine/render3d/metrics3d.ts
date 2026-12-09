import * as THREE from 'three';
import type { VisualMetrics } from '../core/types.ts';
import type { ActiveBloomSettings3D } from './post3d.ts';
import { PRESET_RIG_NAME } from './presets3d.ts';

export interface SceneMetricsOptions3D {
  readonly heroObject?: THREE.Object3D | null;
  readonly renderedTriangles?: number;
  readonly bloom?: ActiveBloomSettings3D;
}

const TEXTURE_SLOTS = [
  'map', 'normalMap', 'roughnessMap', 'metalnessMap',
  'aoMap', 'emissiveMap', 'envMap', 'bumpMap', 'alphaMap',
] as const;

const BASIC_PRIMITIVE_TYPES = new Set([
  'BoxGeometry', 'SphereGeometry', 'CylinderGeometry', 'ConeGeometry',
]);

const EXTENDED_PRIMITIVE_TYPES = new Set([
  'BoxGeometry', 'SphereGeometry', 'CylinderGeometry', 'ConeGeometry',
  'CapsuleGeometry', 'OctahedronGeometry', 'TorusGeometry',
]);

function isVfxNode(obj: THREE.Object3D): boolean {
  return obj.userData['isVfx'] === true || obj.userData['isParticle'] === true;
}

function isEnvironmentOrSkyNode(obj: THREE.Object3D): boolean {
  return (
    obj.name === PRESET_RIG_NAME ||
    obj.userData['isEnvironment'] === true ||
    obj.userData['isSky'] === true
  );
}

function isActorTaggedNode(obj: THREE.Object3D): boolean {
  return (
    obj.userData['isActor'] === true ||
    obj.userData['entityId'] === 'player' ||
    obj.userData['tag'] === 'player' ||
    obj.userData['tag'] === 'enemy'
  );
}

function countVisibleNonVfxMeshes(root: THREE.Object3D): number {
  let total = 0;
  const walk = (node: THREE.Object3D): void => {
    if (!node.visible || isVfxNode(node) || isEnvironmentOrSkyNode(node)) return;
    if (node instanceof THREE.Mesh) total += 1;
    for (const child of node.children) walk(child);
  };
  walk(root);
  return total;
}

function projectHeroScreenSize(
  hero: THREE.Object3D,
  camera: THREE.Camera,
  width: number,
  height: number
): { readonly widthPx: number; readonly heightPx: number; readonly sizePx: number } {
  const heroBox = new THREE.Box3();
  const meshBox = new THREE.Box3();
  const expandWalk = (node: THREE.Object3D): void => {
    if (!node.visible || isVfxNode(node)) return;
    if (node instanceof THREE.Mesh) {
      node.geometry.computeBoundingBox();
      if (node.geometry.boundingBox) {
        meshBox.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld);
        heroBox.union(meshBox);
      }
    }
    for (const child of node.children) expandWalk(child);
  };
  expandWalk(hero);

  if (heroBox.isEmpty()) return { widthPx: 0, heightPx: 0, sizePx: 0 };

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let anyInFront = false;

  const corner = new THREE.Vector3();
  const viewPt = new THREE.Vector3();
  const xs = [heroBox.min.x, heroBox.max.x] as const;
  const ys = [heroBox.min.y, heroBox.max.y] as const;
  const zs = [heroBox.min.z, heroBox.max.z] as const;

  for (const cx of xs) {
    for (const cy of ys) {
      for (const cz of zs) {
        corner.set(cx, cy, cz);
        viewPt.copy(corner).applyMatrix4(camera.matrixWorldInverse);
        if (viewPt.z >= -0.02) continue;
        anyInFront = true;
        corner.project(camera);
        const sx = (corner.x * 0.5 + 0.5) * width;
        const sy = (-corner.y * 0.5 + 0.5) * height;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
      }
    }
  }

  if (!anyInFront) return { widthPx: 0, heightPx: 0, sizePx: 0 };

  const widthPx = Math.max(0, Math.min(width, maxX) - Math.max(0, Math.min(width, minX)));
  const heightPx = Math.max(0, Math.min(height, maxY) - Math.max(0, Math.min(height, minY)));
  return {
    widthPx: +widthPx.toFixed(1),
    heightPx: +heightPx.toFixed(1),
    sizePx: +Math.max(widthPx, heightPx).toFixed(1),
  };
}

/**
 * Pure Three.js scene visual metrics analyzer used during `Stage3D.endFrame()`
 * and headless Node verification tests.
 */
export function computeSceneVisualMetrics3D(
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
  opts?: SceneMetricsOptions3D
): Partial<VisualMetrics> {
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert();

  const uniqueTextures = new Set<THREE.Texture>();
  if (scene.environment instanceof THREE.Texture) uniqueTextures.add(scene.environment);

  const depthBuckets = new Set<string>();
  const meshCountCache = new Map<THREE.Object3D, number>();
  let discoveredHero: THREE.Object3D | null = opts?.heroObject ?? null;
  let debugGridActive = false;
  let litMaterialsOrSubparts = 0;
  let rawPrimitiveActors = 0;
  let fallbackTriangles = 0;

  if (discoveredHero) {
    let cur: THREE.Object3D | null = discoveredHero;
    let ok = false;
    while (cur) {
      if (!cur.visible) { ok = false; break; }
      if (cur === scene) { ok = true; break; }
      cur = cur.parent;
    }
    if (!ok) discoveredHero = null;
  }

  const walk = (
    node: THREE.Object3D,
    topRoot: THREE.Object3D | null,
    actorRoot: THREE.Object3D | null,
    envFlag: boolean,
    vfxFlag: boolean,
    glbFlag: boolean,
    actorTaggedFlag: boolean
  ): void => {
    if (!node.visible) return;
    if (node instanceof THREE.GridHelper || node.type === 'GridHelper') debugGridActive = true;

    const nextTopRoot = topRoot ?? (node !== scene ? node : null);
    const nextEnv = envFlag || isEnvironmentOrSkyNode(node);
    const nextVfx = vfxFlag || isVfxNode(node);
    const nextGlb = glbFlag || node.userData['isGlbAsset'] === true;
    const nodeIsHero =
      discoveredHero === node ||
      (discoveredHero === null && (node.userData['entityId'] === 'player' || node.userData['tag'] === 'player'));
    if (discoveredHero === null && nodeIsHero) discoveredHero = node;

    const thisTaggedActor = isActorTaggedNode(node) || nodeIsHero;
    const nextActorTagged = actorTaggedFlag || thisTaggedActor;
    const nextActorRoot = actorRoot ?? (thisTaggedActor ? node : null);

    if (typeof node.userData['depthLayer'] === 'string') depthBuckets.add(node.userData['depthLayer']);

    if (node instanceof THREE.Mesh) {
      const geo = node.geometry;
      const instCount = node instanceof THREE.InstancedMesh ? Math.max(0, node.count) : 1;
      if (instCount > 0) {
        const triPerInst = geo.index
          ? Math.floor(geo.index.count / 3)
          : Math.floor((geo.attributes['position']?.count ?? 0) / 3);
        fallbackTriangles += triPerInst * instCount;
      }

      if (nextVfx) {
        if (instCount > 0) depthBuckets.add('vfx');
      } else if (!nextEnv) {
        depthBuckets.add('actors');
      }

      const mats = Array.isArray(node.material) ? node.material : [node.material];
      let hasSurfaceMap = false;
      let isLitMaterial = false;

      for (const m of mats) {
        if (!(m instanceof THREE.Material)) continue;
        if (
          m instanceof THREE.MeshStandardMaterial ||
          m instanceof THREE.MeshPhysicalMaterial ||
          m instanceof THREE.MeshPhongMaterial ||
          m instanceof THREE.MeshLambertMaterial
        ) {
          isLitMaterial = true;
        }
        const rec = m as unknown as Record<string, unknown>;
        for (const slot of TEXTURE_SLOTS) {
          const tex = rec[slot];
          if (tex instanceof THREE.Texture) {
            uniqueTextures.add(tex);
            if (slot === 'map' || slot === 'normalMap' || slot === 'roughnessMap' || slot === 'bumpMap') {
              hasSurfaceMap = true;
            }
          }
        }
      }

      const groupRoot = nextActorRoot ?? nextTopRoot ?? node;
      let groupSubMeshes = meshCountCache.get(groupRoot);
      if (groupSubMeshes === undefined) {
        groupSubMeshes = countVisibleNonVfxMeshes(groupRoot);
        meshCountCache.set(groupRoot, groupSubMeshes);
      }

      if (!nextVfx && isLitMaterial && (hasSurfaceMap || groupSubMeshes >= 2 || nextGlb)) {
        litMaterialsOrSubparts += 1;
      }

      if (!nextEnv && !nextVfx && !nextGlb && !hasSurfaceMap && groupSubMeshes < 12) {
        const isBasicPrim =
          BASIC_PRIMITIVE_TYPES.has(geo.type) ||
          geo instanceof THREE.BoxGeometry ||
          geo instanceof THREE.SphereGeometry ||
          geo instanceof THREE.CylinderGeometry ||
          geo instanceof THREE.ConeGeometry;
        const isExtendedPrim = EXTENDED_PRIMITIVE_TYPES.has(geo.type) || isBasicPrim;
        if (isBasicPrim || (nextActorTagged && isExtendedPrim)) {
          rawPrimitiveActors += 1;
        }
      }
    } else if (node instanceof THREE.Points && nextEnv) {
      depthBuckets.add('sky');
    }

    for (const child of node.children) {
      walk(child, nextTopRoot, nextActorRoot, nextEnv, nextVfx, nextGlb, nextActorTagged);
    }
  };

  walk(scene, null, null, false, false, false, false);

  const heroProj = discoveredHero
    ? projectHeroScreenSize(discoveredHero, camera, Math.max(1, width), Math.max(1, height))
    : { widthPx: 0, heightPx: 0, sizePx: 0 };

  const renderedTris = opts?.renderedTriangles ?? 0;

  return {
    backend: '3d',
    heroScreenWidthPx: heroProj.widthPx,
    heroScreenHeightPx: heroProj.heightPx,
    heroScreenSizePx: heroProj.sizePx,
    boundTextures: uniqueTextures.size,
    litMaterialsOrSubparts,
    rawPrimitiveActors,
    depthLayers: Math.max(1, depthBuckets.size),
    trianglesOrInstances: renderedTris > 0 ? renderedTris : fallbackTriangles,
    bloomThreshold: opts?.bloom?.threshold ?? 0.9,
    bloomStrength: opts?.bloom?.strength ?? 0.22,
    debugGridActive,
  };
}
