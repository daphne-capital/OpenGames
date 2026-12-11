# Genre Playbook — Domino Chain & Rube-Goldberg Physics (`genreProfile: 'physics-builder'`)

Opt-in craft guide for domino topple chains, marble/pendulum Rube-Goldberg contraptions, and par-piece chain-reaction puzzles.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id physics-contraption --art tabletop-wood --play drag-and-drop --physics rigid-bounce --mode canvas2d` (alternates: `--art lowpoly-clay | steampunk-blueprint`, `--mode 2d` / `3d`)
- **Core Engine Primitives**: `@engine` (`createHistoryStack`, `createScoreTracker`, `createTweenManager`, `createFsm`, `createJuice`, `createRegistry`, `createSaveStore`, `createAudioDirector`, `easeOutBack`, `springStep`, `normalizeSafe2D`, `clamp`), `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `createCanvas2DFx`, `resolveCircleCircleBounce2D`, `resolveCircleAABBBounce2D`, `overlapCircleAABB2D`, `sweepAABB2D`), `@engine/3d` (`createStage3D`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/drag place & aim piece, `Q`/`E` or wheel rotate, `Z`/`Y` undo/redo, `Space` trigger/reset).

## Placement Grid, Cascade Physics & Par Medals
- **Undoable Placement Grid**: Snap dominoes, ramps, bumpers, and seesaws onto a deterministic cell/angle grid in `createHistoryStack`, preserving the exact blueprint across Build ↔ Test runs.
- **Fixed Sub-Stepped Cascade**: Advance `4–6` fixed sub-steps per frame inside `stepWorld` using `resolveCircleCircleBounce2D` (marbles, weights, domino tip spheres) and `resolveCircleAABBBounce2D` (rails, chutes, levers) with `normalizeSafe2D` contact normals and velocity clamping.
- **Par-Piece Medals**: Grade completed cascades via `createScoreTracker` (`evaluatePar`, `evaluateGrade`, `recordSplit`) against `createRegistry` level `parMoves` / piece budgets, awarding `S`/`A`/`B`/`C` medals and saving bests in `createSaveStore`.

## Visual & Feel Checklist
- **Tactile Contraption Stage (`>= 3` Layers, `focalSubjectSizePx >= 36`)**: Layer `bakeProceduralSurface('wood' | 'linen' | 'blueprint')`, recessed `drawNineSlice` workbench tray, and `>= 40 px` dominoes/gears (`bloomStrength: 0` on tabletop/schematic styles or `<= 0.22` on lit stages).
- **Kinetic Chain Feedback**: Show ghost snap outlines + angular topple/trajectory arcs before launch; fire `createCanvas2DFx` dust/spark rings, `createJuice` micro-shake, `easeOutBack` drop-in tweens, and pitch-escalating `audio.sfx('woodTap')` → `audio.sfx('hit')` → `audio.sfx('chime' | 'victory')`.
- **Bespoke `mountHud` & Colorblind Clarity**: Mount a workbench-styled `src/ui/hud.ts` displaying remaining piece budget, par target, live chain combo, and Build/Test/Undo buttons; distinguish triggers by both color and engraved symbols.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep placement grid, `createHistoryStack`, `createScoreTracker`, and `resolveCircleCircleBounce2D`/`resolveCircleAABBBounce2D` sub-steps DOM-free in `src/sim/` using `ctx.rng` so `1×60` vs `2×30` ticks match identically.
- **Agency Verification**: Teach `botInput` to build valid bridge links between start trigger and goal bell (`ctx.skill = 0.9` places aligned par-optimal pieces and launches; `0.25` misaligns angles or stalls) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves clean skill separation.
