# Genre Playbook — Colony Management & Base Sim (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for colonist utility sims, rim/fortress base builders, and survival outposts.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs my-colony --title "My Colony" --genre-id colony-management --art isometric-diorama --play realtime-with-pause --mode 2d`
- **Core Engine Primitives**: `@engine` (`findPathGrid`, `bfsReachable`, `createInventory`, `createFsm`, `createRegistry`, `createSaveStore`, `createHistoryStack`, `SpatialHash2D`, `createJuice`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `Tilemap2D`), `@engine/3d` (`createStage3D`, `TacticalOverlay3D`)
- **Realtime-With-Pause**: Support `0x` (tactical pause while still allowing build/zone placement), `1x`, and `2x–3x` sim speed multipliers via deterministic fixed-dt stepping inside `src/sim/`.

## Simulation Architecture
- **Colonist Utility Needs**: Score hunger, rest, warmth/oxygen, and morale per colonist; interrupt low-priority hauling when critical thresholds drop below `25%` so pawns self-preserve before collapsing.
- **Job Priority Queues**: Maintain deterministic work orders (`build`, `harvest`, `craft`, `haul`, `medic`) sorted by player priority weight (`1–4`) plus `findPathGrid` distance tie-breakers (`SpatialHash2D` for nearby stockpile/task lookup).
- **Resource Logistics (`createInventory`)**: Track colony stockpiles and individual colonist carry buffers with `createInventory`; pair atomic `craft(recipe)` workshops with stockpile haul reservations so pawns never deadlock over the last plank.
- **Room Zones & Enclosed Bonuses**: Flood-fill walled interiors via `bfsReachable` (`Tilemap2D` walls/doors) to classify workshops, dorms, farms, and medbays—granting clear throughput or morale buffs when enclosed and furnished.
- **Crisis Director Events**: Escalate every `45–90s` with telegraphed raids, blight, cold snaps, or power brownouts (`>= 0.5s` / multi-beat alert banner + `alarm` cue before impact) driven by `createFsm` and `ctx.rng`.

## Visual & Feel Checklist
- **Focal Scale & Readability**: Render colonists, beds, and workbenches at **`>= 36–52 px`** (`focalSubjectSizePx >= 36`) over `>= 3` depth layers (`bakeTerrainTexture2D` ground, zone decals/shadows, articulated actors + job thought icons).
- **Bespoke `mountHud` & Blueprint Ghosting**: Show pause/speed controls, resource ledger, crisis countdown, and ghosted build/zone overlays with valid/blocked tile tinting (`createHistoryStack` for clean blueprint undo).

## Bot & Sim Contract
- In `botInput`, assign build/zone orders, balance job priorities, and toggle pause/speed deterministically (`skill=0.9` prioritizes food/shelter before expansion; `skill=0.25` stalls or misallocates), proving strong agency in `node tools/sim.mjs <slug> --bot --agency --json`.
