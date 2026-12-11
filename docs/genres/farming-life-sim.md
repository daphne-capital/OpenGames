# Genre Playbook — Farming & Cozy Life Sim (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for seasonal homesteading, crop-tending, villager gifting, and cozy daily-loop sims.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id farming-life-sim --art botanical-herbarium --loop calendar-life-cycle --pacing zen-meditative --fail-state no-fail-cozy`
- **Core Engine Primitives**: `@engine` (`createRegistry`, `createInventory`, `createDialogueRunner`, `createFsm`, `createSaveStore`, `createTweenManager`, `createJuice`, `findPathGrid`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `Tilemap2D`, `CameraRig2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `drawSpeechBubble2D`), `@engine/3d` (`createStage3D`, `bakeProceduralPbrMaterial`, `loadNormalizedGlb`)

## Cozy Loop & Systems Architecture
- **Seasonal Calendar Cycle**: Drive deterministic days (`Spring/Summer/Fall/Winter`) and daytime phases (`Morning -> Dusk -> Night`) inside pure `src/sim/` with weather rolls via `ctx.rng` and festival/market triggers.
- **Stamina Budget & `no-fail-cozy` Pacing**: Gate tilling, watering, and foraging behind a clear stamina meter; exhausting stamina or staying out late gently transitions to sleep (partial morning recovery, zero permadeath or game-over).
- **Crop Growth Ticks**: Model plots in `Tilemap2D` with watered-soil state, multi-stage sprite growth (`Seed -> Sprout -> Bud -> Ripe`), and seasonal crop rules in `createRegistry`.
- **NPC Relationships & Overnight Ledger**: Route villager talks, daily gifts, and heart tiers through `createDialogueRunner` + `createInventory`; tally shipped-bin earnings into an overnight ledger persisted via `createSaveStore` in `src/persistence.ts`.

## Visual & Feel Checklist
- **Framing & 5 Depth Layers**: Keep the farmer and villagers **`>= 48 px`** (`minLayers >= 5`: sky/horizon lighting -> distant treeline/hills -> tiled meadow/soil plots -> multi-part characters/crops with contact shadows -> ambient pollen/rain + floating `+gold` pops).
- **Tactile Tool Feedback**: Show target-tile cursor previews, dirt/water splash particles, gentle `squash` + `woodTap`/`splash`/`chime` cues, and bespoke `mountHud` day/season/stamina/coin banners (`bloomStrength: 0` for crisp pastoral styles).

## Bot / Sim Contract
- **Deterministic Routine**: In `botInput`, path (`findPathGrid`) across farm plots to till, plant, water dry soil, harvest ripe crops, ship at the bin, talk/gift nearby NPCs (`createDialogueRunner`), and sleep when stamina is low.
- **Agency Proof**: Scale `ctx.skill` (`0.9` prioritizes high-value seasonal crops and consistent watering; `0.25` wanders/skips watering) so `node tools/sim.mjs <slug> --bot --agency --json` shows clear score and harvest-yield separation.
