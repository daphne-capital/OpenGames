# Genre Playbook — Courtroom Debate & Cross-Examination (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for cross-examination debates, statement timelines, contradiction reveals, and mystery trials.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id courtroom-debate-mystery --art ink-cel-manga --play dialogue-cross-examine --camera split-panel-comic --loop courtroom-trial-arc --hud-style courtroom-evidence-bar`
- **Core Engine Primitives**: `@engine` (`createDialogueRunner`, `createHistoryStack`, `createInventory`, `createFsm`, `createRegistry`, `createSaveStore`, `createTweenManager`, `createJuice`, `createAudioDirector`, `resolveTelegraphSec`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawSpeechBubble2D`, `drawCard2D`, `drawRoundRect2D`, `drawNineSlice`, `createCanvas2DFx`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']`; mount the credibility meter, objection charges, and exhibit tray in `cartridge.mountHud` and case chapters/verdicts in `cartridge.mountScreen`.

## Visual & Feel Checklist
- **Statement Timeline & Cross-Examination (`createDialogueRunner` + `createFsm`)**: Step witnesses through ordered testimony beats (`testify` -> `press` -> `present` -> `rebuttal`) using `createFsm` and `createDialogueRunner` flag graphs, tracking rewindable statement turns with `createHistoryStack` and case records in `createRegistry`.
- **Evidence Contradiction Presentation**: Store exhibits and unlocked clues in `createInventory`, render interactive evidence cards via `drawCard2D`, and pair dramatic rebuttal flashes (`createCanvas2DFx`, `createJuice` trauma) with `audio.sfx('pageTurn' | 'chime' | 'uiClick' | 'alarm')`.
- **Expressive Portrait Bubbles (`drawSpeechBubble2D`)**: Frame witness and counsel portraits (`focalSubjectSizePx >= 36 px`) with mood swaps (`calm`, `sweating`, `shocked`, `smug`), `drawSpeechBubble2D` callouts (`>= 16 px` body, `>= 14 px` speaker tag), and `createTweenManager` slide-ins over `>= 3` `bakeProceduralSurface` (`parchment`, `wood`, `halftone`) + `drawNineSlice` layers (`bloomStrength: 0`).
- **Fair Rebuttal Telegraphs & Persistence**: Telegraph prosecutor counter-arguments and credibility penalties for `>= 0.50s` (`resolveTelegraphSec`) before deducting hearts, and persist solved testimonies/branch endings via versioned `createSaveStore` in `src/persistence.ts`.

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createDialogueRunner`, `createInventory`, `createHistoryStack`, `createFsm`) with zero `Math.random()` or DOM imports so `sim.mjs` runs deterministically.
- In `botInput`, scale `ctx.skill`: `0.9` presses weak statements to uncover hidden flags and presents the exact contradicting exhibit on the target testimony beat, while `0.25` presents mismatched evidence or advances passively (`expert.avgScore >> idle.avgScore` in `--agency`).
- Progress through multi-witness cross-examinations and final verdict beats so `stepped-play` and `film-3min.png` capture testimony loops, contradiction reveals, and case resolution.
