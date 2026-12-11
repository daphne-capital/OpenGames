# Genre Playbook — Photography Safari & Cozy Exploration (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for wildlife photography safaris, nature field-journal expeditions, and zero-fail cozy exploration games.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id fishing-foraging-cozy --art watercolor-storybook --play pointer-tactile --pacing zen-meditative --fail-state no-fail-cozy --ai passive-ambient-wildlife --meta-prog unlock-codex --lighting golden-hour`
- **Core Engine Primitives**: `@engine` (`patrolRoute2D`, `wander2D`, `visionConeCheck2D`, `flee2D`, `arrive2D`, `createRegistry`, `createFsm`, `createSaveStore`, `createMetaSaveStore`, `createTweenManager`, `createJuice`, `createAudioDirector`, `dist2D`, `clamp`, `normalizeSafe2D`, `SpatialHash2D`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `CameraRig2D`, `Tilemap2D`, `raycastTilemap2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `createCanvas2DFx`, `ParticleSystem2D`, `drawRoundRect2D`), `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` (or `'stick-buttons'` for free-roam walkers) with `cartridge.mountHud` for lens zoom, film/battery pips, and journal badge, plus `cartridge.mountScreen` for the photo album codex.

## Safari, Framing & Journal Systems
- **Viewfinder Framing Score**: Score every shutter snap deterministically via `dist2D`, `clamp`, `visionConeCheck2D`, and `raycastTilemap2D` occlusion checks across centering, rule-of-thirds, subject scale, and rare pose windows (`1–3` stars + behavior bonus).
- **Wildlife Patrol & Ambient AI**: Drive species routes via `patrolRoute2D` (`'loop' | 'pingpong'`) and organic grazing/hovering via `wander2D` + `createFsm` (`roam -> pose -> alert -> shyFlee` using `flee2D` if startled, `arrive2D` to settle back).
- **Photo Field Journal Persistence**: Define species, habitats, and rarity tiers in `createRegistry`; persist best frame scores, behavior stamps, and unlocked biome pages in `src/persistence.ts` via `createMetaSaveStore` (`'unlock-codex'`) / `createSaveStore`.
- **Zero-Fail Serene Pacing (`no-fail-cozy`)**: Never trigger game-over on missed shots or dusk transitions; gentle day-lighting shifts, unlimited or recharging film, and soothing cues (`audio.sfx('chime' | 'pageTurn' | 'uiClick' | 'splash')`) keep exploration relaxed.

## Visual & Feel Checklist
- **Framing & Depth**: Keep wildlife and landmarks **`>= 48 px`** across **`>= 5` depth layers** (`>= 3` layered illustration planes in `canvas2d`) with ground contact shadows, parallax foliage, and `bloomStrength: 0` (or tight `<= 0.22` golden-hour shafts).
- **Viewfinder Juice & Bespoke HUD**: Render crisp lens corner brackets, focus-lock ring (`createTweenManager`), soft shutter flash + `createJuice` micro-pulse, `createCanvas2DFx` / `ParticleSystem2D` pollen & ripples, and a bespoke field-journal `mountHud`.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `patrolRoute2D`, `wander2D`, `createFsm`, `createRegistry`) with zero `Math.random()` or DOM imports; scale `botInput` via `ctx.skill` (`0.9` tracks unobscured subjects and times centered pose shots; `0.25` shoots off-center/occluded frames) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient across meadow, wetland, and canopy habitats.
