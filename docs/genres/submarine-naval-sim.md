# Genre Playbook — Submarine Sonar & Naval Combat (`genreProfile: 'tactical-strategy'` or `'avatar-action'`)

Opt-in craft guide for silent-running submarine hunts, acoustic bearing plots, and buoyant surface-fleet naval engagements.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id submarine-sonar-sim --art bioluminescent-abyss --mode canvas2d --quality polished` (surface combat: `--genre-id naval-maritime-combat --art cel-oceanic | blueprint-schematic --mode 2d | 3d`)
- **Core Engine Primitives**: `@engine` (`createFsm`, `springStep`, `damp`, `wrapAngle`, `dist2D`, `normalizeSafe2D`, `SpatialHash2D`, `Pool`, `resolveTelegraphSec`, `visionConeCheck2D`, `pursue2D`, `flee2D`, `findPathGrid`, `generateCellularCave`, `generateIslandMap`, `createInventory`, `createJuice`, `createTweenManager`, `createAudioDirector`, `createSaveStore`); `@engine/2d` (`createStageCanvas2D`, `Stage2D`, `CameraRig2D`, `Tilemap2D`, `raycastTilemap2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `createCanvas2DFx`, `bakeTerrainTexture2D`); `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`, `createTrailRibbon3D`)

## Acoustic Stealth, Buoyancy & Combat Loop
- **Sonar Ping Echoes & Bearing Gauges**: Cast active pings and passive listening cones via `raycastTilemap2D` and `visionConeCheck2D`; render decaying `createCanvas2DFx` echo rings, terrain occlusion shadows, and degree-ticked bearing gauges around the helm.
- **Hull Buoyancy & Rudder Drag**: Model ballast depth trim with `springStep` / `damp` and ship turning inertia via `wrapAngle` + lateral keel drag (`normalizeSafe2D`) across `generateCellularCave` trenches or `generateIslandMap` archipelagos.
- **Stealth Acoustic Signature**: Sum propeller cavitation, ballast venting, and active pings into a dB signature; drive enemy `createFsm` (`patrol` -> `investigate` -> `prosecute` -> `evade`) and track acoustic decoys or flares in `createInventory`.
- **Torpedo Lead Telegraphs (`>= 0.50s`)**: Wire-guided `pursue2D` torpedoes, depth charges, and broadside salvos MUST broadcast a **`>= 0.50s`** (`resolveTelegraphSec`) bearing-corridor line or splash reticle plus `alarm` / lock tone before impact.

## Visual & Feel Checklist
- **Framing, Water Depth & Lighting**: Frame submarines and warships **`>= 48 px`** (`avatar-action` across `>= 5` depth layers) or **`>= 36 px`** (`tactical-strategy` across `>= 3` scope layers); layer `bakeProceduralSurface('water' | 'blueprint')` or `bakeTerrainTexture2D` (`water-ripples`), wake trails (`createTrailRibbon3D`), and tight HDR bloom (`threshold >= 0.88`, `strength <= 0.24`, or `0` for crisp blueprint/Canvas2D).
- **Bespoke `mountHud` & Audio**: Mount a phosphor sonar-scope dial or brass engine-order telegraph via `cartridge.mountHud` (bearing ring, depth/pressure gauge, acoustic dB meter, torpedo tubes) paired with `audio.sfx('splash' | 'alarm' | 'explosion' | 'chime')` and `createJuice` hull-creak trauma.

## Bot & Sim Contract
- **Pure Deterministic Sim**: Keep sonar raycasts, buoyancy drag, acoustic dB thresholds, and `createFsm` hunts strictly pure inside `src/sim/` using `ctx.rng` (zero `Math.random()`, DOM, or renderer imports).
- **Skill-Scaled Agency**: In `botInput`, scale `ctx.skill` (`0.9` holds silent depth, leads `pursue2D` torpedo solutions, threads `findPathGrid` channels, and breaks lock with `flee2D` + decoys; `0.25` spams loud active pings and holds steady course) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves clear skill separation.
