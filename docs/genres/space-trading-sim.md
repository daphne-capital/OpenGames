# Genre Playbook — Space Trading, Freelancer & Courier Sim (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for star-lane merchantmen, arbitrage routes, courier contracts, and pirate-contested freight runs.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id space-trading-freelancer --art orbital-hdr --play realtime-with-pause --mode 3d` (also `--art cassette-futurism | sci-fi-industrial | amber-phosphor-crt --mode 2d | canvas2d`)
- **Core Engine Primitives**: `@engine` (`createMarketEconomy`, `createQuestTracker`, `createScoreTracker`, `createTimeline`, `createInventory`, `createRegistry`, `createFsm`, `createDialogueRunner`, `createSaveStore`, `createJuice`, `createAudioDirector`, `resolveTelegraphSec`), `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`, `TacticalOverlay3D`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`)
- **Inputs & UI**: Support `keyboard`, `mouse`, and `touch` (`0x`/`1x`/`2x` star-lane pause/speed) with bespoke cockpit MFD `cartridge.mountHud` (credits, fuel, hull, cargo load, active contract) and `cartridge.mountScreen` (starport market & contract board).

## Visual & Feel Checklist
- **Dynamic Star-Lane Pricing (`createMarketEconomy`)**: Model port supply/demand, regional scarcity, fuel burn, and arbitrage spreads (`>= 1.25x` route margin) via `createMarketEconomy`; surface price trend badges (`▲`/`▼`) and lane risk ratings on docked boards.
- **Contract Board & Cargo (`createQuestTracker`, `createInventory`)**: Track timed courier hauls, distress escorts, and faction bounties with `createQuestTracker`; enforce cargo hold mass/slot limits atomically via `createInventory` and score net worth / trade rank with `createScoreTracker`.
- **Pirate Ambush Telegraphs (`resolveTelegraphSec`, `createTimeline`)**: Telegraph interdictions and enemy weapon locks for **`>= 0.50s`** (`resolveTelegraphSec`) with `TacticalOverlay3D` warning brackets, lane-flash vectors, and `audio.sfx('alarm')` before firing; pace jump-spool and docking beats via `createTimeline`.
- **Framing, Depth & Lighting**: Render ships and orbital stations **`>= 48 px`** across **`>= 5` depth layers** (nebula dome, asteroid belts, lane buoys, sculpted `.glb.gz` vessels via `loadNormalizedGlb`, thruster `createTrailRibbon3D`) with tight HDR bloom (`threshold >= 0.88`, `strength <= 0.24`).
- **Audio & Cockpit Juice**: Trigger `audio.sfx('coin')` on trade settlement, `audio.sfx('uiClick' | 'chime')` on contract pickup/completion, `audio.sfx('laser' | 'explosion')` in skirmishes, and `createJuice` impulse on hyperspace jumps and hull impacts.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep `src/sim/` DOM-free using `ctx.rng`, `createMarketEconomy`, `createQuestTracker`, `createInventory`, `createTimeline`, and `createFsm`; persist fleet, cargo, and ledger history in `src/persistence.ts` via `createSaveStore`.
- **Agency & Route Verification**: In `botInput`, evaluate profitable lane spreads, fuel reserves, and contract deadlines by `ctx.skill` (`0.9` chains high-margin routes and evades/counters telegraphed ambushes; `0.25` picks thin margins and reacts late) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` and `film-3min.png` verify trade escalation and multi-port progression.
