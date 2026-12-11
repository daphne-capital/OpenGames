# Genre Playbook — Mining, Drilling & Excavation (`genreProfile: 'avatar-action' | 'pointer-puzzle'`)

Opt-in craft guide for subterranean drilling rigs, cavern excavators, ore-haul extraction runs, and fossil/strata diggers.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id archeology-excavation --art steampunk-brass --setting deep-cave-crystalline --world-gen layered-dig-strata --loop extraction-expedition --camera cutaway-cross-section --mode 2d --quality polished`
- **Core Engine Primitives**: `@engine` (`generateCellularCave`, `fbmTileable2D`, `bfsReachable`, `findPathGrid`, `createInventory`, `createRegistry`, `createSaveStore`, `createFsm`, `createJuice`, `resolveTelegraphSec`, `createAudioDirector`); `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `Tilemap2D`, `CharacterMover2D`, `CameraRig2D`, `bakeTerrainTexture2D`, `ParticleSystem2D`, `raycastTilemap2D`); `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`).

## Strata Generation, Oxygen Pressure & Upgrade Loop
- **Destructible Mineral Strata**: Combine depth-tiered `fbmTileable2D` hardness bands with `generateCellularCave` pockets on `Tilemap2D`; use `bfsReachable` after excavations to detect isolated pockets, loose boulders, or flooded cavities and `findPathGrid` for haul-bot/drone return routes.
- **Oxygen & Fuel Return Pressure**: Drain O2/fuel continuously by depth and drill torque (`createFsm` for surface-dock vs. deep-delve); force tense extract-or-push decisions where running dry forfeits unbanked cargo unless reaching a shaft, air-pocket, or winch return.
- **Ore Inventory & Drill Upgrades**: Track ores, relics, and smelting/refining recipes atomically via `createInventory` (`canCraft`/`craft`) and catalog definitions in `createRegistry`; reinvest surface credits into drill hardness, hull armor, cargo bay, lamp radius, and thruster/jetpack capacity.

## Visual & Feel Checklist
- **5-Layer Cutaway Readability**: Frame rig/excavator **`>= 48–64 px`** (or tiles `>= 36 px`) over parallax bedrock, `bakeTerrainTexture2D` / `bakeProceduralPbrMaterial` rock strata with crack decals, embedded glowing ore veins, articulated drill rig + contact shadow, and lantern vignette (tight bloom `threshold >= 0.88`, `strength <= 0.24`).
- **Telegraphed Subterranean Hazards**: Gas pockets, magma vents, and cave-in tremors MUST show **`>= 0.5s`** crack/rumble warnings (`resolveTelegraphSec` + `alarm` cue) before eruption or falling rubble.
- **Tactile Drill Juice & Bespoke `mountHud`**: Pair block breaks with `createJuice` hitstop/shake, `ParticleSystem2D` rock chips, and `hit`/`explosion`/`coin`/`powerup` SFX; mount a brass/gauge `mountHud` showing depth meter, O2/fuel arcs, cargo slots, and return beacon.

## Bot / Sim Contract
- **Pure Sim & Persistence**: Keep strata tiles, `generateCellularCave`, `bfsReachable`, `createInventory`, and O2/fuel ticks pure inside `src/sim/` (zero `Math.random` or DOM); persist drill tiers and banked wealth in `src/persistence.ts` via `createSaveStore`.
- **Skill-Scaled `botInput`**: At `ctx.skill = 0.9`, target high-value ore veins via `raycastTilemap2D`/`findPathGrid` and ascend with margin before O2/fuel hits critical; at `0.25`, dig aimlessly and over-commit deep so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
