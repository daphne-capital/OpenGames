# Genre Playbook — Pipe, Circuit & Laser Optics Puzzles (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for pipe flow routing, logic circuit wiring, mirror/prism laser optics, and par-move rotation puzzles.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id puzzle-match-logic --art blueprint-schematic --play pointer-tactile --mode canvas2d` (also `--art cassette-futurism | steampunk-brass | frosted-glass --mode 2d` or `--mode 3d`)
- **Core Engine Primitives**: `@engine` (`bfsReachable`, `findPathGrid`, `createHistoryStack`, `createTweenManager`, `createFsm`, `createJuice`, `createRegistry`, `createSaveStore`, `createAudioDirector`, `easeOutBack`, `springStep`, `normalizeSafe2D`), `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `createCanvas2DFx`, `ParticleSystem2D`, `Tilemap2D`, `raycastTilemap2D`), `@engine/3d` (`createStage3D`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/tap rotate CW, `secondaryPressed` rotate CCW, `Z`/`Y` undo/redo, `R` reset).

## Flow, Optics & Par Medals
- **Grid Flow Connectivity**: Evaluate energized pipe/circuit graphs deterministically from source ports via `bfsReachable` over open edge bitmasks, lighting only continuous closed paths.
- **Mirror Ray Reflection**: Step laser beams cell-by-cell or via `raycastTilemap2D` + `normalizeSafe2D` across mirrors, splitters, and color filters with visited `(cell, dir, color)` cycle guards.
- **Undo Stack & Par-Move Medals**: Snapshot tile states in `createHistoryStack` for instant undo/redo; grade moves against `createRegistry` level `parMoves` (Gold/Silver/Bronze) and persist bests with `createSaveStore`.

## Visual & Feel Checklist
- **Instant Click-Rotate Feedback**: Tween 90° turns over ~90 ms via `createTweenManager` + `easeOutBack`/`springStep`, fire `createCanvas2DFx` spark rings + `createJuice` micro-pulses on circuit lock, and pair turns with `woodTap`/`uiClick` and solves with `chime`/`laser`.
- **Board Materiality (`>= 3` Layers, `focalSubjectSizePx >= 36`)**: Layer `bakeProceduralSurface` (`blueprint`, `circuit`, `frosted-glass`, `wood`), recessed `drawNineSlice` tray, and `>= 44 px` tiles (`bloomStrength: 0` on schematics or tight `<= 0.22` for laser beams).
- **Colorblind-Safe Clarity & Bespoke HUD**: Distinguish active/inactive flow and beam colors by **both** hue and animated chevrons/glyphs inside a custom `mountHud` bezel showing moves, par target, and undo/reset controls.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep connectivity BFS, ray reflection, move/par grading, and `createHistoryStack` snapshots DOM-free in `src/sim/` using `ctx.rng`; prevent softlocks via free undo and reset.
- **Agency Verification**: In `botInput`, score candidate tile rotations by connected-sink gain and beam distance (`ctx.skill = 0.9` picks optimal/greedy turns; `0.25` rotates random tiles or triggers undo) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear par/solve skill gradient.
