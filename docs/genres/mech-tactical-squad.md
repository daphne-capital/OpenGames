# Genre Playbook — Mech Tactical Squad & Turn Grid (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for turn-based squad mechs, armored directional facing, reactor heat management, and grid knockback tactics.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id tactical-srpg --art sci-fi-industrial --play turn-based --mode 2d --quality polished` (also `--art tactical-clean | isometric-diorama | blueprint-schematic --mode 3d`)
- **Core Engine Primitives**: `@engine` (`findPathGrid`, `findPathHex`, `bfsReachable`, `computeShadowcastFov2D`, `lineOfSightBresenham2D`, `dijkstraMap2D`, `createTurnQueue`, `createStatusEffectManager`, `createFsm`, `createTimeline`, `createTweenManager`, `createHistoryStack`, `createInventory`, `createRegistry`, `createJuice`, `resolveTelegraphSec`, `visionConeCheck2D`, `clamp`, `dist2D`, `normalizeSafe2D`, `createAudioDirector`, `audio.sfx`); `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `CameraRig2D`, `Tilemap2D`, `drawTilemap2D`, `drawIsoTile2D`, `drawHex2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `ParticleSystem2D`, `createCanvas2DFx`); `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `createAnimationController3D`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`, `createBurstParticles3D`, `createTrailRibbon3D`, `QualityGovernor`)

## Squad Grid, Heat, Knockback & AI Loop
- **Squad Positioning & Fog of War**: Compute AP move ranges and cover routes with `bfsReachable` / `findPathGrid` (`findPathHex` for hex boards), refresh team sightlines via `computeShadowcastFov2D`, and sequence turns with `createTurnQueue` (+ 1-step preview undo via `createHistoryStack`).
- **Armor, Heat & Knockback**: Track overheat, armor-shred, EMP-stun, and coolant buffs with `createStatusEffectManager`; resolve directional armor mitigation (front > flank > rear), reactor heat spikes, and wall-slam knockback vectors deterministically using `normalizeSafe2D`, `dist2D`, and `clamp`.
- **Enemy Flanking AI**: Drive enemy mechs with `createFsm` (`overwatch` -> `flank` -> `telegraph` -> `strike` -> `vent`), scoring exposed rear/side arcs via `dijkstraMap2D`, `lineOfSightBresenham2D`, and `visionConeCheck2D`.
- **Attack Telegraphs (`>= 0.50s`)**: Lock target tiles, artillery blast zones, and railgun lines for at least `0.50s` (`resolveTelegraphSec` + `createTimeline`) with pulsing danger overlays and `audio.sfx('alarm')` before firing (`audio.sfx('laser' | 'shoot' | 'explosion' | 'hit')`).

## Visual & Feel Checklist
- **Framing, Terrain & Lighting**: Frame mechs at **`>= 40–64 px`** (`focalSubjectSizePx >= 36`) with distinct chassis silhouettes, directional facing chevrons, and contact shadows across **`>= 3–5`** layers (`bakeTerrainTexture2D` / `bakeProceduralSurface` / `bakeProceduralPbrMaterial`), keeping bloom tight (`threshold >= 0.88`, `strength <= 0.24`, or `0` for blueprint/Canvas2D).
- **Bespoke `mountHud` & Impact Juice**: Mount a tactical mech-bay HUD via `cartridge.mountHud` (turn-order strip, AP pips, directional armor arcs, heat gauge, weapon/coolant `createInventory`), paired with knockback slide tweens (`createTweenManager`), `createJuice` screen trauma, and `ParticleSystem2D` / `createBurstParticles3D` thermal vents.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep grid occupancy, `findPathGrid`, `computeShadowcastFov2D`, `createStatusEffectManager`, `createFsm` AI, and armor/heat/knockback resolution pure inside `src/sim/` using `ctx.rng` (zero `Math.random()`, DOM, or renderer imports).
- **Skill-Scaled Agency**: In `botInput`, scale `ctx.skill` (`0.9` takes high-cover flanks, pushes enemies into hazards/walls, and vents before overheating; `0.25` marches into overwatch and redlines heat) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear skill gradient.
