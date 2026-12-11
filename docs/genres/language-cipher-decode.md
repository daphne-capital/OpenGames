# Genre Playbook — Language Cipher & Glyph Deduction (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for unknown-script translation, glyph notebook deduction, frequency/context plates, and cipher-lock puzzles.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id language-cipher-decode --art copperplate-etching --loop mystery-case-deduction --hud-style typewriter-dossier --meta-prog knowledge-clue-board --fail-state undo-turn-rewind --json` (also `--art alchemy-manuscript | cartographic-atlas | terracotta-fresco`)
- **Core Engine Primitives**: `@engine` (`createQuestTracker`, `createDialogueRunner`, `createHistoryStack`, `createRegistry`, `createFsm`, `createSaveStore`, `createMetaSaveStore`, `createTweenManager`, `createJuice`, `createAudioDirector`, `resolveTelegraphSec`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawCard2D`, `drawSpeechBubble2D`, `drawRoundRect2D`, `createCanvas2DFx`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (tap glyph tiles/slots, `1-4` gloss picks, `Z` undo); mount lexicon progress, plate index, and undo/verify buttons in `cartridge.mountHud` and solved-codex chapters in `cartridge.mountScreen`.

## Glyph Notebook, Hypothesis & Lexicon Systems
- **Glyph Notebook & Clue Tracking (`createQuestTracker` + `createDialogueRunner`)**: Model inscription chapters and cross-reference leads via `createQuestTracker` prerequisites; drive field-note inspections and bilingual stele contexts through `createDialogueRunner` (`requireFlags` / `forbidFlags` / `setFlags`) so decoded roots unlock new translations.
- **Undoable Hypothesis Tables (`createHistoryStack`)**: Snapshot every glyph-to-gloss assignment, tentative tag, and phoneme swap in `createHistoryStack` for lossless `undo()`/`redo()` (`Z` / HUD button) without softlocking on false hypotheses.
- **Confirmed Lexicon Persistence**: Register glyph families, affixes, and syntax rules in `createRegistry`; separate tentative board guesses from locked canonical meanings persisted via `createSaveStore` and `createMetaSaveStore` (`'knowledge-clue-board'`).
- **Fair Verification & Telegraphing**: Validate multi-glyph clauses cleanly via `createFsm` (`draft -> verify -> locked`) and telegraph failed seal checks or lockouts for `>= 0.50s` (`resolveTelegraphSec`) with contradictory glyph highlights.

## Visual & Feel Checklist
- **Illustrated Canvas2D Plates (`>= 3` layers, `bloomStrength: 0`)**: Layer `bakeProceduralSurface` (`parchment` | `copper` | `fresco` | `stone` | `runestone`) beneath `drawNineSlice` ledger frames, `drawCard2D` glyph/lexicon plates (`focalSubjectSizePx >= 36 px`, crisp silhouettes + colorblind-safe tags), and `drawSpeechBubble2D` gloss notes (`>= 16 px` text).
- **Tactile Feedback & Audio**: Pair `createTweenManager` tile snaps and `createCanvas2DFx` ink-seal bursts + `createJuice` pulses with `audio.sfx('uiClick' | 'pageTurn' | 'chime' | 'woodTap' | 'alarm')` and pitch-stepped `audio.playTone` harmonic confirmation on multi-glyph solves.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createQuestTracker`, `createDialogueRunner`, `createHistoryStack`, `createFsm`) with zero `Math.random()` or DOM imports; expose plate index, confirmed glyph count, and contradiction state via `inspect` and `visualMetrics`.
- In `botInput`, scale `ctx.skill` (`0.9` eliminates impossibilities from unlocked clues, assigns matching glosses, and verifies chapters; `0.25` tests guesses or cycles `undo()`) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
