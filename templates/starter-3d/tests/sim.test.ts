import assert from 'node:assert/strict';
import test from 'node:test';
import { runHeadlessSimulation } from '@engine';
import { applyPreset3D, computeSceneVisualMetrics3D, THREE } from '@engine/3d';
import { cartridge } from '../src/cartridge.ts';
import {
  createBasaltMeteorActor3D,
  createFluxCrystalActor3D,
  createInterceptorCraft3D,
} from '../src/render/actors.ts';

test('starter-3d deterministic simulation and bot progress', () => {
  const runA = runHeadlessSimulation(cartridge, { steps: 600, seed: 42, useBot: true });
  const runB = runHeadlessSimulation(cartridge, { steps: 600, seed: 42, useBot: true });
  assert.equal(runA.finalSnapshot.score, runB.finalSnapshot.score);
  assert.ok(runA.finalSnapshot.score > 0, 'bot should score points within 10s');
  assert.equal(runA.warnings.length, 0);
});

test('starter-3d gallery scene showcase and 3D visual metrics invariants', () => {
  const galleryRun = runHeadlessSimulation(cartridge, {
    steps: 120,
    seed: 7,
    useBot: true,
    scene: 'gallery',
  });
  assert.equal(galleryRun.warnings.length, 0);
  assert.ok((cartridge.gallery?.length ?? 0) >= 3);
  assert.equal(typeof cartridge.mountHud, 'function');

  const scene = new THREE.Scene();
  applyPreset3D(scene, 'orbital-hdr');
  const craft = createInterceptorCraft3D();
  craft.group.position.set(0, 0.65, 8);
  scene.add(craft.group);

  const crystal = createFluxCrystalActor3D();
  crystal.position.set(-4, 0.9, 4);
  scene.add(crystal);

  const meteor = createBasaltMeteorActor3D(11, 1.4);
  meteor.position.set(4, 0.85, 2);
  scene.add(meteor);

  const camera = new THREE.PerspectiveCamera(55, 1280 / 720, 0.2, 1000);
  camera.position.set(0, 13.2, 8 * 0.72 + 12.2);
  camera.lookAt(0, 0.4, 8 * 0.66 - 0.8);

  const metrics = computeSceneVisualMetrics3D(scene, camera, 1280, 720, {
    heroObject: craft.group,
  });

  assert.equal(metrics.rawPrimitiveActors, 0);
  assert.equal(metrics.debugGridActive, false);
  assert.ok((metrics.heroScreenSizePx ?? 0) >= 72, `expected hero >= 72px, got ${metrics.heroScreenSizePx}`);
  assert.ok((metrics.litMaterialsOrSubparts ?? 0) >= 14);
  assert.ok((metrics.boundTextures ?? 0) >= 6);
});
