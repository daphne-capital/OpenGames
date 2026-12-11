# Genre Playbook — Survival & Crafting (`genreProfile: 'avatar-action'`)

Opt-in craft guide for top-down & 3D wilderness survival, resource gathering, base fortification, and day/night siege loops.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id survival-crafting --art pixel-16bit --setting arctic-expedition --loop wave-survival --quality polished --json`
- **Core Engine Primitives**: `@engine` (`createInventory`, `createRegistry`, `createSaveStore`, `SpatialHash2D`, `createFsm`, `createJuice`, `findPathGrid`, `resolveTelegraphSec`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `Tilemap2D`, `bakeTerrainTexture2D`, `CameraRig2D`, `ParticleSystem2D`), `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`).

## Survival Loop, Crafting & Fortification
- **Gathering & Crafting**: Harvest wood, stone, ore, and forage with tool-tier multipliers and crisp hitstop/chip bursts; drive atomic crafting recipes (`canCraft` / `craft`) via `createInventory` and recipe catalogs in `createRegistry`.
- **Day/Night Pressure & Vitals**: Run a readable dusk/night/dawn cycle (`createFsm`) where hunger and warmth drain continuously; campfires and torches project safe heat/light radii that restore warmth and push back darkness.
- **Base Fortification**: Snap palisades, braziers, traps, and doors onto `Tilemap2D` cells; route night raiders with `findPathGrid` so walls funnel or stall waves cleanly without pathing deadlocks.

## Visual & Feel Checklist
- **Framing & 5 Depth Layers**: Keep hero **`>= 48–64 px`** with contact shadows over tiled `bakeTerrainTexture2D` ground, harvestable props, fortifications, articulated actors, and hearth glow + `ParticleSystem2D` embers (tight bloom `threshold >= 0.88`, `strength <= 0.26`, or `0` for `pixel-16bit`).
- **Telegraphed Night Threats**: Give stalkers, brutes, and frost/shadow hazards **`>= 0.5s`** wind-up rings/lunges (`resolveTelegraphSec`) with glowing eyes and `alarm` audio cues before dealing damage.
- **Bespoke `mountHud` & Tactile Audio**: Display a world-themed day/night dial, health/hunger/warmth bars, and one-click craft slots; pair chops, builds, and discoveries with `woodTap`, `hit`, `footstep`, and `chime` cues.

## Bot / Sim Contract
- **Pure Sim & Persistence**: Keep `createInventory`, vitals decay, day/night clock, and `findPathGrid` deterministic inside `src/sim/`; store meta-unlocks and world seeds in `src/persistence.ts` via `createSaveStore`.
- **Skill-Scaled `botInput`**: At `ctx.skill = 0.9`, harvest nearby nodes, craft tools/walls, stoke campfires when warmth drops, and kite telegraphed night attackers; at `0.25`, gather sporadically and react late so `node tools/sim.mjs <slug> --bot --agency --json` proves a clean skill/AFK gradient and `film-3min.png` spans full day-to-night escalation.
