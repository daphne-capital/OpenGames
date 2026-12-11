import assert from 'node:assert/strict';
import test from 'node:test';

import { computeShadowcastFov2D } from '../core/grid-algo.ts';
import {
  drawMinimap2D,
  drawRadarSweep2D,
  type MinimapBlip2D,
  type MinimapOptions2D,
  type RadarEcho2D,
  type RadarSweepOptions2D,
} from './minimap2d.ts';

interface RecordedOp {
  readonly op: string;
  readonly args: readonly number[];
  readonly fillStyle: string;
  readonly strokeStyle: string;
  readonly globalAlpha: number;
}

function createRecordingCanvas2D(): {
  readonly ctx: CanvasRenderingContext2D;
  readonly ops: RecordedOp[];
} {
  const ops: RecordedOp[] = [];
  const state = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
  };
  const rec = (op: string) => (...args: number[]): void => {
    ops.push({
      op,
      args,
      fillStyle: state.fillStyle,
      strokeStyle: state.strokeStyle,
      globalAlpha: state.globalAlpha,
    });
  };
  const ctx = Object.assign(state, {
    save: rec('save'),
    restore: rec('restore'),
    clip: rec('clip'),
    beginPath: rec('beginPath'),
    closePath: rec('closePath'),
    rect: rec('rect'),
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    arcTo: rec('arcTo'),
    arc: rec('arc'),
    fill: rec('fill'),
    stroke: rec('stroke'),
    fillRect: rec('fillRect'),
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ops };
}

test('drawMinimap2D preserves aspect vs stretches and maps blips/camera accurately', () => {
  const worldBounds = { minX: 0, maxX: 200, minY: 0, maxY: 100 };
  const blip: MinimapBlip2D = { x: 100, y: 50, kind: 'ally', radius: 4 };

  const aspectMock = createRecordingCanvas2D();
  const baseOpts: MinimapOptions2D = {
    x: 10, y: 20, w: 120, h: 120, padding: 10, radius: 8,
    worldBounds,
    camera: { x: 100, y: 50, width: 80, height: 40, zoom: 2 },
    blips: [blip],
  };
  drawMinimap2D(aspectMock.ctx, baseOpts);

  // innerW = 100, innerH = 100; spanX = 200, spanY = 100 -> scale = 0.5 -> projW = 100, projH = 50, ox = 20, oy = 55
  assert.ok(aspectMock.ops.some((o) => o.op === 'arcTo'), 'must use drawRoundRect2D');
  assert.ok(aspectMock.ops.some((o) => o.op === 'clip'), 'must clip inner minimap');
  const saves = aspectMock.ops.filter((o) => o.op === 'save').length;
  const restores = aspectMock.ops.filter((o) => o.op === 'restore').length;
  assert.equal(saves, restores, 'save/restore must be balanced');

  const camRect = aspectMock.ops.find((o) => o.op === 'rect');
  assert.ok(camRect, 'camera rect must be drawn');
  // visW = 80/2 = 40 -> 20px, visH = 40/2 = 20 -> 10px, centered at (70, 80)
  assert.ok(Math.abs(camRect.args[0]! - 60) < 1e-6);
  assert.ok(Math.abs(camRect.args[1]! - 75) < 1e-6);
  assert.ok(Math.abs(camRect.args[2]! - 20) < 1e-6);
  assert.ok(Math.abs(camRect.args[3]! - 10) < 1e-6);

  const blipArc = aspectMock.ops.find((o) => o.op === 'arc');
  assert.ok(blipArc);
  assert.ok(Math.abs(blipArc.args[0]! - 70) < 1e-6);
  assert.ok(Math.abs(blipArc.args[1]! - 80) < 1e-6);

  // Stretched mode: sx = 100/200 = 0.5, sy = 100/100 = 1.0 -> camera height doubles to 20px
  const stretchMock = createRecordingCanvas2D();
  drawMinimap2D(stretchMock.ctx, { ...baseOpts, preserveAspect: false });
  const stretchRect = stretchMock.ops.find((o) => o.op === 'rect');
  assert.ok(stretchRect);
  assert.ok(Math.abs(stretchRect.args[2]! - 20) < 1e-6);
  assert.ok(Math.abs(stretchRect.args[3]! - 20) < 1e-6);
});

test('drawMinimap2D renders 3-state fog, terrain, and Uint8Array from computeShadowcastFov2D', () => {
  const mock = createRecordingCanvas2D();
  const terrain = new Uint8Array([1, 1, 1, 0]);
  const fog = new Uint8Array([0, 1, 2, 2]); // shrouded, explored+terrain, visible+terrain, visible+empty
  drawMinimap2D(mock.ctx, {
    x: 0, y: 0, w: 100, h: 100, padding: 0,
    worldBounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
    grid: {
      cols: 2, rows: 2, terrain, fog,
      terrainColor: '#terrain', exploredFogColor: '#explored', shroudedFogColor: '#shroud',
    },
  });

  const rects = mock.ops.filter((o) => o.op === 'fillRect');
  assert.equal(rects.filter((r) => r.fillStyle === '#shroud').length, 1, 'cell 0 shrouded only');
  assert.equal(rects.filter((r) => r.fillStyle === '#terrain').length, 2, 'cells 1 & 2 reveal terrain, cell 0 hidden');
  assert.equal(rects.filter((r) => r.fillStyle === '#explored').length, 1, 'cell 1 gets explored dim');

  // Direct compatibility with computeShadowcastFov2D Uint8Array output
  const fov = computeShadowcastFov2D(
    { x: 2, y: 2 },
    { width: 5, height: 5, radius: 2, isOpaque: (x, y) => x === 3 && y === 2 },
  );
  const fovMock = createRecordingCanvas2D();
  drawMinimap2D(fovMock.ctx, {
    x: 0, y: 0, w: 100, h: 100, padding: 0,
    worldBounds: { minX: 0, maxX: 50, minY: 0, maxY: 50 },
    grid: { cols: fov.width, rows: fov.height, fog: fov.visible, terrain: fov.visible },
  });
  assert.ok(fovMock.ops.some((o) => o.op === 'fillRect'));
});

test('drawMinimap2D draws chevrons, objective diamonds, edge-clamped blips, and ignores degenerate inputs', () => {
  const mock = createRecordingCanvas2D();
  drawMinimap2D(mock.ctx, {
    x: 0, y: 0, w: 100, h: 100, padding: 10,
    worldBounds: { minX: 0, maxX: 80, minY: 0, maxY: 80 },
    clampBlips: true,
    gridLineColor: 'rgba(255,255,255,0.1)',
    blips: [
      { x: 40, y: 40, kind: 'player', headingRad: 0, radius: 5 },
      { x: 20, y: 20, kind: 'objective', radius: 4 },
      { x: 999, y: -500, kind: 'enemy', radius: 4 },
      { x: Number.NaN, y: 10, kind: 'pickup' },
    ],
  });

  // Player chevron nose points east (+x) from center (50, 50)
  const chevronMove = mock.ops.find((o) => o.op === 'moveTo' && o.fillStyle === '#38bdf8');
  assert.ok(chevronMove, 'directional player chevron must be drawn');
  assert.ok(chevronMove.args[0]! > 55 && Math.abs(chevronMove.args[1]! - 50) < 1e-6);

  // Objective diamond drawn as polygon (moveTo + 3 lineTo) without arc
  const objMoves = mock.ops.filter((o) => o.op === 'moveTo' && o.fillStyle === '#facc15');
  assert.equal(objMoves.length, 1);

  // Out-of-bounds enemy blip clamped to [ox + br, ox + projW - br] = [14, 86]
  const enemyArc = mock.ops.find((o) => o.op === 'arc' && o.fillStyle === '#f87171');
  assert.ok(enemyArc, 'clamped enemy blip must render');
  assert.equal(enemyArc.args[0], 86);
  assert.equal(enemyArc.args[1], 14);

  // Degenerate dimensions exit cleanly without drawing
  const emptyMock = createRecordingCanvas2D();
  drawMinimap2D(emptyMock.ctx, {
    x: 0, y: 0, w: 0, h: 100,
    worldBounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
  });
  assert.equal(emptyMock.ops.length, 0);
});

test('drawRadarSweep2D renders bezel, rings, crosshairs, sweep wedge, pulse rings, and lag-decaying contacts', () => {
  const mock = createRecordingCanvas2D();
  mock.ctx.globalAlpha = 0.8;

  // Sweep pointing at angle = 0.25 rad (clockwise).
  // Contact A at angle = 0.15 (tiny lag = 0.10 rad -> bright, small echo ring).
  // Contact B at angle = -1.75 (large lag = 2.00 rad -> dimmer, larger echo ring).
  // Contact C outside range -> skipped.
  const contactA: RadarEcho2D = { x: Math.cos(0.15) * 50, y: Math.sin(0.15) * 50, color: '#ffaa00', radius: 3 };
  const contactB: RadarEcho2D = { x: Math.cos(-1.75) * 50, y: Math.sin(-1.75) * 50, color: '#00aaff', radius: 3 };
  const contactOut: RadarEcho2D = { x: 250, y: 0, color: '#ff00ff' };

  const opts: RadarSweepOptions2D = {
    cx: 120, cy: 120, radius: 80,
    sweepAngleRad: 0.25,
    range: 100,
    rangeRings: 3,
    echoRings: [0.25, 0.7],
    contacts: [contactA, contactB, contactOut],
  };
  drawRadarSweep2D(mock.ctx, opts);

  assert.equal(mock.ctx.globalAlpha, 0.8, 'globalAlpha must be restored cleanly');
  const saves = mock.ops.filter((o) => o.op === 'save').length;
  const restores = mock.ops.filter((o) => o.op === 'restore').length;
  assert.equal(saves, restores, 'save/restore must be balanced');

  // Verify leading beam line matches sweepAngleRad = 0.25
  const beamEnd = mock.ops.find(
    (o) => o.op === 'lineTo' && Math.abs(o.args[0]! - (120 + Math.cos(0.25) * 80)) < 1e-6,
  );
  assert.ok(beamEnd, 'leading sweep beam edge must match sweepAngleRad');

  // Contact A vs Contact B alpha and expanding echo ring radius decay by angular lag
  const dotA = mock.ops.find((o) => o.op === 'arc' && o.fillStyle === '#ffaa00');
  const dotB = mock.ops.find((o) => o.op === 'arc' && o.fillStyle === '#00aaff');
  assert.ok(dotA && dotB, 'in-range contacts must render');
  assert.ok(dotA.globalAlpha > dotB.globalAlpha, 'fresher contact A must have higher alpha than lagging contact B');

  const ringA = mock.ops.find((o) => o.op === 'arc' && o.strokeStyle === '#ffaa00' && o.args[2]! > 3);
  const ringB = mock.ops.find((o) => o.op === 'arc' && o.strokeStyle === '#00aaff' && o.args[2]! > 3);
  assert.ok(ringA && ringB, 'contacts must render expanding echo rings');
  assert.ok(ringB.args[2]! > ringA.args[2]!, 'lagging contact B must have wider expanded echo ring than fresh contact A');

  assert.equal(mock.ops.some((o) => o.fillStyle === '#ff00ff'), false, 'out-of-range contact must be skipped');
});

test('drawRadarSweep2D supports timeSec * sweepSpeedRad, numeric echoRings count, echoRing: false, and guards radius <= 0', () => {
  const mock = createRecordingCanvas2D();
  drawRadarSweep2D(mock.ctx, {
    cx: 64, cy: 64, radius: 50,
    timeSec: 1.5,
    sweepSpeedRad: -2.0,
    echoRings: 2,
    showCrosshairs: false,
    originX: 100, originY: 100, range: 200,
    contacts: [{ x: 140, y: 100, color: '#eeff00', echoRing: false }],
  });
  // Numeric echoRings: 2 should emit 2 pulse arcs before sweep wedge
  assert.ok(mock.ops.filter((o) => o.op === 'arc').length >= 6);
  // Contact with echoRing: false should not emit stroke with its color
  assert.equal(mock.ops.some((o) => o.op === 'stroke' && o.strokeStyle === '#eeff00'), false);

  const zeroMock = createRecordingCanvas2D();
  drawRadarSweep2D(zeroMock.ctx, { cx: 50, cy: 50, radius: 0 });
  assert.equal(zeroMock.ops.length, 0);
});
