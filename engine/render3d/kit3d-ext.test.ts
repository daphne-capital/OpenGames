import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { createSpline3D } from '../core/spline.ts';
import { disposeObject3D } from './kit3d.ts';
import {
  buildProceduralArch3D,
  buildProceduralCrystal3D,
  buildProceduralTree3D,
  buildSplineRibbonGeometry3D,
  stepOrbitCamera3D,
  type OrbitCameraState3D,
  type ProceduralArch3DOptions,
  type ProceduralCrystal3DOptions,
  type ProceduralTree3DOptions,
} from './kit3d-ext.ts';

function computeWorldBox(obj: THREE.Object3D): THREE.Box3 {
  obj.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(obj);
}

describe('engine/render3d/kit3d-ext procedural props, spline ribbon & orbit camera', () => {
  it('buildProceduralTree3D creates grounded, deterministic pine, broadleaf, and stylized trees', () => {
    const opts: ProceduralTree3DOptions = { height: 5, tiers: 4, style: 'pine', seed: 42, trunkColor: 0x5c3a21, foliageColor: 0x1b4332 };
    const pineA = buildProceduralTree3D(opts);
    const pineB = buildProceduralTree3D(opts);
    assert.ok(pineA instanceof THREE.Group);
    assert.equal(pineA.name, 'ProceduralTree3D');
    assert.equal(pineA.children.length, 6); // RootFlare + Trunk + 4 tiers

    const boxA = computeWorldBox(pineA);
    assert.ok(boxA.min.y >= -1e-4 && boxA.min.y <= 1e-4, `expected grounded tree, got min.y=${boxA.min.y}`);
    assert.ok(boxA.max.y > 4.5 && boxA.max.y < 6.0, `unexpected pine max.y=${boxA.max.y}`);

    for (let i = 0; i < pineA.children.length; i += 1) {
      const a = pineA.children[i];
      const b = pineB.children[i];
      assert.ok(a && b);
      assert.equal(a.name, b.name);
      assert.equal(a.position.y, b.position.y);
      assert.equal(a.rotation.y, b.rotation.y);
    }

    const broadleaf = buildProceduralTree3D({ style: 'broadleaf', tiers: 3, seed: 7 });
    const stylized = buildProceduralTree3D({ style: 'stylized', tiers: 3, seed: 7, castShadow: false });
    assert.equal(broadleaf.children.length, 7); // RootFlare + Trunk + 5 lobes
    assert.equal(stylized.children.length, 7);
    const lobeBroad = broadleaf.getObjectByName('CanopyLobe0');
    const lobeStyl = stylized.getObjectByName('CanopyLobe0');
    assert.ok(lobeBroad instanceof THREE.Mesh && lobeBroad.material instanceof THREE.MeshStandardMaterial);
    assert.ok(lobeStyl instanceof THREE.Mesh && lobeStyl.material instanceof THREE.MeshStandardMaterial);
    assert.equal(lobeBroad.material.flatShading, false);
    assert.equal(lobeStyl.material.flatShading, true);
    assert.equal(lobeStyl.castShadow, false);

    const safeNan = buildProceduralTree3D({ height: Number.NaN, tiers: Number.POSITIVE_INFINITY, seed: Number.NaN });
    const nanBox = computeWorldBox(safeNan);
    assert.ok(Number.isFinite(nanBox.min.y) && Number.isFinite(nanBox.max.y) && nanBox.max.y > 1);

    disposeObject3D(pineA);
    disposeObject3D(pineB);
    disposeObject3D(broadleaf);
    disposeObject3D(stylized);
    disposeObject3D(safeNan);
  });

  it('buildProceduralArch3D builds symmetric grounded arches with optional keystone', () => {
    const opts: ProceduralArch3DOptions = { span: 6, height: 5.5, thickness: 0.6, depth: 1.0, segments: 9, color: 0x9ca3af, accentColor: 0x475569 };
    const arch = buildProceduralArch3D(opts);
    assert.ok(arch instanceof THREE.Group);
    assert.equal(arch.name, 'ProceduralArch3D');
    assert.equal(arch.children.length, 6 + 9); // 2 * (plinth + pillar + capital) + 9 voussoirs
    assert.ok(arch.getObjectByName('Keystone') instanceof THREE.Mesh);
    assert.ok(arch.getObjectByName('LeftPillar') instanceof THREE.Mesh);
    assert.ok(arch.getObjectByName('RightPillar') instanceof THREE.Mesh);

    const box = computeWorldBox(arch);
    assert.ok(Math.abs(box.min.y) < 1e-4, `arch should sit on y=0, got ${box.min.y}`);
    assert.ok(Math.abs(box.min.x + box.max.x) < 1e-4, 'arch should be symmetric around x=0');
    assert.ok(box.max.x - box.min.x >= 6.5, `arch outer width should exceed span, got ${box.max.x - box.min.x}`);
    assert.ok(box.max.y >= 5.5, `arch crown should reach height, got ${box.max.y}`);

    const plainArch = buildProceduralArch3D({ segments: 7, keystone: false, span: Number.NaN });
    assert.equal(plainArch.getObjectByName('Keystone'), undefined);
    assert.equal(plainArch.children.length, 6 + 7);

    disposeObject3D(arch);
    disposeObject3D(plainArch);
  });

  it('buildProceduralCrystal3D creates grounded faceted emissive crystal clusters deterministically', () => {
    const opts: ProceduralCrystal3DOptions = { count: 6, height: 3, radius: 0.6, sides: 6, color: 0x22d3ee, emissiveColor: 0x06b6d4, emissiveIntensity: 0.8, seed: 19 };
    const clusterA = buildProceduralCrystal3D(opts);
    const clusterB = buildProceduralCrystal3D(opts);
    assert.equal(clusterA.name, 'ProceduralCrystal3D');
    assert.equal(clusterA.children.length, 7); // CrystalBase + 6 shards

    const box = computeWorldBox(clusterA);
    assert.ok(box.min.y >= -1e-4 && box.min.y <= 1e-4, `crystal base should ground at y=0, got ${box.min.y}`);
    assert.ok(box.max.y > 2.8, `hero crystal height expected ~3, got ${box.max.y}`);

    const hero = clusterA.getObjectByName('CrystalShard0');
    const heroB = clusterB.getObjectByName('CrystalShard0');
    assert.ok(hero instanceof THREE.Mesh && heroB instanceof THREE.Mesh);
    assert.equal(hero.rotation.x, heroB.rotation.x);
    assert.ok(hero.material instanceof THREE.MeshStandardMaterial);
    assert.equal(hero.material.flatShading, true);
    assert.equal(hero.material.emissiveIntensity, 0.8);

    const pos = hero.geometry.getAttribute('position');
    const nrm = hero.geometry.getAttribute('normal');
    assert.ok(pos && nrm);
    assert.equal(pos.count, 6 * 4 * 3); // 6 sides * 4 triangles * 3 verts
    for (let i = 0; i < nrm.count; i += 1) {
      const len = Math.hypot(nrm.getX(i), nrm.getY(i), nrm.getZ(i));
      assert.ok(Math.abs(len - 1) < 1e-4, `expected unit normal, got ${len}`);
    }

    const sec = clusterA.getObjectByName('CrystalShard1');
    assert.ok(sec instanceof THREE.Mesh);
    assert.ok(Math.hypot(sec.position.x, sec.position.z) > 0.1, 'secondary shard should offset radially');
    assert.ok(sec.rotation.x >= 0.2, 'secondary shard should fan outward');

    disposeObject3D(clusterA);
    disposeObject3D(clusterB);
  });

  it('buildSplineRibbonGeometry3D generates accurate open and closed ribbons with CCW normals and UVs', () => {
    const openSpline = createSpline3D([
      { x: 0, y: 0, z: 0 },
      { x: 5, y: 0, z: 0 },
      { x: 10, y: 0, z: 0 },
    ]);
    const geo = buildSplineRibbonGeometry3D(openSpline, { segments: 10, width: 2.4, uvScale: 0.5 });
    const pos = geo.getAttribute('position');
    const nrm = geo.getAttribute('normal');
    const uv = geo.getAttribute('uv');
    const idx = geo.getIndex();
    assert.ok(pos && nrm && uv && idx);
    assert.equal(pos.count, 22);
    assert.equal(idx.count, 60);
    assert.ok(geo.boundingBox && geo.boundingSphere);

    for (let i = 0; i <= 10; i += 1) {
      const li = i * 2;
      const ri = li + 1;
      const w = Math.hypot(
        pos.getX(ri) - pos.getX(li),
        pos.getY(ri) - pos.getY(li),
        pos.getZ(ri) - pos.getZ(li),
      );
      assert.ok(Math.abs(w - 2.4) < 1e-4, `expected ribbon width 2.4, got ${w}`);
      assert.ok(Math.abs(nrm.getY(li) - 1) < 1e-4, `expected +Y normal, got ${nrm.getY(li)}`);
      assert.equal(uv.getX(li), 0);
      assert.equal(uv.getX(ri), 1);
      assert.ok(Math.abs(uv.getY(li) - i * 0.5) < 1e-3, `expected uv.v=${i * 0.5}, got ${uv.getY(li)}`);
    }

    // Verify CCW winding face normal matches +Y normal
    const a = new THREE.Vector3().fromBufferAttribute(pos, idx.getX(0));
    const b = new THREE.Vector3().fromBufferAttribute(pos, idx.getX(1));
    const c = new THREE.Vector3().fromBufferAttribute(pos, idx.getX(2));
    const faceN = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    assert.ok(faceN.y > 0.99, `expected upward CCW winding, got (${faceN.x}, ${faceN.y}, ${faceN.z})`);

    const closedSpline = createSpline3D(
      [
        { x: 4, y: 0, z: 0 },
        { x: 0, y: 0, z: 4 },
        { x: -4, y: 0, z: 0 },
        { x: 0, y: 0, z: -4 },
      ],
      { closed: true },
    );
    const closedGeo = buildSplineRibbonGeometry3D(closedSpline, { segments: 24, width: 1.5 });
    const cPos = closedGeo.getAttribute('position');
    const cUv = closedGeo.getAttribute('uv');
    const lastL = 24 * 2;
    assert.ok(Math.hypot(cPos.getX(0) - cPos.getX(lastL), cPos.getY(0) - cPos.getY(lastL), cPos.getZ(0) - cPos.getZ(lastL)) < 1e-4);
    assert.ok(cUv.getY(lastL) > 20);

    const degSpline = createSpline3D([{ x: 1, y: 2, z: 3 }]);
    const degGeo = buildSplineRibbonGeometry3D(degSpline, { segments: Number.NaN, width: Number.NaN, uniformArcLength: false });
    assert.ok(degGeo.getAttribute('position').count >= 6);

    geo.dispose();
    closedGeo.dispose();
    degGeo.dispose();
  });

  it('stepOrbitCamera3D positions, clamps, damps, auto-rotates, tracks target, and survives NaN inputs', () => {
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 200);
    const state: OrbitCameraState3D = {
      yaw: 0,
      pitch: 0,
      distance: 10,
      targetX: 1,
      targetY: 2,
      targetZ: -3,
      minPitch: -0.5,
      maxPitch: 1.0,
      minDistance: 3,
      maxDistance: 20,
      damping: 8,
    };

    stepOrbitCamera3D(cam, state, 0);
    assert.ok(Math.abs(cam.position.x - 1) < 1e-5);
    assert.ok(Math.abs(cam.position.y - 2) < 1e-5);
    assert.ok(Math.abs(cam.position.z - 7) < 1e-5);

    // Apply delta beyond bounds with damping -> smoothly approaches clamped bounds
    stepOrbitCamera3D(cam, state, 0.1, { deltaYaw: 0.8, deltaPitch: 5, deltaDistance: 100 });
    assert.equal(state.desiredPitch, 1.0);
    assert.equal(state.desiredDistance, 20);
    assert.ok(state.yaw > 0 && state.yaw < 0.8);
    assert.ok(state.pitch > 0 && state.pitch <= 1.0);
    assert.ok(state.distance > 10 && state.distance <= 20);

    const distToTarget = cam.position.distanceTo(new THREE.Vector3(state.targetX, state.targetY, state.targetZ));
    assert.ok(Math.abs(distToTarget - state.distance) < 1e-4);

    // Verify camera looks directly toward target
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    const toTarget = new THREE.Vector3(state.targetX, state.targetY, state.targetZ).sub(cam.position).normalize();
    assert.ok(forward.dot(toTarget) > 0.999);

    // Damping = 0 snaps immediately, autoRotate advances yaw, and target updates
    const instant: OrbitCameraState3D = { yaw: 0, pitch: 0.2, distance: 8, targetX: 0, targetY: 0, targetZ: 0, damping: 0 };
    stepOrbitCamera3D(cam, instant, 0.5, { autoRotateSpeed: 2, deltaDistance: -10, target: { x: 4, y: 1, z: -2 } });
    assert.ok(Math.abs(instant.yaw - 1.0) < 1e-5);
    assert.equal(instant.distance, 1.5); // default minDistance
    assert.equal(instant.targetX, 4);
    assert.equal(instant.targetY, 1);
    assert.equal(instant.targetZ, -2);

    // NaN / negative dt resilience
    stepOrbitCamera3D(cam, state, Number.NaN, { deltaYaw: Number.NaN, deltaPitch: Number.POSITIVE_INFINITY, deltaDistance: Number.NaN, autoRotateSpeed: Number.NaN });
    assert.ok(Number.isFinite(cam.position.x) && Number.isFinite(cam.position.y) && Number.isFinite(cam.position.z));
    assert.ok(Number.isFinite(state.yaw) && Number.isFinite(state.pitch) && Number.isFinite(state.distance));
  });
});
