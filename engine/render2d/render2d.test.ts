import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PALETTES_2D,
  applyColorPaletteMood2D,
  desaturateHex,
  getPalette2DForArtStyle,
  hexToRgba,
  lerpColorHex,
} from './palettes.ts';
import { PROCEDURAL_SURFACE_KINDS, synthesizeSurfacePixels } from './canvas2d-textures.ts';
import { drawCard2D, drawHex2D, drawIsoTile2D, drawRoundRect2D, drawSpeechBubble2D } from './canvas2d-kit.ts';
import { TERRAIN_KINDS_2D, paintTerrain2D } from './terrain2d.ts';
import { getPreset3DConfig } from '../render3d/presets3d.ts';
import { VisualMetricsTracker2D } from './metrics2d.ts';
import { CameraRig2D, computeSpriteFrameUV } from './camera-and-tiles2d.ts';
import { createSpriteAnimator2D } from './sprite-anim2d.ts';
import { createCanvas2DFx } from './canvas2d-fx.ts';
import { ParticleSystem2D } from './particles2d.ts';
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

  // Procedural Canvas2D surface synthesizer produces deterministic textured pixels across all 25 kinds
  assert.equal(PROCEDURAL_SURFACE_KINDS.length, 25);
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('porcelain'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('fresco'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('circuit'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('zen-sand'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('marble'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('copper'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('jade'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('terracotta-pottery'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('runestone'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('tatami'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('lava-crust'));
  assert.ok(PROCEDURAL_SURFACE_KINDS.includes('coral'));
  for (const kind of PROCEDURAL_SURFACE_KINDS) {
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

function createMockCanvas2D(): {
  readonly ctx: CanvasRenderingContext2D;
  readonly ops: string[];
  readonly lastImage: () => Uint8ClampedArray | null;
} {
  const ops: string[] = [];
  let image: Uint8ClampedArray | null = null;
  const noop = (name: string) => (..._args: unknown[]): void => { ops.push(name); };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    createImageData: (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (img: { data: Uint8ClampedArray }) => { image = img.data; ops.push('putImageData'); },
    save: noop('save'),
    restore: noop('restore'),
    clip: noop('clip'),
    beginPath: noop('beginPath'),
    closePath: noop('closePath'),
    rect: noop('rect'),
    moveTo: noop('moveTo'),
    lineTo: noop('lineTo'),
    arcTo: noop('arcTo'),
    arc: noop('arc'),
    ellipse: noop('ellipse'),
    quadraticCurveTo: noop('quadraticCurveTo'),
    fill: noop('fill'),
    stroke: noop('stroke'),
    fillRect: noop('fillRect'),
    fillText: noop('fillText'),
    measureText: (text: string) => ({ width: text.length * 7 }),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, ops, lastImage: () => image };
}

test('all 30 2D terrain kinds paint deterministically with non-flat RGBA data', () => {
  assert.equal(TERRAIN_KINDS_2D.length, 30);
  assert.ok(TERRAIN_KINDS_2D.includes('porcelain-tile'));
  assert.ok(TERRAIN_KINDS_2D.includes('fresco-plaster'));
  assert.ok(TERRAIN_KINDS_2D.includes('circuit-trace'));
  assert.ok(TERRAIN_KINDS_2D.includes('sand-zen-rake'));
  assert.ok(TERRAIN_KINDS_2D.includes('marble-vein'));
  assert.ok(TERRAIN_KINDS_2D.includes('copper-plate'));
  assert.ok(TERRAIN_KINDS_2D.includes('jade-carving'));
  assert.ok(TERRAIN_KINDS_2D.includes('greek-terracotta'));
  assert.ok(TERRAIN_KINDS_2D.includes('runestone-slate'));
  assert.ok(TERRAIN_KINDS_2D.includes('bamboo-tatami'));
  assert.ok(TERRAIN_KINDS_2D.includes('lava-basalt'));
  assert.ok(TERRAIN_KINDS_2D.includes('coral-reef'));
  assert.ok(TERRAIN_KINDS_2D.includes('stained-cathedral'));
  for (const kind of TERRAIN_KINDS_2D) {
    const mockA = createMockCanvas2D();
    const mockB = createMockCanvas2D();
    paintTerrain2D(mockA.ctx, kind, 48, 48, 4242);
    paintTerrain2D(mockB.ctx, kind, 48, 48, 4242);
    const imgA = mockA.lastImage();
    const imgB = mockB.lastImage();
    assert.ok(imgA && imgB, `${kind} must emit ImageData`);
    assert.equal(imgA.length, 48 * 48 * 4);
    assert.deepEqual(imgA, imgB, `${kind} must be deterministic`);
    let varies = false;
    for (let i = 4; i < imgA.length; i += 4) {
      if (imgA[i] !== imgA[0] || imgA[i + 1] !== imgA[1] || imgA[i + 2] !== imgA[2]) {
        varies = true;
        break;
      }
    }
    assert.equal(varies, true, `${kind} terrain pixels must not be flat`);
  }
});

test('getPalette2DForArtStyle honors lightingMood deltas while studio-flat applies zero delta', () => {
  const base = getPalette2DForArtStyle('hand-painted-parchment');
  const flat = getPalette2DForArtStyle('hand-painted-parchment', 'studio-flat');
  assert.deepEqual(flat, base, 'studio-flat must apply 0 delta');

  const noir = getPalette2DForArtStyle('hand-painted-parchment', 'noir-chiaroscuro');
  assert.notEqual(noir.bgTop, base.bgTop);
  assert.ok(noir.vignette > base.vignette);
  assert.equal(base.grain, 0.08);
  assert.equal(getPalette2DForArtStyle('monochrome-1bit').ditherSteps, 2);
});

test('applyColorPaletteMood2D and desaturateHex honor style-native passthrough, Okabe-Ito, and high-contrast', () => {
  const gray = desaturateHex(0xff0000, 0);
  assert.equal((gray >> 16) & 0xff, (gray >> 8) & 0xff);
  assert.equal((gray >> 8) & 0xff, gray & 0xff);
  assert.equal(desaturateHex(0x38bdf8, 1), 0x38bdf8);

  const base = getPalette2DForArtStyle('neon-cyber');
  assert.equal(applyColorPaletteMood2D(base, 'style-native'), base, 'style-native must be zero-op passthrough');
  assert.equal(applyColorPaletteMood2D(base, 'custom'), base, 'custom must be zero-op passthrough');
  assert.deepEqual(getPalette2DForArtStyle('neon-cyber', undefined, 'style-native'), base);

  const okabe = getPalette2DForArtStyle('neon-cyber', undefined, 'colorblind-okabe-ito');
  assert.equal(okabe.player, 0x56b4e9);
  assert.equal(okabe.enemy, 0xd55e00);
  assert.equal(okabe.pickupCyan, 0x009e73);
  assert.equal(okabe.hazard, 0xcc79a7);
  assert.notEqual(okabe.player, okabe.enemy);
  assert.ok(okabe.bloomIntensity <= 0.26 && okabe.bloomThreshold >= 0.88);

  const hc = applyColorPaletteMood2D(base, 'high-contrast-accessible');
  assert.equal(hc.bgTop, 0x05070c);
  assert.equal(hc.accent, 0xffd600);
  assert.equal(hc.textPrimary, '#ffffff');
  assert.ok(hc.bloomIntensity <= 0.26 && hc.bloomThreshold >= 0.88);
});

test('canvas2d-kit helpers render rounded rects, cards, speech bubbles, hexes, and iso tiles', () => {
  const mock = createMockCanvas2D();
  drawRoundRect2D(mock.ctx, 10, 10, 80, 40, 8);
  assert.ok(mock.ops.includes('arcTo'));

  mock.ops.length = 0;
  drawCard2D(mock.ctx, {
    x: 20, y: 20, w: 140, h: 190,
    title: 'Arcane Bolt', body: 'Deal 6 damage and draw a card from your deck.', cost: 2, selected: true,
  });
  assert.ok(mock.ops.includes('fillText') && mock.ops.includes('stroke') && mock.ops.includes('arc'));

  mock.ops.length = 0;
  drawSpeechBubble2D(mock.ctx, {
    x: 30, y: 40, w: 220, h: 90,
    speaker: 'Captain', text: 'Hold the ridge until the beacon fires!', tailSide: 'bottom',
  });
  assert.ok(mock.ops.includes('lineTo') && mock.ops.includes('fillText'));

  mock.ops.length = 0;
  drawHex2D(mock.ctx, 100, 100, 32, { orientation: 'pointy', elevation: 8, strokeColor: '#fff', highlight: true });
  drawHex2D(mock.ctx, 180, 100, 32, { orientation: 'flat', elevation: 0, fillColor: '#446688' });
  assert.ok(mock.ops.filter((op) => op === 'closePath').length >= 4);

  mock.ops.length = 0;
  drawIsoTile2D(mock.ctx, 200, 140, 32, 16, 12, { topHighlight: '#aaddbb', strokeColor: '#112233' });
  assert.ok(mock.ops.filter((op) => op === 'fill').length >= 3);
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

  // densityScale option scales particle bursts cleanly and clamps to [0.15, 2.0]
  const fxScaled = createCanvas2DFx(64, 8, 4, { densityScale: 0.5 });
  assert.equal(fxScaled.densityScale, 0.5);
  fxScaled.burst(100, 100, { count: 10, lifeSec: 0.3, seed: 7 });
  assert.equal(fxScaled.activeParticles, 5);
  fxScaled.clear();
  fxScaled.setDensityScale(5.0);
  assert.equal(fxScaled.densityScale, 2.0);
  fxScaled.burst(100, 100, { count: 10, lifeSec: 0.3, seed: 7 });
  assert.equal(fxScaled.activeParticles, 20);
  fxScaled.clear();
  const fxMin = createCanvas2DFx({ maxParticles: 64, densityScale: 0.01 });
  assert.equal(fxMin.densityScale, 0.15);
  fxMin.burst(100, 100, { count: 20, lifeSec: 0.3, seed: 7 });
  assert.equal(fxMin.activeParticles, 3);
  fxMin.clear();
  fxMin.burst(100, 100, { count: 10, lifeSec: 0.3, seed: 7, densityScale: 1.5 });
  assert.equal(fxMin.activeParticles, 15);

  const ps = new ParticleSystem2D(256, { densityScale: 0.5 });
  assert.equal(ps.getDensityScale(), 0.5);
  ps.burst('sparks', 0, 0, { count: 14 });
  assert.equal(ps.activeCount, 7);
  ps.clear();
  ps.setDensityScale(9.0);
  assert.equal(ps.getDensityScale(), 2.0);
  ps.burst('sparks', 0, 0, { count: 10 });
  assert.equal(ps.activeCount, 20);
});
