# Genre Playbook — Heist & Caper Tactics (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for top-down & isometric infiltration, guard-route timing, gadget decoys, and vault-escape capers.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --genre-id heist-caper-tactics --art noir-monochrome --play stealth-line-of-sight --loop heist-plan-execute --lighting noir-chiaroscuro --json` (also `--art art-deco-gilded | brutalist-concrete --mode 3d`)
- **Core Engine Primitives**: `@engine` (`findPathGrid`, `createFsm`, `createInventory`, `createJuice`, `createTweenManager`, `resolveTelegraphSec`, `wrapAngle`, `dist2D`, `normalizeSafe2D`, `createAudioDirector`), `@engine/2d` (`Stage2D`, `CameraRig2D`, `Tilemap2D`, `raycastTilemap2D`, `bakeTerrainTexture2D`), `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `TacticalOverlay3D`)

## Infiltration, Alarm & Escape Loop
- **Guard Vision Cones**: Compute wall-clipped sightlines in `src/sim/` via `raycastTilemap2D`, `dist2D`, and `wrapAngle`; fill an amber suspicion meter over **`>= 0.50s`** (`resolveTelegraphSec`) before triggering detection.
- **Patrol Route Schedules**: Drive guards along deterministic `findPathGrid` waypoint timetables with `createFsm` (`patrol` → `investigate` → `alert` → `cooldown`) and clear pause windows at corners.
- **Gadget Distractions**: Track decoy coins, smoke, and EMP charges in `createInventory`; thrown gadgets emit expanding sound rings that pull nearby guards off patrol onto `investigate`.
- **Alarm Tier Escalation**: Escalate global security (`Calm` → `Sweep` → `Lockdown`) on camera trips or vault breaches, tightening patrol tempo, activating laser grids, and dispatching sweep guards.
- **Plan-and-Execute Escape Timer**: Let players scout routes before breaching the vault, then start an extraction countdown to the getaway zone with reactive audio (`audio.sfx('alarm' | 'footstep' | 'coin')`).

## Visual & Feel Checklist
- **Framing & Depth**: Keep operatives/guards **`>= 48 px`** across **`>= 5` depth layers** (`tactical-strategy` floor `>= 36 px / 3` layers), with ground contact shadows and feathered sight cones clipped cleanly to walls.
- **Lighting & Bespoke HUD**: Calibrate tight HDR bloom (`strength <= 0.24`, `threshold >= 0.88`), subtle `createJuice` trauma on vault breach, and a bespoke `mountHud` blueprint bezel for loot, gadgets, alarm tier, and escape timer.

## Bot & Sim Contract
- Route `botInput` with `findPathGrid` using high traversal penalties inside guard vision cones and laser sweeps; scale `ctx.skill` (`0.9` times patrol gaps and spends gadgets at chokepoints; `0.25` takes noisy detours) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
