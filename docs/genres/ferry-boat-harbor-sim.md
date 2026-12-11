# Genre Playbook — Ferry Boat & Harbor Logistics Sim (`genreProfile: 'physics-builder'`)

Opt-in craft guide for archipelago ferry piloting, harbor berth queues, cargo/passenger manifests, and fog-radar navigation.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id ferry-boat-harbor-sim --art cartographic-atlas --play vehicle-steering --camera top-down-rotating --mode 2d --quality polished` (alternates: `--art cel-oceanic | blueprint-schematic`, `--mode canvas2d | 3d`)
- **Core Engine Primitives**: `@engine` (`createSpline2D`, `createInventory`, `createTurnQueue`, `createWaveDirector`, `createMarketEconomy`, `createQuestTracker`, `createScoreTracker`, `createFogOfWar2D`, `generateIslandMap`, `findPathGrid`, `dijkstraMap2D`, `SpatialHash2D`, `createFsm`, `resolveTelegraphSec`, `arrive2D`, `damp`, `wrapAngle`, `normalizeSafe2D`, `createJuice`, `createSaveStore`, `createAudioDirector` / `audio.sfx` / `audio.playTone`); `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `CameraRig2D`, `Tilemap2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `ParticleSystem2D`, `createCanvas2DFx`, `drawRadarSweep2D`, `drawMinimap2D`, `drawNineSlice`, `overlapCircle2D`); `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`, `TacticalOverlay3D`)
- **Inputs**: Throttle/reverse, rudder steer, berth dock/load action, radar ping/horn, and optional waypoint click (`touchLayout: 'stick-buttons'`).

## Hull Physics, Routes, Queues & Radar
- **Hull Wake & Rudder Drag**: Integrate forward propeller thrust against lateral keel drag (`damp`, `normalizeSafe2D`), angular rudder inertia (`wrapAngle`), and gentle pier slip braking via `arrive2D`; emit velocity-scaled stern V-wakes (`ParticleSystem2D` / `createTrailRibbon3D`).
- **Archipelago Spline Routes (`createSpline2D`)**: Thread shipping lanes and auto-ferry convoys through `generateIslandMap` channels via `createSpline2D` (`sampleAtDistance`, `frameAtDistance`, `nearestPoint`) and `findPathGrid` / `dijkstraMap2D` shoal avoidance.
- **Passenger & Cargo Queues (`createInventory` & `createTurnQueue`)**: Pace commuter surges and freight rushes with `createWaveDirector`, rotate dock berth priority via `createTurnQueue`, manage deck/hold manifest capacity atomically in `createInventory`, and price urgent island charters via `createMarketEconomy` + `createQuestTracker`.
- **Weather Fog, Radar & Telegraphs (`drawRadarSweep2D`)**: Track drifting fog banks in `createFogOfWar2D`, render rotating harbor radar echoes via `drawRadarSweep2D` + `drawMinimap2D`, and broadcast `>= 0.50s` (`resolveTelegraphSec`) squall/traffic collision warnings via `SpatialHash2D` + `audio.sfx('alarm')`.

## Visual & Feel Checklist
- **Depth, Scale & Lighting (`>= 48 px`, `5` Layers)**: Frame ferries at `>= 48–72 px` across `5` depth layers (`bakeTerrainTexture2D` `water-ripples`/`paper-grain` or `bakeProceduralSurface('water' | 'parchment')` -> shoal contours -> wakes & buoys -> articulated hull/bridge -> drifting fog & lighthouse beams; `bloomStrength: 0` on `cartographic-atlas` or `<= 0.16`).
- **Bespoke `mountHud` & Maritime Audio**: Mount a brass-chart helm `src/ui/hud.ts` (`drawNineSlice` manifest cards, `drawRadarSweep2D` scope, knot/rudder dial, pier queue badges); layer `audio.sfx('splash' | 'woodTap' | 'coin' | 'chime' | 'alarm')` with low-brass `audio.playTone` foghorns and subtle `createJuice` docking thuds.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep hull drag, `createSpline2D` lane checks, `createInventory` holds, `createMarketEconomy`, and `createFogOfWar2D` strictly pure inside `src/sim/` using `ctx.rng` (persist unlocked routes/upgrades outside `src/sim/` via `createSaveStore`).
- **Skill-Scaled Agency**: In `botInput`, scale `ctx.skill` (`0.9` tracks `createSpline2D` channel frames, brakes smoothly into highest-value `createQuestTracker` berths, and dodges `SpatialHash2D` traffic in fog; `0.25` oversteers turns and misses quay windows) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves strong score separation.
