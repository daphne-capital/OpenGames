/**
 * Deterministic 3D Collision, Sphere-AABB Resolution, Raycast, and Heightfield3D Physics.
 * Pure TypeScript — zero Three.js runtime coupling so headless Node simulation runs cleanly.
 */

import { clamp, normalizeSafe3D } from '../core/math.ts';
import { Heightfield3D, type Heightfield3DOptions } from './heightfield3d.ts';

export { Heightfield3D, type Heightfield3DOptions };

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type Sphere3D =
  | { readonly x: number; readonly y: number; readonly z: number; readonly r: number; readonly radius?: undefined }
  | { readonly x: number; readonly y: number; readonly z: number; readonly radius: number; readonly r?: undefined }
  | { readonly x: number; readonly y: number; readonly z: number; readonly r: number; readonly radius: number };

export interface AABB3D {
  readonly minX: number;
  readonly minY: number;
  readonly minZ: number;
  readonly maxX: number;
  readonly maxY: number;
  readonly maxZ: number;
}

export interface SphereAABBResolution3D {
  readonly collided: boolean;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly normalX: number;
  readonly normalY: number;
  readonly normalZ: number;
  readonly penetration: number;
}

export interface RaycastHit3D {
  readonly distance: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly normalX: number;
  readonly normalY: number;
  readonly normalZ: number;
}

function sphereRadius(s: Sphere3D): number {
  const val = s.r ?? s.radius ?? 0;
  return val > 0 ? val : 0;
}

export function overlapSphere3D(a: Sphere3D, b: Sphere3D): boolean {
  const r = sphereRadius(a) + sphereRadius(b);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  return dx * dx + dy * dy + dz * dz <= r * r;
}

export function overlapAABB3D(a: AABB3D, b: AABB3D): boolean {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minY < b.maxY &&
    a.maxY > b.minY &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  );
}

export function overlapSphereAABB3D(sphere: Sphere3D, box: AABB3D): boolean {
  const r = sphereRadius(sphere);
  const cx = clamp(sphere.x, box.minX, box.maxX);
  const cy = clamp(sphere.y, box.minY, box.maxY);
  const cz = clamp(sphere.z, box.minZ, box.maxZ);
  const dx = sphere.x - cx;
  const dy = sphere.y - cy;
  const dz = sphere.z - cz;
  return dx * dx + dy * dy + dz * dz <= r * r;
}

export function resolveSphereAABB3D(sphere: Sphere3D, box: AABB3D): SphereAABBResolution3D {
  const r = sphereRadius(sphere);
  const cx = clamp(sphere.x, box.minX, box.maxX);
  const cy = clamp(sphere.y, box.minY, box.maxY);
  const cz = clamp(sphere.z, box.minZ, box.maxZ);
  const dx = sphere.x - cx;
  const dy = sphere.y - cy;
  const dz = sphere.z - cz;
  const distSq = dx * dx + dy * dy + dz * dz;

  if (distSq > r * r) {
    return {
      collided: false,
      x: sphere.x,
      y: sphere.y,
      z: sphere.z,
      normalX: 0,
      normalY: 0,
      normalZ: 0,
      penetration: 0,
    };
  }

  const n = normalizeSafe3D(dx, dy, dz);
  if (n.len > 0) {
    const penetration = r - n.len;
    return {
      collided: true,
      x: cx + n.x * r,
      y: cy + n.y * r,
      z: cz + n.z * r,
      normalX: n.x,
      normalY: n.y,
      normalZ: n.z,
      penetration,
    };
  }

  const dMinX = sphere.x - box.minX;
  const dMaxX = box.maxX - sphere.x;
  const dMinY = sphere.y - box.minY;
  const dMaxY = box.maxY - sphere.y;
  const dMinZ = sphere.z - box.minZ;
  const dMaxZ = box.maxZ - sphere.z;
  const minFace = Math.min(dMinX, dMaxX, dMinY, dMaxY, dMinZ, dMaxZ);

  if (minFace === dMinX) {
    return { collided: true, x: box.minX - r, y: sphere.y, z: sphere.z, normalX: -1, normalY: 0, normalZ: 0, penetration: dMinX + r };
  }
  if (minFace === dMaxX) {
    return { collided: true, x: box.maxX + r, y: sphere.y, z: sphere.z, normalX: 1, normalY: 0, normalZ: 0, penetration: dMaxX + r };
  }
  if (minFace === dMaxY) {
    return { collided: true, x: sphere.x, y: box.maxY + r, z: sphere.z, normalX: 0, normalY: 1, normalZ: 0, penetration: dMaxY + r };
  }
  if (minFace === dMinY) {
    return { collided: true, x: sphere.x, y: box.minY - r, z: sphere.z, normalX: 0, normalY: -1, normalZ: 0, penetration: dMinY + r };
  }
  if (minFace === dMinZ) {
    return { collided: true, x: sphere.x, y: sphere.y, z: box.minZ - r, normalX: 0, normalY: 0, normalZ: -1, penetration: dMinZ + r };
  }
  return { collided: true, x: sphere.x, y: sphere.y, z: box.maxZ + r, normalX: 0, normalY: 0, normalZ: 1, penetration: dMaxZ + r };
}

export function raycastSphere3D(
  origin: Vec3,
  dir: Vec3,
  sphere: Sphere3D,
  maxDist = Number.POSITIVE_INFINITY,
): RaycastHit3D | null {
  if (maxDist <= 0) return null;
  const d = normalizeSafe3D(dir.x, dir.y, dir.z);
  if (d.len === 0) return null;

  const r = sphereRadius(sphere);
  const ocX = origin.x - sphere.x;
  const ocY = origin.y - sphere.y;
  const ocZ = origin.z - sphere.z;
  const b = ocX * d.x + ocY * d.y + ocZ * d.z;
  const c = ocX * ocX + ocY * ocY + ocZ * ocZ - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  let t = -b - sqrtDisc;
  if (t < 0) t = -b + sqrtDisc;
  if (t < 0 || t > maxDist) return null;

  const hitX = origin.x + d.x * t;
  const hitY = origin.y + d.y * t;
  const hitZ = origin.z + d.z * t;
  const n = normalizeSafe3D(hitX - sphere.x, hitY - sphere.y, hitZ - sphere.z);
  return {
    distance: t,
    x: hitX,
    y: hitY,
    z: hitZ,
    normalX: n.len > 0 ? n.x : -d.x,
    normalY: n.len > 0 ? n.y : -d.y,
    normalZ: n.len > 0 ? n.z : -d.z,
  };
}

export interface Capsule3D {
  readonly ax: number;
  readonly ay: number;
  readonly az: number;
  readonly bx: number;
  readonly by: number;
  readonly bz: number;
  readonly radius: number;
}

export function overlapCapsuleSphere3D(capsule: Capsule3D, sphere: Sphere3D): boolean {
  const abx = capsule.bx - capsule.ax;
  const aby = capsule.by - capsule.ay;
  const abz = capsule.bz - capsule.az;
  const abLenSq = abx * abx + aby * aby + abz * abz;
  let t = 0;
  if (abLenSq > 1e-12) {
    t = clamp(
      ((sphere.x - capsule.ax) * abx + (sphere.y - capsule.ay) * aby + (sphere.z - capsule.az) * abz) / abLenSq,
      0,
      1,
    );
  }
  const cx = capsule.ax + abx * t;
  const cy = capsule.ay + aby * t;
  const cz = capsule.az + abz * t;
  const dx = sphere.x - cx;
  const dy = sphere.y - cy;
  const dz = sphere.z - cz;
  const r = Math.max(0, capsule.radius) + sphereRadius(sphere);
  return dx * dx + dy * dy + dz * dz <= r * r;
}

export function raycastAABB3D(
  origin: Vec3,
  dir: Vec3,
  box: AABB3D,
  maxDist = Number.POSITIVE_INFINITY,
): RaycastHit3D | null {
  if (maxDist <= 0) return null;
  const d = normalizeSafe3D(dir.x, dir.y, dir.z);
  if (d.len === 0) return null;

  let tMin = 0;
  let tMax = maxDist;
  let nx = 0;
  let ny = 0;
  let nz = 0;

  const axes: readonly [number, number, number, number, number, number, number][] = [
    [origin.x, d.x, box.minX, box.maxX, 1, 0, 0],
    [origin.y, d.y, box.minY, box.maxY, 0, 1, 0],
    [origin.z, d.z, box.minZ, box.maxZ, 0, 0, 1],
  ];

  for (const [o, dv, bMin, bMax, ax, ay, az] of axes) {
    if (Math.abs(dv) < 1e-9) {
      if (o < bMin || o > bMax) return null;
      continue;
    }
    const inv = 1 / dv;
    let t1 = (bMin - o) * inv;
    let t2 = (bMax - o) * inv;
    let sign = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      nx = ax * sign;
      ny = ay * sign;
      nz = az * sign;
    }
    if (t2 < tMax) tMax = t2;
    if (tMin > tMax) return null;
  }

  return {
    distance: tMin,
    x: origin.x + d.x * tMin,
    y: origin.y + d.y * tMin,
    z: origin.z + d.z * tMin,
    normalX: nx || -d.x,
    normalY: ny || -d.y,
    normalZ: nz || -d.z,
  };
}

export function raycastPlaneY(
  origin: Vec3,
  dir: Vec3,
  planeY = 0,
  maxDist = Number.POSITIVE_INFINITY,
): RaycastHit3D | null {
  if (maxDist <= 0) return null;
  const d = normalizeSafe3D(dir.x, dir.y, dir.z);
  if (d.len === 0 || Math.abs(d.y) < 1e-9) return null;

  const t = (planeY - origin.y) / d.y;
  if (t < 0 || t > maxDist) return null;

  return {
    distance: t,
    x: origin.x + d.x * t,
    y: planeY,
    z: origin.z + d.z * t,
    normalX: 0,
    normalY: origin.y >= planeY ? 1 : -1,
    normalZ: 0,
  };
}
