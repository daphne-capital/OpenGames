/**
 * Single-draw-call-per-submesh instanced batcher for rendering 50-500+ copies of a NormalizedGlbAsset.
 */

import * as THREE from 'three';
import type { NormalizedGlbAsset } from './gltf3d.ts';

export interface InstancedGlbBatch {
  readonly group: THREE.Group;
  readonly capacity: number;
  readonly activeCount: number;
  beginFrame(): void;
  push(
    x: number,
    y: number,
    z: number,
    rotX?: number,
    rotY?: number,
    rotZ?: number,
    scale?: number,
    tintHex?: number,
  ): number;
  commit(): void;
  dispose(): void;
}

interface SubMeshEntry {
  readonly instanced: THREE.InstancedMesh;
  readonly localMatrix: THREE.Matrix4;
  readonly clonedMat: THREE.Material | THREE.Material[];
}

export function createInstancedGlbBatch(asset: NormalizedGlbAsset, maxInstances = 256): InstancedGlbBatch {
  const capacity = Math.max(1, Math.trunc(maxInstances));
  const group = new THREE.Group();
  group.name = `instanced:${asset.template.name}`;
  group.userData['isGlbAsset'] = true;

  asset.template.updateMatrixWorld(true);
  const rootInv = asset.template.matrixWorld.clone().invert();
  const entries: SubMeshEntry[] = [];

  asset.template.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !(obj.geometry instanceof THREE.BufferGeometry)) return;
    const localMatrix = new THREE.Matrix4().multiplyMatrices(rootInv, obj.matrixWorld);
    const clonedMat = Array.isArray(obj.material)
      ? obj.material.map((m) => m.clone())
      : obj.material.clone();
    const inst = new THREE.InstancedMesh(obj.geometry, clonedMat, capacity);
    inst.castShadow = obj.castShadow;
    inst.receiveShadow = obj.receiveShadow;
    inst.frustumCulled = false;
    inst.count = 0;
    inst.userData['isGlbAsset'] = true;
    group.add(inst);
    entries.push({ instanced: inst, localMatrix, clonedMat });
  });

  const pos = new THREE.Vector3();
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const instMat = new THREE.Matrix4();
  const composed = new THREE.Matrix4();
  const colorScratch = new THREE.Color();

  let count = 0;
  let dirtyColor = false;

  return {
    group,
    capacity,
    get activeCount(): number {
      return count;
    },
    beginFrame(): void {
      count = 0;
      dirtyColor = false;
    },
    push(x, y, z, rotX = 0, rotY = 0, rotZ = 0, scale = 1, tintHex): number {
      if (count >= capacity) return -1;
      const idx = count++;
      pos.set(x, y, z);
      euler.set(rotX, rotY, rotZ);
      quat.setFromEuler(euler);
      scl.setScalar(scale);
      instMat.compose(pos, quat, scl);
      if (tintHex !== undefined) {
        colorScratch.setHex(tintHex);
        dirtyColor = true;
      }
      for (const e of entries) {
        composed.multiplyMatrices(instMat, e.localMatrix);
        e.instanced.setMatrixAt(idx, composed);
        if (tintHex !== undefined) e.instanced.setColorAt(idx, colorScratch);
      }
      return idx;
    },
    commit(): void {
      for (const e of entries) {
        e.instanced.count = count;
        e.instanced.instanceMatrix.needsUpdate = true;
        if (dirtyColor && e.instanced.instanceColor) {
          e.instanced.instanceColor.needsUpdate = true;
        }
      }
    },
    dispose(): void {
      group.removeFromParent();
      for (const e of entries) {
        e.instanced.dispose();
        const mats = Array.isArray(e.clonedMat) ? e.clonedMat : [e.clonedMat];
        for (const m of mats) m.dispose();
      }
      entries.length = 0;
    },
  };
}
