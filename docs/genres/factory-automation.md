# Genre Playbook — Factory & Logistics Automation (`genreProfile: 'physics-builder'`)

Opt-in craft guide for conveyor-belt factories, pipe networks, supply-chain logistics, and modular machine builders.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --genre-id factory-automation --art blueprint-schematic --physics belt-graph-flow --play realtime-with-pause --mode 2d`
- **Core Engine Primitives**: `@engine`: `createInventory`, `findPathGrid`, `createHistoryStack`, `createRegistry`, `createSaveStore`, `createFsm`, `createJuice`, `SpatialHash2D`; `@engine/2d`: `createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `ParticleSystem2D`; `@engine/3d`: `createStage3D`, `bakeProceduralPbrMaterial`, `createInstancedGlbBatch`
- **Blueprint Undo & Input**: Snapshot grid mutations in `createHistoryStack` for instant undo/redo (`Z`/`Y`), rotate (`R`), drag-path belts (`findPathGrid`), and right-click demolish (`secondaryPressed`).

## Throughput, Machines & Bottleneck Visualization
- **Modular Machines**: Define extractors, smelters, assemblers, splitters, and buffers in `createRegistry`, using `createInventory` (`canCraft`/`craft`) for deterministic recipes and I/O port buffers.
- **Belt & Pipe Throughput Graphs**: Track per-link items/min and directional flow rates across the belt/pipe graph; drive live HUD sparklines and machine utilization gauges from deterministic tick counters.
- **Bottleneck Visualization**: Highlight stalled outputs (amber/crimson pulse), starved inputs (hollow outline), and full buffers directly on belts/ports so players diagnose jams without opening menus.

## Visual & Feel Checklist
- **Crisp Readability (`>= 3` Layers, `focalSubjectSizePx >= 36`)**: Ground machines (`>= 44–64 px`) and belt items (`>= 14–18 px` with distinct silhouettes) over `bakeTerrainTexture2D` / `bakeProceduralSurface` / `bakeProceduralPbrMaterial` with contact shadows and zero-bloom schematics (or tight `strength <= 0.22` industrial highlights).
- **Tactile Construction Feel**: Snap ghost previews with directional port arrows, animate belt chevron scroll and machine pistons (`createFsm`), and pair placements/crafts with `createJuice` micro-pulses and `ParticleSystem2D` weld sparks.

## Bot / Sim Contract
- Keep belt/pipe ticks, `createInventory` transfers, and `findPathGrid` auto-routing pure and deterministic inside `src/sim/` (persist layouts via `createSaveStore` outside `src/sim/`).
- Teach `botInput` to build extractor → belt (`findPathGrid`) → processor → hub chains at `skill=0.9` vs sparse unoptimized links at `skill=0.25` so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean throughput and score gradient.
