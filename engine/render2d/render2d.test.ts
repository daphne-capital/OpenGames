import assert from 'node:assert/strict';
import test from 'node:test';

import { PALETTES_2D, hexToRgba, lerpColorHex } from './palettes.ts';
import { synthesizeSurfacePixels } from './canvas2d-textures.ts';
import { getPreset3DConfig } from '../render3d/presets3d.ts';
import { VisualMetricsTracker2D } from './metrics2d.ts';
import { CameraRig2D, computeSpriteFrameUV } from './camera-and-tiles2d.ts';
import { createSpriteAnimator2D } from './sprite-anim2d.ts';
import { createCanvas2DFx } from './canvas2d-fx.ts';
import { QualityGovernor, minQualityTier } from '../render3d/quality-governor.ts';
import { overlapCapsuleSphere3D, raycastAABB3D } from '../physics/physics3d.ts';
import { CharacterMover2D } from '../physics/character2d.ts';
import { Tilemap2D } from '../physics/tilemap2d.ts';
import { Pool } from '../core/pool.ts';
import { createJuice } from '../core/juice.ts';

test('PALETTES_2D and PRESET_CONFIGS include custom preset within bloom rubric bounds', () => {
  for (const [id, pal] of Object.entries(PALETTES_2D)) {
    assert.ok(pal.bloomThreshold >= 0.88, `${id} bloomThreshold=${pal.bloomThreshold} must be >= 0.88`);
    assert.ok(pal.bloomIntensity <= 0.26, `${id} bloomIntensity=${pal.bloomIntensity} must be <= 0.26`);
  }
  assert.ok(PALETTES_2D.custom, 'PALETTES_2D must include custom');
  const custom3d = getPreset3DConfig('custom');
  assert.ok(custom3d.bloomStrength <= 0.26 && custom3d.bloomThreshold >= 0.88);
  const rgba = hexToRgba(0x38bdf8, 0.5);
  assert.equal(rgba[3], 0.5);
  assert.equal(lerpColorHex(0x000000, 0xffffff, 0), 0x000000);
  assert.equal(lerpColorHex(0x000000, 0xffffff, 1), 0xffffff);
});

test('VisualMetricsTracker2D tracks depthLayers, hero screen size, and bound textures', () => {
  const tracker = new VisualMetricsTracker2D();
  tracker.resetFrame();
  for (let i = 0; i < 5; i++) {
    tracker.markLayer();
    tracker.commitDraw(true, 'deck');
  }
  tracker.recordEntity('player', 640, 360, 36, 42, 'gouache');
  const snap = tracker.buildSnapshot(['deck'], 12, PALETTES_2D['neon-cyber'], 0.22, false);
  assert.equal(snap.depthLayers, 5);
  assert.equal(snap.boundTextures, 1);
  assert.ok((snap.heroScreenSizePx ?? 0) >= 84);
});

test('CameraRig2D clamps smoothly to bounds and computeSpriteFrameUV advances frames deterministically', () => {
  const rig = new CameraRig2D({
    viewWidth: 640,
    viewHeight: 360,
    bounds: { minX: 0, maxX: 1280, minY: 0, maxY: 720 },
    damping: 10,
  });
  rig.snap(0, 0);
  assert.equal(rig.x, 320);
  assert.equal(rig.y, 180);
  rig.follow(1200, 700, 0.5);
  assert.ok(rig.x <= 960 && rig.x > 320);
  assert.ok(rig.y <= 540 && rig.y > 180);

  const f0 = computeSpriteFrameUV(0, 8, 4, 2);
  assert.equal(f0.frameIndex, 0);
  assert.equal(f0.u0, 0);
  assert.equal(f0.u1, 0.25);
  const f5 = computeSpriteFrameUV(5 / 8, 8, 4, 2);
  assert.equal(f5.frameIndex, 5);
  assert.equal(f5.v0, 0.5);
  const clamped = computeSpriteFrameUV(99, 8, 4, 1, { loop: false });
  assert.equal(clamped.frameIndex, 3);
});

test('QualityGovernor unlocks Ultra when explicitly requested via setTier', () => {
  const gov = new QualityGovernor({ initialTier: 'high' });
  assert.equal(minQualityTier('ultra', gov.getSnapshot().tier), 'high');
  gov.setTier('ultra');
  assert.equal(gov.getSnapshot().tier, 'ultra');
  assert.equal(minQualityTier('ultra', gov.getSnapshot().tier), 'ultra');
});

test('3D Capsule-Sphere overlap and raycastAABB3D return accurate hits and normals', () => {
  const cap = { ax: 0, ay: 0, az: 0, bx: 0, by: 4, bz: 0, radius: 0.5 };
  assert.equal(overlapCapsuleSphere3D(cap, { x: 0.9, y: 2, z: 0, r: 0.5 }), true);
  assert.equal(overlapCapsuleSphere3D(cap, { x: 2.5, y: 2, z: 0, r: 0.5 }), false);

  const hit = raycastAABB3D(
    { x: -5, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { minX: -1, minY: -1, minZ: -1, maxX: 1, maxY: 1, maxZ: 1 },
  );
  assert.ok(hit !== null);
  assert.ok(Math.abs(hit.distance - 4) < 1e-6);
  assert.equal(hit.normalX, -1);
});

test('CharacterMover2D 1-tick tap jump is not cut on initiation tick and Pool releases earlier items safely', () => {
  const tm = Tilemap2D.fromAscii(['......', '......', '######'], 32);
  const mover = new CharacterMover2D({ x: 40, y: 32, w: 20, h: 32, jumpSpeed: 480 });
  mover.step(tm, { moveX: 0 }, 1 / 60);
  assert.equal(mover.grounded, true);
  mover.step(tm, { moveX: 0, jumpPressed: true, jumpHeld: false }, 1 / 60);
  assert.equal(mover.jumpedThisStep, true);
  assert.ok(mover.vy <= -479, `Expected full jump speed on tap tick, got vy=${mover.vy}`);

  const pool = new Pool(4, () => ({ id: 0 }));
  const a = pool.acquire(); a.id = 1;
  const b = pool.acquire(); b.id = 2;
  const c = pool.acquire(); c.id = 3;
  const visited: number[] = [];
  pool.forEachActive((item) => {
    visited.push(item.id);
    if (item.id === 2) pool.release(a);
  });
  assert.ok(visited.includes(1) && visited.includes(2) && visited.includes(3));

  const juice = createJuice({ seed: 3, reducedMotion: false });
  juice.shake(0.9);
  juice.setReducedMotion?.(true);
  assert.deepEqual(juice.getShakeOffset(), { x: 0, y: 0, angle: 0 });

  // Procedural Canvas2D surface synthesizer produces deterministic textured pixels
  for (const kind of ['parchment', 'wood', 'stone', 'linen', 'water', 'pixel-dither'] as const) {
    const a = synthesizeSurfacePixels(kind, 32, 32, { seed: 77 });
    const b = synthesizeSurfacePixels(kind, 32, 32, { seed: 77 });
    assert.equal(a.length, 32 * 32 * 4);
    assert.deepEqual(a, b);
    let diff = false;
    for (let i = 4; i < a.length; i += 4) {
      if (a[i] !== a[0] || a[i + 1] !== a[1] || a[i + 2] !== a[2]) { diff = true; break; }
    }
    assert.equal(diff, true, `${kind} procedural texture must not be flat`);
  }
});

test('createSpriteAnimator2D and createCanvas2DFx run deterministically in Node', () => {
  const cues: string[] = [];
  const anim = createSpriteAnimator2D({
    cols: 4,
    rows: 2,
    initial: 'idle',
    clips: {
      idle: { frames: [0, 1], fps: 4, loop: true },
      attack: { frames: [4, 5, 6], fps: 10, loop: false, events: { 1: 'strike' } },
    },
    onEvent: (ev) => cues.push(ev),
  });
  assert.equal(anim.frame().frameIndex, 0);
  anim.step(0.3);
  assert.equal(anim.frame().frameIndex, 1);
  anim.play('attack');
  anim.step(0.12);
  assert.equal(anim.frame().frameIndex, 5);
  assert.equal(anim.frame().row, 1);
  assert.deepEqual(cues, ['strike']);
  anim.step(0.5);
  assert.equal(anim.finished, true);
  assert.equal(anim.frame().frameIndex, 6);

  const fx = createCanvas2DFx(32, 8, 4);
  fx.burst(100, 100, { count: 10, lifeSec: 0.3, seed: 7 });
  fx.ring(100, 100, { lifeSec: 0.25 });
  fx.popup('+250', 100, 80, { lifeSec: 0.5 });
  assert.equal(fx.activeParticles, 10);
  assert.equal(fx.activeRings, 1);
  assert.equal(fx.activePopups, 1);
  fx.step(0.6);
  assert.equal(fx.activeParticles, 0);
  assert.equal(fx.activeRings, 0);
  assert.equal(fx.activePopups, 0);
});
