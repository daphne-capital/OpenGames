# Genre Playbook — Time-Loop & Knowledge Deduction (`genreProfile: 'narrative-rpg'` or `'pointer-puzzle'`)

Opt-in craft guide for repeating-schedule mysteries, knowledge-gated loops, alibi contradiction boards, and rewindable investigations.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id mystery-detective --art hand-painted-parchment --loop mystery-case-deduction --fail-state undo-turn-rewind --meta-prog branching-endings --hud-style typewriter-dossier --json` (also `--genre-id courtroom-debate-mystery | escape-room-adventure --art noir-monochrome | tarot-occult`)
- **Core Engine Primitives**: `@engine` (`createFsm`, `createTurnQueue`, `createTweenManager`, `createMetaSaveStore`, `createDialogueRunner`, `createHistoryStack`, `createInventory`, `createRegistry`, `resolveTelegraphSec`, `createJuice`, `createAudioDirector`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawCard2D`, `drawSpeechBubble2D`, `drawRoundRect2D`, `createCanvas2DFx`), `@engine/3d` (`createStage3D`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/tap clues, `1-4` dialogue picks, `Z` undo/rewind).

## Time-Loop, Knowledge & Rewind Architecture
- **Repeating Schedule**: Drive loop phases (`dawn` → `noon` → `dusk` → `midnight` → `rewind`) and suspect timetables deterministically via `createFsm`, `createTurnQueue`, and `createTweenManager` sequences; show upcoming room/NPC shifts clearly on a clock ribbon.
- **Persistent Knowledge Clue Board**: Separate loop-local physical keys (`createInventory`, reset each loop) from permanent deduced truths (`createMetaSaveStore` with `'branching-endings'` or `'unlock-codex'` + `createRegistry` clue links) in `src/persistence.ts`.
- **Branching Dialogue (`createDialogueRunner`)**: Gate witness challenges, alibi breaks, and shortcuts with `requireFlags` / `forbidFlags` / `setFlags` so knowledge learned on Loop N immediately unlocks new testimonies on Loop N+1 (`snapshot`/`restore` for clean reloads).
- **Undo & Rewind Clarity**: Snapshot every clue pin, accusation, and time-slot step in `createHistoryStack`; pair midnight resets and hazard trips with a `>= 0.50s` (`resolveTelegraphSec`) visual/audio warning and clear badge of what persisted vs. reset.

## Visual & Feel Checklist
- **Dossier & Corkboard Depth (`>= 3` layers, `bloomStrength: 0`)**: Layer `bakeProceduralSurface` (`parchment` | `linen` | `wood`) with `drawNineSlice` case tabs, `drawCard2D` suspect/clue cards (`focalSubjectSizePx >= 36 px`), and `drawSpeechBubble2D` testimonies (`>= 16 px` text).
- **Bespoke `mountHud` & Audio Juice**: Mount a `typewriter-dossier` / clock-dial HUD for loop count, time-of-day hand, clue tally, and undo button; fire `createCanvas2DFx` + `createJuice` stamps and `audio.sfx('pageTurn' | 'chime' | 'uiClick' | 'alarm')` on deductions and rewinds.

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createFsm`, `createDialogueRunner`, `createHistoryStack`) with zero `Math.random()` or DOM imports; expose loop count, time slot, and discovered clue flags via `inspect` and `visualMetrics`.
- In `botInput`, scale `ctx.skill` (`0.9` targets unvisited time-slot/room beats, presents matching clue flags, and triggers clean loop rewinds; `0.25` loops blindly or repeats known nodes) so `node tools/sim.mjs <slug> --bot --agency --json` and `stepped-play` verify cross-loop knowledge progression.
