import assert from 'node:assert/strict';
import test from 'node:test';

import { CameraRig2D } from './camera-and-tiles2d.ts';
import {
  axialToPixelHex2D,
  computeMultiTargetBounds2D,
  computeParallaxOffset2D,
  isoToWorld2D,
  pixelToAxialHex2D,
  worldToIso2D,
  type HexOrientation,
  type HexProjectionOpts,
  type IsoProjectionOpts,
  type MultiTargetBounds2D,
  type ParallaxResult2D,
} from './camera-rig-ext2d.ts';

const HEX_DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

test('worldToIso2D and isoToWorld2D project diamond tiles and round-trip with elevation and origin', () => {
  const opts: IsoProjectionOpts = {
    tileWidth: 64,
    tileHeight: 32,
    originX: 400,
    originY: 120,
    elevationScale: 16,
  };

  // Origin tile (0, 0) maps to (originX, originY)
  assert.deepEqual(worldToIso2D(0, 0, opts), { x: 400, y: 120 });

  // Adjacent tiles align cleanly with drawIsoTile2D diamond half-extents (halfW=32, halfH=16)
  assert.deepEqual(worldToIso2D(1, 0, opts), { x: 432, y: 136 });
  assert.deepEqual(worldToIso2D(0, 1, opts), { x: 368, y: 136 });
  assert.deepEqual(worldToIso2D(1, 1, opts), { x: 400, y: 152 });

  // Elevation shifts screen Y upward by elevation * elevationScale
  const elevated = worldToIso2D(2.5, -1.25, opts, 3);
  assert.equal(elevated.x, 400 + 3.75 * 32);
  assert.equal(elevated.y, 120 + 1.25 * 16 - 48);

  // Exact round-trip across fractional & negative coordinates and elevations
  const samples: readonly (readonly [number, number, number])[] = [
    [0, 0, 0],
    [3, 5, 0],
    [-4.5, 2.25, 1.5],
    [7.125, -3.75, -2],
  ];
  for (const [wx, wy, wz] of samples) {
    const iso = worldToIso2D(wx, wy, opts, wz);
    const back = isoToWorld2D(iso.x, iso.y, opts, wz);
    assert.ok(Math.abs(back.x - wx) < 1e-12, `expected wx=${wx}, got ${back.x}`);
    assert.ok(Math.abs(back.y - wy) < 1e-12, `expected wy=${wy}, got ${back.y}`);
  }

  // Degenerate dimensions guard cleanly without NaN/Infinity
  assert.deepEqual(isoToWorld2D(100, 200, { tileWidth: 0, tileHeight: 32 }), { x: 0, y: 0 });
  assert.deepEqual(isoToWorld2D(100, 200, { tileWidth: 64, tileHeight: -10 }), { x: 0, y: 0 });
  assert.deepEqual(worldToIso2D(Number.NaN, 2, { tileWidth: 64, tileHeight: 32 }), { x: -64, y: 32 });
});

test('axialToPixelHex2D and pixelToAxialHex2D match pointy/flat geometry and cube-round interior picks', () => {
  const orientations: readonly HexOrientation[] = ['pointy', 'flat'];
  const radius = 36;
  const expectedNeighborDist = Math.sqrt(3) * radius;

  for (const orientation of orientations) {
    const opts: HexProjectionOpts = { radius, orientation, originX: 250, originY: -90 };
    const center = axialToPixelHex2D(0, 0, opts);
    assert.deepEqual(center, { x: 250, y: -90 });

    // Every axial neighbor in HEX_DIRS must sit at distance sqrt(3) * radius
    for (const [dq, dr] of HEX_DIRS) {
      const n = axialToPixelHex2D(dq, dr, opts);
      const dist = Math.hypot(n.x - center.x, n.y - center.y);
      assert.ok(
        Math.abs(dist - expectedNeighborDist) < 1e-9,
        `${orientation} neighbor (${dq},${dr}) distance ${dist} !== ${expectedNeighborDist}`,
      );
    }

    // Round-trip every cell in [-4..4]^2, both exact center and interior jitter offsets
    for (let q = -4; q <= 4; q += 1) {
      for (let r = -4; r <= 4; r += 1) {
        const p = axialToPixelHex2D(q, r, opts);
        assert.deepEqual(pixelToAxialHex2D(p.x, p.y, opts), { q, r });
        for (let a = 0; a < 6; a += 1) {
          const rad = (a * Math.PI) / 3 + 0.2;
          const picked = pixelToAxialHex2D(p.x + Math.cos(rad) * radius * 0.45, p.y + Math.sin(rad) * radius * 0.45, opts);
          assert.deepEqual(picked, { q, r });
        }
      }
    }
  }

  // Verify default orientation is 'pointy' and zero/invalid radius returns origin cell cleanly
  assert.deepEqual(axialToPixelHex2D(1, 0, { radius: 20 }), axialToPixelHex2D(1, 0, { radius: 20, orientation: 'pointy' }));
  assert.deepEqual(pixelToAxialHex2D(123, 456, { radius: 0 }), { q: 0, r: 0 });
  assert.deepEqual(pixelToAxialHex2D(123, 456, { radius: Number.NaN }), { q: 0, r: 0 });
});

test('computeParallaxOffset2D preserves world-space parallax invariant and wraps tiled scroll cleanly', () => {
  const anchorX = 100;
  const anchorY = 50;
  const camX = 300;
  const camY = 170;

  // Sky layer (factor = 0): screen position stays locked as camera moves
  const sky: ParallaxResult2D = computeParallaxOffset2D(camX, camY, { factorX: 0, anchorX, anchorY });
  assert.deepEqual(sky, { x: 200, y: 120, scrollX: 0, scrollY: 0 });

  // Gameplay plane (factor = 1): zero world offset, 1:1 scroll
  const world = computeParallaxOffset2D(camX, camY, { factorX: 1, anchorX, anchorY });
  assert.deepEqual(world, { x: 0, y: 0, scrollX: 200, scrollY: 120 });

  // Distant mountain layer with independent X/Y factors
  const mountains = computeParallaxOffset2D(camX, camY, { factorX: 0.25, factorY: 0.5, anchorX, anchorY });
  assert.deepEqual(mountains, { x: 150, y: 60, scrollX: 50, scrollY: 60 });
  // Screen position invariant: (baseX + offset.x) - camX == (baseX - anchorX) - (camX - anchorX) * factorX
  const baseX = 500;
  assert.equal(baseX + mountains.x - camX, baseX - anchorX - (camX - anchorX) * 0.25);

  // Foreground layer (factor > 1) moves faster than camera
  const fg = computeParallaxOffset2D(camX, camY, { factorX: 1.5, anchorX, anchorY });
  assert.deepEqual(fg, { x: -100, y: -60, scrollX: 300, scrollY: 180 });

  // Negative & positive scroll wrapping always stays in [0, wrapSpan)
  const wrappedNeg = computeParallaxOffset2D(-50, -30, { factorX: 0.5, wrapWidth: 64, wrapHeight: 32 });
  assert.equal(wrappedNeg.scrollX, 39); // -25 mod 64 = 39
  assert.equal(wrappedNeg.scrollY, 17); // -15 mod 32 = 17
  const wrappedPos = computeParallaxOffset2D(512, 128, { factorX: 0.5, wrapWidth: 64, wrapHeight: 32 });
  assert.equal(wrappedPos.scrollX, 0);
  assert.equal(wrappedPos.scrollY, 0);
});

test('computeMultiTargetBounds2D frames targets with radii, padding, zoom clamps, and WorldBounds', () => {
  // Exact fit: spanX = (600 + 20) - (0 - 20) = 640, padding = 0 -> zoom = 1280 / 640 = 2.0
  const fit: MultiTargetBounds2D = computeMultiTargetBounds2D(
    [
      { x: 0, y: 100, radius: 20 },
      { x: 600, y: 100, radius: 20 },
    ],
    { viewWidth: 1280, viewHeight: 720, minZoom: 0.25, maxZoom: 3 },
  );
  assert.equal(fit.targetCount, 2);
  assert.equal(fit.x, 300);
  assert.equal(fit.y, 100);
  assert.equal(fit.width, 640);
  assert.equal(fit.height, 40);
  assert.equal(fit.zoom, 2);

  // Asymmetric paddingX / paddingY expands required span and reduces zoom
  const padded = computeMultiTargetBounds2D(
    [
      { x: 0, y: 0 },
      { x: 640, y: 0 },
    ],
    { viewWidth: 1280, viewHeight: 720, paddingX: 160, paddingY: 80, maxZoom: 3 },
  );
  // spanX = 960 -> zoomX = 1280 / 960 = 4/3
  assert.ok(Math.abs(padded.zoom - 4 / 3) < 1e-12);

  // Extreme separation clamps to minZoom; single point clamps to maxZoom
  const far = computeMultiTargetBounds2D(
    [{ x: -5000, y: 0 }, { x: 5000, y: 0 }],
    { viewWidth: 1280, viewHeight: 720, minZoom: 0.3, maxZoom: 2 },
  );
  assert.equal(far.zoom, 0.3);

  const single = computeMultiTargetBounds2D(
    [{ x: 42, y: -18 }],
    { viewWidth: 1280, viewHeight: 720, minZoom: 0.3, maxZoom: 1.75 },
  );
  assert.equal(single.zoom, 1.75);
  assert.equal(single.x, 42);
  assert.equal(single.y, -18);

  // WorldBounds clamping matches CameraRig2D exactly
  const bounds = { minX: 0, maxX: 2000, minY: 0, maxY: 1200 };
  const corner = computeMultiTargetBounds2D(
    [{ x: 20, y: 15 }, { x: 80, y: 45 }, { x: Number.NaN, y: 500 }],
    { viewWidth: 1280, viewHeight: 720, minZoom: 0.5, maxZoom: 1, bounds },
  );
  assert.equal(corner.targetCount, 2);
  assert.equal(corner.zoom, 1);
  assert.equal(corner.x, 640);
  assert.equal(corner.y, 360);

  const rig = new CameraRig2D({ viewWidth: 1280, viewHeight: 720, bounds });
  rig.zoom = corner.zoom;
  rig.snap(50, 30);
  assert.equal(corner.x, rig.x);
  assert.equal(corner.y, rig.y);

  // Small world (viewport larger than bounds) centers on world midpoint
  const smallWorld = computeMultiTargetBounds2D(
    [{ x: 10, y: 10 }],
    { viewWidth: 1280, viewHeight: 720, minZoom: 0.5, maxZoom: 1, bounds: { minX: 0, maxX: 400, minY: 0, maxY: 300 } },
  );
  assert.equal(smallWorld.x, 200);
  assert.equal(smallWorld.y, 150);

  // Empty & all-non-finite targets fall back cleanly
  const empty = computeMultiTargetBounds2D(
    [{ x: Number.NaN, y: 0 }, { x: 10, y: Infinity }],
    { viewWidth: 1280, viewHeight: 720, fallbackX: 90, fallbackY: 120, minZoom: 1.2, maxZoom: 2 },
  );
  assert.equal(empty.targetCount, 0);
  assert.equal(empty.x, 90);
  assert.equal(empty.y, 120);
  assert.equal(empty.zoom, 1.2);
});
