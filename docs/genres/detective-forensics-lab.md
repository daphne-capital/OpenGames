# Genre Playbook — Detective Forensics & Evidence Lab (`genreProfile: 'narrative-rpg'` or `'pointer-puzzle'`)

Opt-in craft guide for forensic specimen analysis, pinboard clue-graph deduction, suspect interrogation, and archival case progression.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id mystery-detective --art noir-monochrome --loop mystery-case-deduction --hud-style typewriter-dossier --setting noir-detective-1940s --audio jazz-noir --meta-prog knowledge-clue-board --json` (also `--genre-id hidden-object-seek | escape-room-adventure | language-cipher-decode`, `--art blueprint-schematic | hand-painted-parchment | cel-comic-noir`)
- **Core Engine Primitives**: `@engine` (`createQuestTracker`, `createDialogueRunner`, `createHistoryStack`, `createInventory`, `createRegistry`, `createFsm`, `createSaveStore`, `createMetaSaveStore`, `createTweenManager`, `createJuice`, `createAudioDirector`, `resolveTelegraphSec`, `clamp`, `dist2D`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawCard2D`, `drawSpeechBubble2D`, `drawRoundRect2D`, `createCanvas2DFx`), `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/drag specimens & thread links, `1-4` testimony picks, `Z` undo); mount lab tray, case progress, and confidence/strike pips in `cartridge.mountHud` and archive browser in `cartridge.mountScreen`.

## Forensics Lab, Clue-Graph & Archive Systems
- **Sample Analysis Minigames**: Drive bench workflows (`collect -> prep -> assay -> verified`) with `createFsm`, `createInventory` reagent/swab tracking, and tactile micro-assays (UV reveal, chromatogram bands, ballistic/cipher alignment via `clamp` & `dist2D`) registered in `createRegistry`.
- **Clue-Board Graph Linking (`createQuestTracker` + `createDialogueRunner`)**: Model multi-step case leads and corroboration gates via `createQuestTracker` prerequisites/objectives; wire verified evidence flags into `createDialogueRunner` (`requireFlags` / `forbidFlags` / `setFlags`) so linking two clues unlocks suspect confrontation beats.
- **Undoable Deduction States (`createHistoryStack`)**: Snapshot every evidence pin, yarn connection, and hypothesis tag in `createHistoryStack` for instant lossless undo/redo (`Z` / HUD button) without softlocking on false links.
- **Forensic Case Archive Saves**: Persist solved case files, verified clue matrices, and ending branches in `src/persistence.ts` using versioned `createSaveStore` and `createMetaSaveStore` (`'knowledge-clue-board'`) with clean `snapshot()`/`restore()` recovery.

## Visual & Feel Checklist
- **Layered Lab & Corkboard (`>= 3` layers, `bloomStrength: 0`)**: Composite `bakeProceduralSurface` (`parchment` | `blueprint` | `wood` | `linen`) under `drawNineSlice` case folders, `drawCard2D` evidence cards (`focalSubjectSizePx >= 36 px`, distinct silhouettes + colorblind-safe tags), and `drawSpeechBubble2D` witness quotes (`>= 16 px` body).
- **Tactile Feedback & Fair Penalties**: Telegraph false-accusation credibility hits for `>= 0.50s` (`resolveTelegraphSec`); fire `createTweenManager` pin drops, `createCanvas2DFx` UV/stamp bursts, `createJuice` micro-pulse, and `audio.sfx('uiClick' | 'pageTurn' | 'chime' | 'woodTap' | 'alarm')`.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createQuestTracker`, `createDialogueRunner`, `createHistoryStack`, `createFsm`) with zero `Math.random()` or DOM imports; expose active case step, linked clue count, and archive completion via `inspect` and `visualMetrics`.
- In `botInput`, scale `ctx.skill` (`0.9` assays unverified specimens, wires matching clue pairs, and triggers flag-unlocked accusations; `0.25` links mismatched evidence or cycles `undo()`) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear skill gradient and multi-case progression.
