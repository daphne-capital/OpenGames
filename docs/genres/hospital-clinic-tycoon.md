# Genre Playbook — Hospital & Clinic Triage Tycoon (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for patient intake triage, diagnosis-to-treatment room pipelines, staff utility scheduling, and wing-expansion clinic tycoons.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id colony-management --art isometric-diorama --play realtime-with-pause --camera isometric --setting modern-urban --mode 2d` (alternates: `--art cozy-pastel | tactical-clean`, `--mode canvas2d | 3d`)
- **Core Engine Primitives**: `@engine` (`createMarketEconomy`, `createFsm`, `createTurnQueue`, `createWaveDirector`, `createStatusEffectManager`, `createInventory`, `createRegistry`, `createHistoryStack`, `createSaveStore`, `createScoreTracker`, `createQuestTracker`, `createJuice`, `createAudioDirector`, `resolveTelegraphSec`, `findPathGrid`, `bfsReachable`, `dijkstraMap2D`, `SpatialHash2D`, `arrive2D`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `Tilemap2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `drawIsoTile2D`, `drawSpeechBubble2D`, `drawNineSlice`, `createCanvas2DFx`), `@engine/3d` (`createStage3D`, `TacticalOverlay3D`, `bakeProceduralPbrMaterial`, `loadNormalizedGlb`)
- **Inputs**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (`Space` tactical pause, click/tap rooms & intake priorities, `Z`/`Y` blueprint undo via `createHistoryStack`).

## Triage Queues, Staff Utility AI & Clinic Economy
- **Patient Intake Queues & Room Pipeline**: Route arriving patients (`createWaveDirector` shift surges) from reception through `createFsm` stages (`intake` → `diagnose` → `treat` → `discharge`), enclosing valid rooms in `Tilemap2D` via `bfsReachable` (`waiting`, `exam`, `lab`, `ward`, `pharmacy`) and tracking illness severity/recovery ticks with `createStatusEffectManager`.
- **Staff Utility AI (`createFsm` + `createTurnQueue`)**: Score doctors, nurses, and orderlies by acuity, stamina/break needs, and `dijkstraMap2D` / `findPathGrid` distance (`SpatialHash2D` lookup + `arrive2D` steering), rotating priority assignments via `createTurnQueue` so critical patients never starve behind routine checkups.
- **Urgent Triage Timers (`>= 0.50s` Telegraph)**: Telegraph critical vitals drops and ambulance surge waves for **`>= 0.50s`** (`resolveTelegraphSec`) with pulsing ward beacons, `drawSpeechBubble2D` symptom icons, and `audio.sfx('alarm')` before reputation penalties or walk-outs occur.
- **Clinic Budget (`createMarketEconomy`) & Wing Expansion Saves**: Price supply restocks (`createInventory` kits/vaccines), treatment payouts, and payroll in `createMarketEconomy`; award shift charters (`createQuestTracker`) and persist unlocked clinic wings, room upgrades, and ledgers in `src/persistence.ts` via `createSaveStore` (outside pure `src/sim/`).

## Visual & Feel Checklist
- **Clinical Diorama Readability (`>= 3` Layers, `focalSubjectSizePx >= 36`)**: Render articulated staff, stretchers, and diagnostic beds at **`>= 40–56 px`** with ground contact shadows over `bakeTerrainTexture2D` / `bakeProceduralSurface` (`stone`, `porcelain`, `linen`) + `drawIsoTile2D` floors (`bloomStrength <= 0.16` or `0` on `cozy-pastel`).
- **Tactile Ward Feedback & Bespoke `mountHud`**: Fire `createCanvas2DFx` cure sparkles, `createJuice` micro-pulse on critical saves, and `audio.sfx('chime' | 'coin' | 'woodTap' | 'uiClick' | 'alarm')`; mount a chart-clipboard `src/ui/hud.ts` showing budget, occupancy, queue acuity badges, speed (`0x/1x/2x`), and wing-expansion build tabs (`drawNineSlice`).

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep intake RNG (`ctx.rng`), `createMarketEconomy`, `createFsm`, `createStatusEffectManager`, and `findPathGrid` / `dijkstraMap2D` pathing DOM-free inside `src/sim/` so `1×60` vs `2×30` stepping matches identically.
- **Agency Verification**: Scale `botInput` with `ctx.skill` (`0.9` prioritizes red-triage patients, builds bottleneck diagnosis/treatment wings, and restocks supplies via `createMarketEconomy`; `0.25` leaves queues unsorted and over-hires idle staff) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves `expert.avgScore >> idle.avgScore`.
