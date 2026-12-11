# Genre Playbook — Alchemy, Hacking & Deduction Sims (`genreProfile: 'pointer-puzzle'` or `'narrative-rpg'`)

Opt-in craft guide for combinatorial potion brewing, circuit/packet routing, terminal intrusion, and deduction boards.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id puzzle-match-logic --art tarot-occult --mode canvas2d` (also `--genre-id mystery-detective | escape-room-adventure`, `--art hand-painted-parchment | blueprint-schematic | retro-crt`)
- **Core Engine Primitives**: `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `drawCard2D`, `drawSpeechBubble2D`, `drawHex2D`, `createCanvas2DFx`), `@engine` (`createHistoryStack`, `createInventory`, `createDialogueRunner`, `createRegistry`, `createFsm`, `createTweenManager`, `findPathGrid`, `findPathHex`, `createSaveStore`, `createJuice`, `createAudioDirector`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (hover preview, click/drag route, `secondaryPressed` cancel, `Z` undo).

## Visual & Feel Checklist
- **Terminal / Grimoire Canvas2D UI (`>= 3` layers)**: Layer `bakeProceduralSurface` (`parchment`, `blueprint`, `wood`, `pixel-dither`, `chalk`) with `drawNineSlice` panels and `canvas2d-kit` (`drawRoundRect2D`, `drawCard2D`, `drawSpeechBubble2D`, `drawHex2D`); keep `bloomStrength: 0` (or tight `<= 0.22` for CRT/tarot).
- **Combinatorial Mixing & Routing Boards**: Pair distinct reagent/node silhouettes with colorblind-safe badges (`focalSubjectSizePx >= 36 px`, `>= 14 px` labels), preview reaction yields or `findPathGrid` / `findPathHex` signal paths on hover, and fire `createCanvas2DFx` bursts + `createJuice` pulses on synthesis or breach.
- **Undo Stack & Branching Outcomes**: Snapshot every board, cauldron, or bus edit in `createHistoryStack` for instant undo/redo, run atomic crafting with `createInventory`, and drive client/faction consequences via `createDialogueRunner` + `createSaveStore` (`cartridge.mountHud` & `cartridge.mountScreen`).
- **Tactile Audio**: Fire `uiClick` / `woodTap` on node routing, `pageTurn` on grimoire/log tabs, `chime` on valid synthesis, and `laser` / `alarm` on trace spikes.

## Bot & Sim Contract
- **Pure Deterministic Sim**: Keep `src/sim/` DOM-free using `ctx.rng`, `createInventory`, `createHistoryStack`, and `createFsm`; prevent softlocks via free undo or safe bench resets.
- **Agency & Branch Verification**: In `botInput`, score candidate recipes, routes, or deductions by `ctx.skill` (`0.9` picks optimal reactions and shortest breach paths; `0.25` probes noisy pairs or triggers undo) so `node tools/sim.mjs <slug> --bot --agency --json` and `stepped-play` verify skill gradient and branching outcomes.
