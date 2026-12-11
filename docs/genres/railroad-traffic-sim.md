# Genre Playbook — Railroad Tycoon & Air Traffic Control (`genreProfile: 'physics-builder'`)

Opt-in craft guide for railroad switchyards, freight logistics tycoons, and air traffic approach control.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id train-railroad-tycoon --art tabletop-wood --play realtime-with-pause --mode 2d`
- **Core Engine Primitives**: `@engine`: `createMarketEconomy`, `createWaveDirector`, `createQuestTracker`, `createScoreTracker`, `createTimeline`, `dijkstraMap2D`, `findPathGrid`, `patrolRoute2D`, `SpatialHash2D`, `createFsm`, `createHistoryStack`, `createRegistry`, `createSaveStore`, `createJuice`, `createAudioDirector`; `@engine/2d`: `createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `ParticleSystem2D`, `createCanvas2DFx`; `@engine/3d`: `createStage3D`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`, `TacticalOverlay3D`
- **Inputs & Controls**: Left-click switches/runways or drag approach splines, right-click hold/cancel (`input.secondaryPressed`), `Space` tactical pause, `Z`/`Y` undo via `createHistoryStack`.

## Routing, Signals & Throughput Economy
- **Route Splines & Junction Switching**: Track directed spline segments, turnout frogs, and runway holding patterns (`patrolRoute2D`, `findPathGrid`, `dijkstraMap2D`); animate switch levers and clear occupied-block locks via `createFsm`.
- **Collision Telegraph Rings (`>= 0.50s`)**: Query `SpatialHash2D` lookahead arcs every tick and expand amber/crimson separation rings + `audio.sfx('alarm')` at least `0.50s–1.20s` before any derailment or mid-air breach.
- **Throughput Economy (`createMarketEconomy`)**: Price freight/passenger deliveries, fuel/track upkeep, and peak-slot congestion multipliers via `createMarketEconomy`, paired with `createQuestTracker` charter contracts and `createScoreTracker` on-time streaks.
- **Escalating Rush Waves (`createWaveDirector`)**: Drive morning commuter surges, storm reroutes, and VIP express arrivals via `createWaveDirector` + `createTimeline` dispatch schedules with breather windows to expand sidings.

## Visual & Feel Checklist
- **Diorama / Radar Readability (`>= 3` Layers, `focalSubjectSizePx >= 36`)**: Render locomotives/aircraft (`>= 40–64 px` with distinct cargo/altitude silhouettes and contact shadows) over `bakeTerrainTexture2D` / `bakeProceduralSurface` / `bakeProceduralPbrMaterial` maps (`bloomStrength <= 0.16` or `0` for tabletop/blueprint).
- **Signal & Telemetry Juice**: Draw dashed vector path previews, glowing block occupancy bars, `ParticleSystem2D` / `createCanvas2DFx` steam/contrails (`createTrailRibbon3D` in 3D), and bespoke `mountHud` departure boards + `coin`/`chime`/`woodTap` cues.

## Bot / Sim Contract
- Keep spline/junction states, `createMarketEconomy`, `createWaveDirector`, and `SpatialHash2D` collision checks pure and deterministic inside `src/sim/` (persist unlocked corridors/highscores outside `src/sim/` via `createSaveStore`).
- Scale `botInput` with `ctx.skill`: `0.9` flips turnouts proactively, holds slower freight on sidings, and clears high-value `createQuestTracker` expresses, while `0.25` leaves conflicting switches (`expert.avgScore >> idle.avgScore` in `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json`).
