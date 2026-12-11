/**
 * Extended 3D procedural props, spline ribbon geometry, and damped orbit camera.
 * Pure Three.js + deterministic math: zero DOM globals, safe in Node tests and browsers.
 */

import * as THREE from 'three';
import { clamp } from '../core/math.ts';
import type { Spline3D } from '../core/spline.ts';

export interface ProceduralTree3DOptions {
  readonly height?: number; readonly trunkRadius?: number; readonly canopyRadius?: number; readonly tiers?: number;
  readonly style?: 'pine' | 'broadleaf' | 'stylized'; readonly trunkColor?: number; readonly foliageColor?: number;
  readonly seed?: number; readonly castShadow?: boolean;
}
export interface ProceduralArch3DOptions {
  readonly span?: number; readonly height?: number; readonly thickness?: number; readonly depth?: number;
  readonly segments?: number; readonly color?: number; readonly accentColor?: number;
  readonly keystone?: boolean; readonly castShadow?: boolean;
}
export interface ProceduralCrystal3DOptions {
  readonly count?: number; readonly height?: number; readonly radius?: number; readonly sides?: number;
  readonly color?: number; readonly emissiveColor?: number; readonly emissiveIntensity?: number;
  readonly seed?: number; readonly castShadow?: boolean;
}
export interface OrbitCameraState3D {
  yaw: number; pitch: number; distance: number; targetX: number; targetY: number; targetZ: number;
  desiredYaw?: number; desiredPitch?: number; desiredDistance?: number;
  minPitch?: number; maxPitch?: number; minDistance?: number; maxDistance?: number; damping?: number;
}

const finite = (v: number | undefined, fb: number): number => (v !== undefined && Number.isFinite(v) ? v : fb);

function makePrng(seed: number): () => number {
  let s = (Math.trunc(finite(seed, 1)) ^ 0x9e3779b9) >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

function makeMesh(geo: THREE.BufferGeometry, mat: THREE.Material, name: string, cast: boolean): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.name = name; m.castShadow = cast; m.receiveShadow = true;
  return m;
}

function buildCrystalSpireGeometry(radius: number, height: number, sides: number): THREE.BufferGeometry {
  const sy = height * 0.72, sr = radius * 0.84, tris: number[] = [];
  for (let i = 0; i < sides; i += 1) {
    const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const b0x = c0 * radius, b0z = s0 * radius, b1x = c1 * radius, b1z = s1 * radius;
    const t0x = c0 * sr, t0z = s0 * sr, t1x = c1 * sr, t1z = s1 * sr;
    tris.push(
      b0x, 0, b0z, t0x, sy, t0z, b1x, 0, b1z, b1x, 0, b1z, t0x, sy, t0z, t1x, sy, t1z,
      t0x, sy, t0z, 0, height, 0, t1x, sy, t1z, 0, 0, 0, b0x, 0, b0z, b1x, 0, b1z,
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}

/** Build a multi-part grounded procedural 3D tree (pine, broadleaf, or stylized) with deterministic variation. */
export function buildProceduralTree3D(options?: ProceduralTree3DOptions): THREE.Group {
  const h = clamp(finite(options?.height, 4.2), 0.6, 40), trunkR = clamp(finite(options?.trunkRadius, h * 0.085), 0.04, h * 0.35);
  const canopyR = clamp(finite(options?.canopyRadius, h * 0.36), 0.2, h * 1.1), tiers = clamp(Math.round(finite(options?.tiers, 3)), 2, 6);
  const style = options?.style ?? 'pine', cast = options?.castShadow ?? true, rng = makePrng(finite(options?.seed, 1));
  const group = new THREE.Group(); group.name = 'ProceduralTree3D';
  const trunkMat = new THREE.MeshStandardMaterial({ color: options?.trunkColor ?? 0x6b4423, roughness: 0.9, metalness: 0.04 });
  const trunkH = style === 'pine' ? h * 0.42 : h * 0.56, rootH = trunkH * 0.24;
  const root = makeMesh(new THREE.CylinderGeometry(trunkR * 1.02, trunkR * 1.65, rootH, 7), trunkMat, 'RootFlare', cast);
  const trunk = makeMesh(new THREE.CylinderGeometry(trunkR * 0.54, trunkR * 1.04, trunkH, 7), trunkMat, 'Trunk', cast);
  root.position.y = rootH * 0.5; trunk.position.y = trunkH * 0.5; group.add(root, trunk);

  const baseColor = new THREE.Color(options?.foliageColor ?? (style === 'pine' ? 0x2d6a4f : 0x40916c));
  if (style === 'pine') {
    const startY = trunkH * 0.65, spanY = h - startY;
    for (let i = 0; i < tiers; i += 1) {
      const f = i / Math.max(1, tiers - 1), tierR = canopyR * (1 - f * 0.52) * (0.94 + rng() * 0.12), tierH = (spanY / tiers) * (1.38 - f * 0.16);
      const mat = new THREE.MeshStandardMaterial({ color: baseColor.clone().offsetHSL(0, 0, (f - 0.4) * 0.08), roughness: 0.82, metalness: 0.02, flatShading: true });
      const cone = makeMesh(new THREE.ConeGeometry(tierR, tierH, 7), mat, `CanopyTier${i}`, cast);
      cone.position.y = startY + f * (spanY - tierH * 0.5) + tierH * 0.5;
      cone.rotation.set((rng() - 0.5) * 0.06, rng() * Math.PI * 2, (rng() - 0.5) * 0.06);
      group.add(cone);
    }
  } else {
    const detail = style === 'stylized' ? 0 : 1, lobeCount = tiers + 2;
    for (let i = 0; i < lobeCount; i += 1) {
      const a = i * 2.39996 + rng() * 0.4, isCrown = i === 0;
      const lr = canopyR * (isCrown ? 0.72 : 0.46 + rng() * 0.24), offR = isCrown ? 0 : canopyR * (0.34 + rng() * 0.28);
      const mat = new THREE.MeshStandardMaterial({ color: baseColor.clone().offsetHSL((rng() - 0.5) * 0.03, 0, isCrown ? 0.06 : (rng() - 0.5) * 0.08), roughness: 0.78, metalness: 0.02, flatShading: style === 'stylized' });
      const lobe = makeMesh(new THREE.IcosahedronGeometry(lr, detail), mat, `CanopyLobe${i}`, cast);
      lobe.position.set(Math.cos(a) * offR, trunkH + (isCrown ? canopyR * 0.44 : canopyR * (0.1 + rng() * 0.34)), Math.sin(a) * offR);
      lobe.scale.set(1.06, 0.84 + rng() * 0.18, 1.02); group.add(lobe);
    }
  }
  return group;
}

/** Build a grounded architectural 3D stone/metal arch with twin pillars, plinths, voussoirs, and optional keystone. */
export function buildProceduralArch3D(options?: ProceduralArch3DOptions): THREE.Group {
  const span = clamp(finite(options?.span, 4.0), 0.8, 40), archR = span * 0.5;
  const thick = clamp(finite(options?.thickness, 0.55), 0.1, span * 0.45), depth = clamp(finite(options?.depth, 0.85), 0.1, 20);
  const height = clamp(finite(options?.height, archR + 2.4), archR + thick, 60), pillarH = height - archR;
  const segments = clamp(Math.round(finite(options?.segments, 9)), 5, 25), keystone = options?.keystone !== false, cast = options?.castShadow ?? true;
  const group = new THREE.Group(); group.name = 'ProceduralArch3D';
  const stoneMat = new THREE.MeshStandardMaterial({ color: options?.color ?? 0x94a3b8, roughness: 0.84, metalness: 0.08 });
  const accentMat = new THREE.MeshStandardMaterial({ color: options?.accentColor ?? 0x64748b, roughness: 0.68, metalness: 0.16 });
  const plinthH = Math.min(pillarH * 0.25, thick * 0.55), capH = Math.min(pillarH * 0.18, thick * 0.38);

  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'Left' : 'Right', px = side * archR;
    const plinth = makeMesh(new THREE.BoxGeometry(thick * 1.32, plinthH, depth * 1.24), accentMat, `${tag}Plinth`, cast);
    const pillar = makeMesh(new THREE.BoxGeometry(thick, pillarH, depth), stoneMat, `${tag}Pillar`, cast);
    const cap = makeMesh(new THREE.BoxGeometry(thick * 1.24, capH, depth * 1.18), accentMat, `${tag}Capital`, cast);
    plinth.position.set(px, plinthH * 0.5, 0); pillar.position.set(px, pillarH * 0.5, 0); cap.position.set(px, pillarH - capH * 0.5, 0);
    group.add(plinth, pillar, cap);
  }
  const midIdx = Math.floor(segments / 2), arcChord = ((Math.PI * archR) / segments) * 1.08;
  for (let i = 0; i < segments; i += 1) {
    const isKey = keystone && i === midIdx, a = ((i + 0.5) / segments) * Math.PI;
    const block = makeMesh(new THREE.BoxGeometry(arcChord * (isKey ? 1.14 : 1), isKey ? thick * 1.28 : thick, isKey ? depth * 1.16 : depth), isKey ? accentMat : stoneMat, isKey ? 'Keystone' : `Voussoir${i}`, cast);
    block.position.set(Math.cos(a) * archR, pillarH + Math.sin(a) * archR, 0); block.rotation.z = a - Math.PI * 0.5;
    group.add(block);
  }
  return group;
}

/** Build a grounded faceted 3D emissive crystal cluster with deterministic radial shard fan. */
export function buildProceduralCrystal3D(options?: ProceduralCrystal3DOptions): THREE.Group {
  const count = clamp(Math.round(finite(options?.count, 5)), 1, 14), h = clamp(finite(options?.height, 2.2), 0.3, 30);
  const r = clamp(finite(options?.radius, h * 0.22), 0.05, h * 0.8), sides = clamp(Math.round(finite(options?.sides, 6)), 4, 10);
  const color = options?.color ?? 0x38bdf8, emissive = options?.emissiveColor ?? color;
  const emissiveIntensity = clamp(finite(options?.emissiveIntensity, 0.45), 0, 2), cast = options?.castShadow ?? true, rng = makePrng(finite(options?.seed, 1));
  const group = new THREE.Group(); group.name = 'ProceduralCrystal3D';
  const baseH = h * 0.1;
  const base = makeMesh(new THREE.CylinderGeometry(r * 1.45, r * 1.85, baseH, sides), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92, metalness: 0.1, flatShading: true }), 'CrystalBase', cast);
  base.position.y = baseH * 0.5; group.add(base);

  const crystalMat = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: 0.18, metalness: 0.22, flatShading: true });
  for (let i = 0; i < count; i += 1) {
    const isHero = i === 0, sh = h * (isHero ? 1 : 0.42 + rng() * 0.42), sr = r * (isHero ? 1 : 0.48 + rng() * 0.3);
    const shard = makeMesh(buildCrystalSpireGeometry(sr, sh, sides), crystalMat, `CrystalShard${i}`, cast);
    const az = i * 2.39996 + rng() * 0.45, off = isHero ? 0 : r * (0.52 + rng() * 0.52), tilt = isHero ? rng() * 0.08 : 0.2 + rng() * 0.34;
    shard.position.set(Math.cos(az) * off, Math.max(baseH * 0.35, sr * Math.sin(tilt)), Math.sin(az) * off);
    shard.rotation.order = 'YXZ'; shard.rotation.set(tilt, Math.atan2(Math.cos(az), Math.sin(az)), 0);
    group.add(shard);
  }
  return group;
}

/** Generate a 3D strip/road/beam BufferGeometry following a Spline3D with UVs and frame-aligned normals. */
export function buildSplineRibbonGeometry3D(
  spline: Spline3D,
  options?: { readonly segments?: number; readonly width?: number; readonly uvScale?: number; readonly up?: { readonly x: number; readonly y: number; readonly z: number }; readonly uniformArcLength?: boolean },
): THREE.BufferGeometry {
  const segments = clamp(Math.round(finite(options?.segments, 32)), 2, 512), halfW = clamp(finite(options?.width, 1), 0.01, 200) * 0.5;
  const uvScale = clamp(finite(options?.uvScale, 1), 1e-4, 1000), useArc = options?.uniformArcLength !== false && spline.totalLength > 1e-6;
  const vertCount = (segments + 1) * 2;
  const positions = new Float32Array(vertCount * 3), normals = new Float32Array(vertCount * 3), uvs = new Float32Array(vertCount * 2);
  const indices = vertCount > 65535 ? new Uint32Array(segments * 6) : new Uint16Array(segments * 6);
  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments, dist = u * spline.totalLength, wrapped = spline.closed && i === segments;
    const { position: p, normal: n, binormal: b } = useArc ? spline.frameAtDistance(wrapped ? 0 : dist, options?.up) : spline.frameAtT(wrapped ? 0 : u, options?.up);
    const pOff = i * 6, uvOff = i * 4, vCoord = (spline.totalLength > 1e-6 ? dist : u) * uvScale;
    positions[pOff] = p.x - b.x * halfW; positions[pOff + 1] = p.y - b.y * halfW; positions[pOff + 2] = p.z - b.z * halfW;
    positions[pOff + 3] = p.x + b.x * halfW; positions[pOff + 4] = p.y + b.y * halfW; positions[pOff + 5] = p.z + b.z * halfW;
    normals[pOff] = n.x; normals[pOff + 1] = n.y; normals[pOff + 2] = n.z; normals[pOff + 3] = n.x; normals[pOff + 4] = n.y; normals[pOff + 5] = n.z;
    uvs[uvOff] = 0; uvs[uvOff + 1] = vCoord; uvs[uvOff + 2] = 1; uvs[uvOff + 3] = vCoord;
    if (i < segments) {
      const v0 = i * 2, idx = i * 6;
      indices[idx] = v0; indices[idx + 1] = v0 + 1; indices[idx + 2] = v0 + 2; indices[idx + 3] = v0 + 1; indices[idx + 4] = v0 + 3; indices[idx + 5] = v0 + 2;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}

/** Step a damped spherical orbit camera around a 3D target with pitch/distance clamping and optional auto-rotate. */
export function stepOrbitCamera3D(
  camera: THREE.Camera, state: OrbitCameraState3D, dt: number,
  input?: { readonly deltaYaw?: number; readonly deltaPitch?: number; readonly deltaDistance?: number; readonly autoRotateSpeed?: number; readonly target?: { readonly x: number; readonly y: number; readonly z: number } },
): OrbitCameraState3D {
  const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0;
  const minPitch = clamp(finite(state.minPitch, -Math.PI * 0.45), -Math.PI * 0.495, Math.PI * 0.495);
  const maxPitch = clamp(finite(state.maxPitch, Math.PI * 0.45), minPitch, Math.PI * 0.495);
  const minDist = Math.max(0.1, finite(state.minDistance, 1.5)), maxDist = Math.max(minDist, finite(state.maxDistance, 80));
  const damping = Math.max(0, finite(state.damping, 10));
  state.desiredYaw = finite(state.desiredYaw, finite(state.yaw, 0)) + finite(input?.deltaYaw, 0) + finite(input?.autoRotateSpeed, 0) * safeDt;
  state.desiredPitch = clamp(finite(state.desiredPitch, finite(state.pitch, 0.4)) + finite(input?.deltaPitch, 0), minPitch, maxPitch);
  state.desiredDistance = clamp(finite(state.desiredDistance, finite(state.distance, 10)) + finite(input?.deltaDistance, 0), minDist, maxDist);
  const alpha = damping <= 0 ? 1 : safeDt > 0 ? 1 - Math.exp(-damping * safeDt) : 0;
  state.yaw = finite(state.yaw, state.desiredYaw) + (state.desiredYaw - finite(state.yaw, state.desiredYaw)) * alpha;
  state.pitch = clamp(finite(state.pitch, state.desiredPitch) + (state.desiredPitch - finite(state.pitch, state.desiredPitch)) * alpha, minPitch, maxPitch);
  state.distance = clamp(finite(state.distance, state.desiredDistance) + (state.desiredDistance - finite(state.distance, state.desiredDistance)) * alpha, minDist, maxDist);
  if (input?.target) {
    state.targetX = finite(state.targetX, 0) + (finite(input.target.x, state.targetX) - finite(state.targetX, 0)) * alpha;
    state.targetY = finite(state.targetY, 0) + (finite(input.target.y, state.targetY) - finite(state.targetY, 0)) * alpha;
    state.targetZ = finite(state.targetZ, 0) + (finite(input.target.z, state.targetZ) - finite(state.targetZ, 0)) * alpha;
  }
  const cosP = Math.cos(state.pitch);
  camera.position.set(state.targetX + state.distance * cosP * Math.sin(state.yaw), state.targetY + state.distance * Math.sin(state.pitch), state.targetZ + state.distance * cosP * Math.cos(state.yaw));
  camera.lookAt(state.targetX, state.targetY, state.targetZ); camera.updateMatrixWorld();
  return state;
}
