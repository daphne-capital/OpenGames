# Genre Playbook — Physics Contraption & Creative Sandbox (`genreProfile: 'physics-builder'`)

Opt-in craft guide for slingshot puzzles, bridge/vehicle builders, marble runs, and creative toy sandboxes.

## Recommended Stack
- **Scaffold**: `--genre-id physics-contraption | sandbox-creative --art lowpoly-clay | blueprint-schematic --play drag-and-drop | physics-sandbox --physics rigid-bounce`
- **Engine Primitives**: `createStageCanvas2D` / `createStage3D`, `overlapCircle2D`, `resolveCircleCircleBounce2D`, `overlapCircleAABB2D`, `resolveCircleAABBBounce2D`, `sweepAABB2D`, `createHistoryStack`, `createSaveStore`, `createJuice`

## Construction UX & Deterministic Physics
- **Instant Build ↔ Test Loop**: Make placing, dragging (`pointerDown` / `pointerReleased` / `dragStartX/Y`), rotating (`wheelDelta` / `R`), and deleting (`secondaryPressed` right-click) frictionless, with a 1-click **Test / Reset** toggle that restores the player's exact blueprint without erasing their work.
- **Clear Visual Affordances**: Show snap grids/anchors, trajectory preview arcs for slingshots, and stress/load color tints (`emerald → amber → crimson`) on beams or joints under live physics.
- **Deterministic Stability**: Clamp max velocities, run fixed-timestep sub-steps inside `stepWorld`, and guard all vector normals with `normalizeSafe2D`/`normalizeSafe3D` so `sim.mjs` `1×60` vs `2×30` determinism stays 100% exact.
- **Readable Focal Parts**: Keep interactive blocks, gears, balls, and goals **`>= 36–56 px`** with beveled material shading (`bakeProceduralSurface` / PBR) and drop shadows.

## Bot & Verification Tips
- Give `botInput` deterministic blueprint placement + launch/test triggers across progressively harder contraption challenges so `stepped-play`, `film-3min.png`, and `sim.mjs --agency` verify active problem-solving.
