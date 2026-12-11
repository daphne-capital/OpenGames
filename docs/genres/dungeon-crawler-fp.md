# Genre Playbook — First-Person Grid Dungeon Crawler (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for grid-step blobbers, first-person labyrinth crawlers, and party dungeon RPGs.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --genre-id dungeon-crawler-fp --art dark-gothic --camera first-person-grid --lighting candlelit-warm --mode 3d --quality polished`
- **Core Engine Primitives**: `@engine` (`createRng`, `findPathGrid`, `bfsReachable`, `createTurnQueue`, `createFsm`, `createTweenManager`, `createInventory`, `createActionBuffer`, `createJuice`, `createSaveStore`, `wrapAngle`, `audio.sfx`); `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `bakeProceduralPbrMaterial`, `loadNormalizedGlb`, `TacticalOverlay3D`, `createBurstParticles3D`, `QualityGovernor`); optional `@engine/2d` (`Tilemap2D`)
- **Audio & Inputs**: Trigger `footstep`, `swordClash`, `alarm`, `hit`, and `chime` via `audio.sfx`; queue discrete step/strafe/90° turn inputs (`WASD`/`QE` + swipe/tap buttons) through `createActionBuffer`.

## Dungeon Generation, Step-Turn & Party Systems
- **BSP / Grid Dungeon Generation**: Carve rooms, corridors, and locked loops deterministically via `createRng` (never `Math.random`), verify start-to-stairs reachability with `bfsReachable` / `findPathGrid`, and place shrines or ambushes on leaf branches.
- **Step-Turn Movement**: Commit grid cell & cardinal facing immediately in `src/sim/` while animating smooth camera stride and `wrapAngle` 90° turns with `createTweenManager` (`140–180 ms`) so quick inputs chain cleanly without wall clipping.
- **Party Status Effects & Persistence**: Tick `poison`, `bleed`, `ward`, and `torch` durations deterministically on `createTurnQueue` steps alongside `createInventory` consumables; persist floor and party checkpoints via `createSaveStore` outside `src/sim/`.

## Visual & Feel Checklist
- **Zero Primitives & Torchlight Fog**: Author beveled monsters and props via `loadNormalizedGlb` and tileable `bakeProceduralPbrMaterial` (`stone-masonry`, `weathered-basalt`, `wood-planks`, `riveted-brass`); pair warm flickering torchlight with exponential depth fog and tight HDR bloom (`threshold >= 0.88`, `strength <= 0.26`).
- **Telegraphed Corridor Ambushes**: Enemies rounding corners or emerging from alcoves MUST display a **`>= 0.5s`** `createFsm` wind-up (glowing sigil/eyes + `TacticalOverlay3D` bracket + `alarm` cue) before dealing damage, with enemy framing `>= 48 px`.
- **Automap Minimap & Bespoke `mountHud`**: Draw an explored fog-of-war automap (walls, doors, stairs, party facing chevron) beside party HP/status badges and torch fuel inside a world-themed `mountHud` frame.

## Bot & Sim Contract
- **Pure Deterministic Sim**: Keep BSP layout, `createTurnQueue`, status ticks, and `botInput` strictly pure inside `src/sim/` (zero `Math.random`, DOM, or `THREE` value imports).
- **Agency Verification**: Have `botInput` explore unvisited tiles via `bfsReachable` / `findPathGrid`, steer toward keys/stairs, and turn to strike or guard telegraphed ambushes scaled by `ctx.skill`, verified with `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json`.
