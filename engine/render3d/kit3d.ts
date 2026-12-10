import * as THREE from 'three';

export interface BurstParticles3D {
  readonly object: THREE.InstancedMesh;
  burst(x: number, y: number, z: number, colorHex?: number, count?: number, speed?: number): void;
  step(dt: number): void;
  clear(): void;
  dispose(): void;
}

export interface TrailRibbonOptions3D {
  readonly maxPoints?: number;
  readonly width?: number;
  readonly colorHex?: number;
  readonly coreHex?: number;
  readonly maxAgeSec?: number;
  readonly minSampleDist?: number;
  readonly maxJumpDist?: number;
  readonly hdrGain?: number;
}

export interface TrailRibbon3D {
  readonly object: THREE.Mesh;
  readonly activePoints: number;
  pushPoint(x: number, y: number, z: number, widthScale?: number): void;
  step(dt: number, cameraPos?: { readonly x: number; readonly y: number; readonly z: number }): void;
  setColor(colorHex: number, coreHex?: number): void;
  clear(): void;
  dispose(): void;
}

/** Pooled single-draw-call InstancedMesh 3D burst/thruster sparks VFX system. */
export function createBurstParticles3D(maxParticles = 512): BurstParticles3D {
  const cap = Math.max(16, maxParticles);
  const STRIDE = 11; // px, py, pz, vx, vy, vz, life, maxLife, r, g, b
  const buf = new Float32Array(cap * STRIDE);
  const geo = new THREE.OctahedronGeometry(0.14, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(geo, mat, cap);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.userData['isVfx'] = true;

  const dummy = new THREE.Matrix4().makeScale(0, 0, 0);
  const col = new THREE.Color(0xffffff);
  for (let i = 0; i < cap; i++) {
    mesh.setMatrixAt(i, dummy);
    mesh.setColorAt(i, col);
  }

  let active = 0;
  let lcg = 0x13579bdf;
  const nextRand = (): number => {
    lcg = (Math.imul(lcg, 1664525) + 1013904223) >>> 0;
    return lcg / 4294967296;
  };
  const posVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scaleVec = new THREE.Vector3();

  return {
    object: mesh,
    burst(x: number, y: number, z: number, colorHex = 0xffaa33, count = 18, speed = 9): void {
      col.setHex(colorHex).multiplyScalar(1.85);
      const n = Math.max(1, Math.min(count, cap));
      for (let k = 0; k < n; k++) {
        const idx = active < cap ? active++ : Math.floor(nextRand() * cap);
        const o = idx * STRIDE;
        const u = nextRand() * 2 - 1;
        const th = nextRand() * Math.PI * 2;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const spd = speed * (0.35 + nextRand() * 0.85);
        const dur = 0.28 + nextRand() * 0.36;
        buf[o] = x;
        buf[o + 1] = y;
        buf[o + 2] = z;
        buf[o + 3] = s * Math.cos(th) * spd;
        buf[o + 4] = u * spd + speed * 0.15;
        buf[o + 5] = s * Math.sin(th) * spd;
        buf[o + 6] = dur;
        buf[o + 7] = dur;
        buf[o + 8] = col.r;
        buf[o + 9] = col.g;
        buf[o + 10] = col.b;
        posVec.set(x, y, z);
        scaleVec.setScalar(1.1);
        dummy.compose(posVec, quat, scaleVec);
        mesh.setMatrixAt(idx, dummy);
        mesh.setColorAt(idx, col);
      }
      mesh.count = active;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    step(dt: number): void {
      if (active === 0 || dt <= 0) return;
      const drag = Math.exp(-2.6 * dt);
      let i = 0;
      while (i < active) {
        const o = i * STRIDE;
        const rem = (buf[o + 6] ?? 0) - dt;
        if (rem <= 0) {
          const last = active - 1;
          if (i !== last) buf.copyWithin(o, last * STRIDE, last * STRIDE + STRIDE);
          active--;
          continue;
        }
        buf[o + 6] = rem;
        const cvx = (buf[o + 3] ?? 0) * drag;
        const cvy = (buf[o + 4] ?? 0) * drag - 3.5 * dt;
        const cvz = (buf[o + 5] ?? 0) * drag;
        buf[o + 3] = cvx;
        buf[o + 4] = cvy;
        buf[o + 5] = cvz;
        const nx = (buf[o] ?? 0) + cvx * dt;
        const ny = (buf[o + 1] ?? 0) + cvy * dt;
        const nz = (buf[o + 2] ?? 0) + cvz * dt;
        buf[o] = nx;
        buf[o + 1] = ny;
        buf[o + 2] = nz;

        const ratio = Math.max(0.01, rem / (buf[o + 7] || 1));
        posVec.set(nx, ny, nz);
        scaleVec.setScalar(ratio * 1.1);
        dummy.compose(posVec, quat, scaleVec);
        mesh.setMatrixAt(i, dummy);
        col.setRGB((buf[o + 8] ?? 1) * ratio, (buf[o + 9] ?? 1) * ratio, (buf[o + 10] ?? 1) * ratio);
        mesh.setColorAt(i, col);
        i++;
      }
      mesh.count = active;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    clear(): void {
      active = 0;
      mesh.count = 0;
    },
    dispose(): void {
      mesh.removeFromParent();
      geo.dispose();
      mat.dispose();
    },
  };
}

/** Smooth camera-aligned tapered HDR thruster / contrail ribbon VFX mesh. */
export function createTrailRibbon3D(opts?: TrailRibbonOptions3D): TrailRibbon3D {
  const maxPoints = Math.max(4, Math.min(256, Math.trunc(opts?.maxPoints ?? 28)));
  const halfWidth = Math.max(0.01, (opts?.width ?? 0.36) * 0.5);
  const maxAgeSec = Math.max(0.05, opts?.maxAgeSec ?? 0.42);
  const minSampleDist = Math.max(0.01, opts?.minSampleDist ?? 0.12);
  const maxJumpDist = Math.max(minSampleDist * 4, opts?.maxJumpDist ?? Math.max(2.4, minSampleDist * 18));
  const hdrGain = Math.max(0.25, opts?.hdrGain ?? 1.55);

  const trailColor = new THREE.Color(opts?.colorHex ?? 0x38bdf8);
  const coreColor = new THREE.Color(opts?.coreHex ?? 0xe0f2fe);
  const mixedColor = new THREE.Color();

  const STRIDE = 5; // x, y, z, age, widthScale
  const samples = new Float32Array(maxPoints * STRIDE);
  let count = 0;

  const positions = new Float32Array(maxPoints * 2 * 3);
  const colors = new Float32Array(maxPoints * 2 * 3);
  const indices = new Uint16Array((maxPoints - 1) * 6);
  for (let i = 0; i < maxPoints - 1; i++) {
    const v = i * 2;
    const idx = i * 6;
    indices[idx] = v;
    indices[idx + 1] = v + 1;
    indices[idx + 2] = v + 2;
    indices[idx + 3] = v + 1;
    indices[idx + 4] = v + 3;
    indices[idx + 5] = v + 2;
  }

  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  colAttr.setUsage(THREE.DynamicDrawUsage);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', colAttr);
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  geo.setDrawRange(0, 0);

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  mesh.userData['isVfx'] = true;

  return {
    object: mesh,
    get activePoints(): number {
      return count;
    },
    pushPoint(x: number, y: number, z: number, widthScale = 1): void {
      if (count > 0) {
        const jx = x - (samples[0] ?? 0);
        const jy = y - (samples[1] ?? 0);
        const jz = z - (samples[2] ?? 0);
        if (jx * jx + jy * jy + jz * jz > maxJumpDist * maxJumpDist) {
          count = 0;
          geo.setDrawRange(0, 0);
        }
      }
      if (count === 0) {
        samples[0] = x;
        samples[1] = y;
        samples[2] = z;
        samples[3] = 0;
        samples[4] = widthScale;
        count = 1;
        return;
      }
      if (count === 1) {
        const dx0 = x - (samples[0] ?? 0);
        const dy0 = y - (samples[1] ?? 0);
        const dz0 = z - (samples[2] ?? 0);
        if (dx0 * dx0 + dy0 * dy0 + dz0 * dz0 < 1e-6) return;
        samples.copyWithin(STRIDE, 0, STRIDE);
        samples[0] = x;
        samples[1] = y;
        samples[2] = z;
        samples[3] = 0;
        samples[4] = widthScale;
        count = 2;
        return;
      }

      const dx = x - (samples[STRIDE] ?? 0);
      const dy = y - (samples[STRIDE + 1] ?? 0);
      const dz = z - (samples[STRIDE + 2] ?? 0);
      if (dx * dx + dy * dy + dz * dz >= minSampleDist * minSampleDist) {
        const keep = Math.min(count, maxPoints - 1);
        samples.copyWithin(STRIDE, 0, keep * STRIDE);
        count = Math.min(maxPoints, count + 1);
      }
      samples[0] = x;
      samples[1] = y;
      samples[2] = z;
      samples[3] = 0;
      samples[4] = widthScale;
    },
    step(dt: number, cameraPos?: { readonly x: number; readonly y: number; readonly z: number }): void {
      if (count === 0) return;
      if (dt > 0) {
        for (let i = 0; i < count; i++) {
          const o = i * STRIDE;
          samples[o + 3] = (samples[o + 3] ?? 0) + dt;
        }
        while (count > 0 && (samples[(count - 1) * STRIDE + 3] ?? 0) >= maxAgeSec) {
          count--;
        }
      }
      if (count < 2) {
        geo.setDrawRange(0, 0);
        return;
      }

      for (let i = 0; i < count; i++) {
        const o = i * STRIDE;
        const px = samples[o] ?? 0;
        const py = samples[o + 1] ?? 0;
        const pz = samples[o + 2] ?? 0;
        const age = samples[o + 3] ?? 0;
        const wScale = samples[o + 4] ?? 1;

        const prevO = Math.max(0, i - 1) * STRIDE;
        const nextO = Math.min(count - 1, i + 1) * STRIDE;
        let tx = (samples[prevO] ?? 0) - (samples[nextO] ?? 0);
        let ty = (samples[prevO + 1] ?? 0) - (samples[nextO + 1] ?? 0);
        let tz = (samples[prevO + 2] ?? 0) - (samples[nextO + 2] ?? 0);
        const tLen = Math.hypot(tx, ty, tz) || 1;
        tx /= tLen;
        ty /= tLen;
        tz /= tLen;

        const vx = cameraPos ? cameraPos.x - px : 0;
        const vy = cameraPos ? cameraPos.y - py : 1;
        const vz = cameraPos ? cameraPos.z - pz : 0;

        let sx = ty * vz - tz * vy;
        let sy = tz * vx - tx * vz;
        let sz = tx * vy - ty * vx;
        let sLen = Math.hypot(sx, sy, sz);
        if (sLen < 1e-5) {
          sx = -tz;
          sy = 0;
          sz = tx;
          sLen = Math.hypot(sx, sy, sz) || 1;
        }
        sx /= sLen;
        sy /= sLen;
        sz /= sLen;

        const t = i / (count - 1);
        const ageFade = Math.max(0, Math.min(1, (1 - age / maxAgeSec) * 1.2));
        const taper = Math.pow(1 - t, 0.72) * ageFade;
        const hw = halfWidth * wScale * taper;

        const vo = i * 6;
        positions[vo] = px - sx * hw;
        positions[vo + 1] = py - sy * hw;
        positions[vo + 2] = pz - sz * hw;
        positions[vo + 3] = px + sx * hw;
        positions[vo + 4] = py + sy * hw;
        positions[vo + 5] = pz + sz * hw;

        mixedColor.copy(coreColor).lerp(trailColor, Math.min(1, t * 2.2));
        const lum = hdrGain * taper * taper;
        const cr = mixedColor.r * lum;
        const cg = mixedColor.g * lum;
        const cb = mixedColor.b * lum;
        colors[vo] = cr;
        colors[vo + 1] = cg;
        colors[vo + 2] = cb;
        colors[vo + 3] = cr;
        colors[vo + 4] = cg;
        colors[vo + 5] = cb;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      geo.setDrawRange(0, (count - 1) * 6);
    },
    setColor(colorHex: number, coreHex?: number): void {
      trailColor.setHex(colorHex);
      if (coreHex !== undefined) coreColor.setHex(coreHex);
    },
    clear(): void {
      count = 0;
      geo.setDrawRange(0, 0);
    },
    dispose(): void {
      mesh.removeFromParent();
      geo.dispose();
      mat.dispose();
    },
  };
}

export function warmupStage3D(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
  try {
    renderer.compile(scene, camera);
  } catch {
    /* headless fallback */
  }
}

export function disposeObject3D(
  root: THREE.Object3D,
  opts?: { readonly includeShared?: boolean }
): void {
  const includeShared = Boolean(opts?.includeShared);
  root.removeFromParent();
  root.traverse((obj) => {
    if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
      if (includeShared || obj.geometry.userData?.['sharedAsset'] !== true) {
        obj.geometry.dispose();
      }
    }
    if ('material' in obj && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m instanceof THREE.Material) {
          for (const val of Object.values(m)) {
            if (
              val instanceof THREE.Texture &&
              val.userData?.['sharedProcedural'] !== true &&
              (includeShared || val.userData?.['sharedAsset'] !== true)
            ) {
              val.dispose();
            }
          }
          m.dispose();
        }
      }
    }
  });
}
