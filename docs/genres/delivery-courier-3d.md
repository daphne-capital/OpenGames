# Genre Playbook — 3D Delivery Courier & Route Navigation (`genreProfile: 'avatar-action'`)

Opt-in craft guide for 3D courier traversal, spline-road terrain navigation, cargo balance, and timed delivery contracts.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id delivery-courier-3d --art vaporwave-mallsoft --play vehicle-steering --camera over-the-shoulder-3d --mode 3d --quality polished` (also `--art sunny-stylized | sci-fi-industrial | neon-noir-rain`)
- **Core Engine Primitives**: `@engine` (`createSpline3D`, `createQuestTracker`, `createScoreTracker`, `createInventory`, `createFsm`, `createJuice`, `springStep`, `resolveTelegraphSec`, `createSaveStore`, `clamp`, `lerp`, `damp`, `wrapAngle`, `dist3D`, `normalizeSafe3D`, `createAudioDirector`, `audio.sfx`, `audio.playTone`); `@engine/2d` (`drawMinimap2D`); `@engine/3d` (`THREE`, `createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `createInstancedGlbBatch`, `bakeProceduralPbrMaterial`, `buildProceduralEnvMap3D`, `Heightfield3D`, `resolveSphereAABB3D`, `raycastAABB3D`, `TacticalOverlay3D`, `createTrailRibbon3D`, `createBurstParticles3D`, `QualityGovernor`)

## Terrain Roads, Cargo Balance & Timed Contracts
- **Spline Roads & Terrain (`createSpline3D` + `Heightfield3D`)**: Author highway and trail centerlines with `createSpline3D` (`frameAtDistance`, `sampleAtDistance`, `nearestPoint`), build continuous roadbed strips via `THREE.BufferGeometry` + `bakeProceduralPbrMaterial`, and snap terrain/wheels with `Heightfield3D.snapToGround` and `resolveSphereAABB3D`.
- **Cargo Weight & Tilt Balance**: Scale courier acceleration, braking distance, and cornering roll torque from carried parcel load (`createInventory`); damp lateral tilt with `damp` and trigger `createJuice` rattle + parcel-integrity loss when off-road bumps or tight hairpins exceed the stability threshold.
- **Timed Route Contracts (`createQuestTracker`)**: Chain pickup -> transit -> dropoff legs via `createQuestTracker` (`sequential: true`, `timeLimitSec`, `recordEvent`, `step(dt)`), scoring streak bonuses and par splits with `createScoreTracker` while broadcasting **`>= 0.50s`** (`resolveTelegraphSec`) traffic/landslide hazard telegraphs.
- **Radar & Waypoint Guidance (`drawMinimap2D` + `TacticalOverlay3D`)**: Render an aspect-preserving route radar onto `stage.overlay.ctx` with `drawMinimap2D` (courier heading chevron, pickup/dropoff `objective` diamonds, hazard blips) paired with 3D-projected dropzone brackets in `TacticalOverlay3D`.

## Visual & Feel Checklist
- **Framing, 5-Layer Depth & Lighting**: Frame the courier/vehicle at **`>= 48 px`** across **`>= 5`** depth layers (sky dome + `buildProceduralEnvMap3D`, horizon landmarks, `Heightfield3D` terrain + spline roads, contact shadows + sculpted `.glb.gz` courier/props via `loadNormalizedGlb`, `createTrailRibbon3D` / `createBurstParticles3D`), keeping bloom tight (`threshold >= 0.88`, `strength <= 0.26`).
- **Over-the-Shoulder Chase, Bespoke HUD & Audio**: Drive spring-damped chase framing with `springStep`, mount a dispatch `mountHud` (cargo load/tilt meter, contract timer, speed, `drawMinimap2D` radar), and modulate `audio.playTone` motor hum by speed alongside `audio.sfx('dash' | 'hit' | 'coin' | 'alarm' | 'victory')`.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep `createSpline3D`, cargo tilt physics, `createQuestTracker`, and `createScoreTracker` pure inside `src/sim/` using `@engine` + `ctx.rng` (zero `Math.random()`, DOM, or `@engine/3d` runtime imports).
- **Skill-Scaled Agency**: In `botInput`, steer along `createSpline3D` lookahead tangents (`skill=0.9` brakes before tight curves, picks high-payout fragile routes, and stabilizes cargo tilt; `skill=0.25` overshoots corners and drops parcels) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
