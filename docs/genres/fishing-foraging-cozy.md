# Genre Playbook — Cozy Fishing & Foraging Expedition (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for cozy angling, shoreline foraging, tide-pool discovery, and illustrated field-codex expeditions.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id fishing-foraging-cozy --art watercolor-storybook --pacing zen-meditative --fail-state no-fail-cozy --meta-prog unlock-codex --lighting golden-hour`
- **Core Engine Primitives**: `@engine` (`springStep`, `normalizeSafe2D`, `clamp`, `createSpline2D`, `createLootTable`, `createMetaSaveStore`, `createSaveStore`, `createRegistry`, `createInventory`, `createFsm`, `createQuestTracker`, `createTweenManager`, `createJuice`, `createAudioDirector` via `audio.sfx` & `audio.playTone`), `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `CameraRig2D`, `Tilemap2D`, `overlapCircle2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `createCanvas2DFx`, `ParticleSystem2D`, `drawRoundRect2D`, `drawCard2D`), `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`, `createBurstParticles3D`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` (or `'stick-buttons'` for shoreline roamers) with `cartridge.mountHud` for the line-tension meter, bait/basket count, and tide/time badge, plus `cartridge.mountScreen` for the illustrated field codex.

## Fishing, Foraging & Codex Systems
- **Line Tension & Verlet/Spring Cast**: Simulate casting arcs and line sag with deterministic Verlet-style point constraints (`normalizeSafe2D`, `clamp`), reel tension via `springStep`, and smooth rod-to-bobber curves via `createSpline2D`; drive cast-to-catch states through `createFsm` (`idle -> cast -> bob -> bite -> reel -> catch`) with a `>= 0.5s` nibble telegraph.
- **Weighted Catch & Foraging Tables**: Define biome species, weather/depth tags, and rarity tiers in `createRegistry` + `createLootTable` (`rarityWeights`, `pityRules`, `roll`, `snapshot`/`restore`); place shoreline shells/herbs with `overlapCircle2D` pickup zones and store hauls in `createInventory`.
- **Cozy Zero-Fail Pacing (`no-fail-cozy`)**: Over-tensioned or slack lines never trigger game-over or gear loss—hooked fish slip gently back to the water while bait and stamina replenish naturally alongside low-pressure `createQuestTracker` errands.
- **Illustrated Field Codex**: Persist discovered species, record weights, forageable stamps, and biome pages in `src/persistence.ts` via `createMetaSaveStore` (`'unlock-codex'`) and `createSaveStore`.

## Visual & Feel Checklist
- **Framing & Depth**: Keep the angler, bobber ripples, and forageables **`>= 48 px`** across **`>= 5` depth layers** (`>= 3` layered illustration planes in `canvas2d`) with `bakeTerrainTexture2D`, contact shadows, water splashes (`createCanvas2DFx`, `ParticleSystem2D`), and `bloomStrength: 0` (or tight `<= 0.22`).
- **Tactile Catch Juice & Audio**: Render bespoke tension gauges and parchment codex cards (`bakeProceduralSurface`, `drawCard2D`, `drawRoundRect2D`), `createJuice` + `createTweenManager` catch reveals, and layered `audio.sfx('splash' | 'chime' | 'pageTurn' | 'woodTap')` paired with pitch-scaled `audio.playTone` reel tension cues.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createLootTable`, `springStep`, `createFsm`) with zero `Math.random()` or DOM imports; scale `botInput` via `ctx.skill` (`0.9` times bite windows, feathers reel holds inside the green tension zone, and sweeps shore forage; `0.25` reacts late and over-tensions) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean catch and codex-completion gradient.
