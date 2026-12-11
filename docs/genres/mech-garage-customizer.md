# Genre Playbook — 3D Mech Garage & Modular Customizer (`genreProfile: 'physics-builder'`)

Opt-in craft guide for 3D modular mech bays, orbital turntable inspection, parts economy & tonnage budgets, and proving-ground combat previews.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id mech-garage-customizer --art sci-fi-industrial --play drag-and-drop --camera orbital-3d --mode 3d --quality polished` (alternates: `--art orbital-hdr | blueprint-schematic | steampunk-brass | cassette-futurism`)
- **Core Engine Primitives**: `@engine` (`createInventory`, `createMarketEconomy`, `createHistoryStack`, `resolveDamage`, `createHealthPool`, `createStatusEffectManager`, `createRegistry`, `createSaveStore`, `createScoreTracker`, `createTweenManager`, `createTimeline`, `createFsm`, `createJuice`, `resolveTelegraphSec`, `easeOutBack`, `springStep`, `clamp`, `wrapAngle`, `normalizeSafe3D`, `createAudioDirector`, `audio.sfx`, `audio.playTone`); `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `buildProceduralEnvMap3D`, `loadNormalizedGlb`, `createAnimationController3D`, `bakeProceduralPbrMaterial`, `createBurstParticles3D`, `createTrailRibbon3D`, `TacticalOverlay3D`, `QualityGovernor`, `raycastSphere3D`, `raycastAABB3D`)
- **Inputs**: Set `inputs: ['mouse', 'touch', 'keyboard']` and `touchLayout: 'tap-only'` (drag to orbit turntable, wheel zoom, click/tap hardpoint slots, `Q`/`E` rotate, `Z`/`Y` undo/redo, `Space` launch test trial).

## Turntable, Parts Economy & Loadout Preview
- **Orbital 3D Turntable & Hardpoint Picking**: Drive a damped orbital camera around the bay plinth via `Stage3D.setCameraLookAt`, `focusShadows`, `springStep`, `wrapAngle`, and `clamp`, picking 3D limb/weapon sockets deterministically with `raycastSphere3D` / `raycastAABB3D`.
- **Parts Inventory, Budget & Blueprint Undo**: Manage modular chassis, reactors, armor, and weapons with `createRegistry` + `createInventory` + `createMarketEconomy` (credit/salvage pricing, tonnage, and kW caps), snapshot every swap in `createHistoryStack` for instant undo/redo, and persist saved rigs with `createSaveStore`.
- **Loadout Stat & Proving-Ground Sim**: Compute armor mitigation, shield break, crit DPS, heat spikes, and part-tag set bonuses deterministically in `src/sim/` via `resolveDamage`, `createHealthPool`, and `createStatusEffectManager`; pace live target-range firing and `>= 0.50s` enemy turret telegraphs with `createTimeline` + `resolveTelegraphSec`.

## Visual & Feel Checklist
- **Framing, Lighting & Zero Primitives**: Keep the hero mech **`>= 48–96 px`** (`Stage3D.setHeroObject`) across **`>= 5` depth layers** (gantry bay, turntable plinth, `buildProceduralEnvMap3D` reflections, sculpted `.glb.gz` modules via `loadNormalizedGlb` + `bakeProceduralPbrMaterial`, `createBurstParticles3D` / `createTrailRibbon3D` exhausts), keeping bloom tight (`threshold >= 0.88`, `strength <= 0.24`, or `0` for blueprint matte).
- **Snap-Fit Juice & Bespoke `mountHud`**: Pop newly mounted limbs into sockets with `createTweenManager` + `easeOutBack`, `createJuice` impact thuds, `TacticalOverlay3D` hardpoint brackets, and `audio.sfx('uiClick' | 'powerup' | 'laser' | 'hit')` + `audio.playTone` servo chimes; render tonnage/kW meters, stat deltas, and slot cards inside a custom hangar `cartridge.mountHud`.

## Bot / Sim Contract
- **Pure Deterministic Sim**: Keep part specs (`createRegistry`), `createInventory`, `createMarketEconomy`, `createHistoryStack`, and `resolveDamage` / `createHealthPool` proving-ground trials DOM-free in `src/sim/` using `ctx.rng` (zero `Math.random()`, DOM, or Three.js imports).
- **Skill-Scaled Agency**: In `botInput`, rotate the turntable, buy/equip compatible parts within budget, and trigger combat trials scaled by `ctx.skill` (`0.9` maximizes damage-to-tonnage synergy within power limits and clears higher wave trials; `0.25` equips unbalanced/under-gunned parts and overspends) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear skill gradient.
