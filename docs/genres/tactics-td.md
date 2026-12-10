# Genre Playbook — Tactics & Tower Defense (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for tower defense, grid/hex tactics, auto-battlers, and lightweight RTS.

## Recommended Stack
- **Scaffold**: `--genre-id tower-defense | tactical-srpg | rts-4x | auto-battler | factory-automation --art tactical-clean | isometric-diorama | blueprint-schematic`
- **Engine Primitives**: `findPathGrid`, `findPathHex`, `bfsReachable`, `createTurnQueue`, `createHistoryStack`, `createInventory`, `createTweenManager`, `createFsm`, `SpatialHash2D`
- **Input Support**: Left-click select/place, right-click move/cancel (`input.secondaryPressed`), wheel zoom/rotate (`input.wheelDelta`), WASD/edge camera pan.

## Readability & Spatial Telegraphing
- **Path & Range Previews**: Draw animated enemy route splines (`findPathGrid`) *before* a wave starts, and show translucent range rings / reachable tile highlights (`bfsReachable`) whenever hovering a unit or build slot.
- **Focal Scale**: Units and towers should measure **`>= 40–56 px`** (`focalSubjectSizePx >= 36`) with clear faction trims, ground contact shadows, and compact health pips.
- **Build-Path Validation**: When a player places a blocking tower on a maze TD, re-run `findPathGrid` and reject placements that seal off the goal completely.

## Economy & Wave Escalation
- **Wave Telemetry**: Preview the next wave composition (fast swarm, armored brute, shielded flyer) so players make counter-build decisions.
- **Meaningful Gold Sinks**: Offer both new placements and 2–3 visual upgrade tiers (distinct turret silhouettes/emblems per tier).

## Bot & Verification Tips
- Have `botInput` place/upgrade towers along chokepoints near path turns at `skill=0.9` vs random valid pads at `skill=0.25`, verified via `node tools/sim.mjs <slug> --agency --json`.
