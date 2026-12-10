# Genre Playbook — Puzzle & Board (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for match-3, cluster, logic, sliding, tabletop, and solitaire games.

## Recommended Stack
- **Scaffold**: `--genre-id puzzle-match-logic | board-tabletop | escape-room-adventure --art cozy-pastel | tabletop-wood`
- **Engine Primitives**: `createStageCanvas2D`, `bakeProceduralSurface` (`parchment`, `wood`, `linen`, `stone`, `mosaic`, `woven-felt`), `createHistoryStack`, `createTweenManager`, `createFsm`, `easeOutBack`, `springStep`, `sfx('woodTap' | 'chime' | 'cardFlip')`
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (Stage 13 `gamepad` skips cleanly).

## Visual & Affordance Craft
- **Tactile Materiality (`bloomStrength: 0`, `>= 3` layers)**:
  1. Textured table/surface backdrop (`bakeProceduralSurface('wood' | 'parchment' | 'linen')`).
  2. Recessed board tray with soft bevels and drop shadows.
  3. Illustrated tiles/pieces with **both distinct hues AND distinct silhouettes/emblems** (colorblind-safe!).
- **Focal Scale**: Keep interactive tiles/pieces **`>= 40–72 px`** (`focalSubjectSizePx >= 36`).
- **Clear Affordances**: Hover highlight + cluster/target preview before click; bouncy spring/ease settle animations + particle pops on clear; pitch-ascending `chime` or `woodTap` combos.

## Anti-Softlock & Solvability Rules
- **Never Softlock**: Detect zero-valid-move states immediately and either auto-reshuffle with clear feedback or trigger clean round-end scoring.
- **Undo / Hint**: Even a 1-step undo or subtle shimmer hint after 8s idle dramatically raises player satisfaction.
- **Portrait Mobile Support**: For vertical grids, set `meta.viewport: { width: 720, height: 1280, orientation: 'portrait' }`.

## Bot & Verification Tips
- In `botInput`, scan valid moves deterministically and scale `ctx.skill` (`0.9` picks highest-yield move, `0.25` picks a random valid move) so `node tools/sim.mjs <slug> --agency --json` proves real puzzle skill gradient.
