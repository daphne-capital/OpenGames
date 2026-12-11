# Genre Playbook — Origami Crease & Paper-Fold Puzzle (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for geometric paper-folding, crease-axis reflection, silhouette matching, and layered origami-sheet puzzles.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id puzzle-match-logic --art papercraft-origami --play pointer-tactile --mode canvas2d --fail-state undo-turn-rewind --pacing contemplative-turn` (also `--art paper-theater | folk-paper-cutout | ukiyo-woodblock`)
- **Core Engine Primitives**: `@engine` (`createHistoryStack`, `createTweenManager`, `createFsm`, `createJuice`, `createRegistry`, `createSaveStore`, `createAudioDirector`, `easeOutBack`, `springStep`, `normalizeSafe2D`, `dist2D`, `clamp01`), `@engine/2d` (`StageCanvas2D`, `createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `createCanvas2DFx`), `@engine/3d` (`createStage3D`, `bakeProceduralPbrMaterial`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/drag vertex or crease line to fold, `Z`/`Y` undo/redo, `R` unfold/reset).

## Crease Geometry, Layer Stack & Unlimited Undo
- **Crease-Axis Reflection Transforms**: Split sheet polygons across the active crease line `(p0, p1)` with `normalizeSafe2D`; reflect vertices across the axis (`v' = v - 2 * dot(v - p0, n) * n`) and toggle `front/back` face parity on the folded half.
- **Layered Face Ordering (`StageCanvas2D`)**: Track explicit painter's `zOrder` across polygon sub-faces so overlapping folds interleave cleanly (reversing folded-stack order on reflection) and render crisp crease-edge shadows.
- **Unlimited Undo (`createHistoryStack`)**: Configure `createHistoryStack(initial, { maxDepth: Number.MAX_SAFE_INTEGER })` for immutable polygon/layer snapshots (note `Infinity` falls back to `100`), eliminating softlocks while grading moves against `createRegistry` `parFolds` persisted in `createSaveStore`.

## Visual & Feel Checklist
- **Crisp Zero-Bloom Paper Materiality (`bloomStrength: 0`, `>= 3` layers)**: Layer `bakeProceduralSurface` (`parchment` | `linen` | `wood` | `zen-sand`) cutting mat, `drawNineSlice` recessed tray, and dual-sided washi/foil faces (`>= 48 px` sheet, `focalSubjectSizePx >= 36`) with distinct front/back grain and dashed crease guides (colorblind-safe!).
- **Tactile Fold Tween & Audio (`audio.sfx`)**: Animate fold reflection over `~180 ms` via `createTweenManager` + `easeOutBack`/`springStep` (preview ghost crease on hover with `dist2D`), trigger `createCanvas2DFx` paper-dust motes + `createJuice` snap pulse, and play `audio.sfx('pageTurn' | 'cardFlip' | 'woodTap' | 'chime')`.
- **Bespoke `mountHud`**: Build a folded-paper / woodblock bezel showing fold count, par target, silhouette match %, and undo/redo/reset controls.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep polygon clipping, crease-axis reflection, `zOrder` layer sorting, silhouette IoU scoring, and `createHistoryStack` snapshots DOM-free in `src/sim/` using `ctx.rng`.
- **Agency Verification**: In `botInput`, rank candidate crease lines by target-silhouette overlap gain (`ctx.skill = 0.9` picks the highest-coverage fold; `0.25` picks random creases or redundant folds) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear skill gradient.
