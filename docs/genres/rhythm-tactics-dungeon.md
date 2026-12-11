# Genre Playbook — Rhythm Tactics Dungeon Crawler (`genreProfile: 'narrative-rpg'` or `'tactical-strategy'`)

Opt-in craft guide for beat-locked grid roguelikes, musical dungeon crawlers, and telegraphed tactical rhythm combat.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id topdown-rpg-roguelike --art dark-gothic --play grid-step-turn --pacing rhythm-locked --world-gen dungeon-bsp-rooms --camera top-down --mode 2d --quality polished` (also `--genre-id deck-tactics-grid | tactical-srpg --art tarot-occult | pixel-16bit | neon-cyber --mode 3d`)
- **Core Engine Primitives**: `@engine` (`createTimeline`, `createActionBuffer`, `createScoreTracker`, `generateBspDungeon`, `findPathGrid`, `bfsReachable`, `computeShadowcastFov2D`, `dijkstraMap2D`, `createFsm`, `createTurnQueue`, `createTweenManager`, `createInventory`, `createStatusEffectManager`, `createJuice`, `createSaveStore`, `resolveTelegraphSec`, `createAudioDirector` with `audio.sfx` / `audio.playTone`); `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `Tilemap2D`, `CameraRig2D`, `bakeTerrainTexture2D`, `bakeProceduralAtlas2D`, `SpriteBatch2D`, `ParticleSystem2D`, `createCanvas2DFx`); `@engine/3d` (`createStage3D`, `applyArtStyle3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`, `createBurstParticles3D`)
- **Inputs & Timing**: Set `tickRate: 120` Hz (`8.33 ms`) or crisp `60` Hz beat quantization with `inputs: ['keyboard', 'gamepad', 'mouse', 'touch']` (`WASD`/Arrows step-attack, `Space` wait/parry, swipe/d-pad touch).

## Beat-Locked Grid, Telegraphs & Dungeon Systems
- **Beat-Locked Movement (`createTimeline` & `createActionBuffer`)**: Drive BPM beat/sub-beat cues deterministically with `createTimeline` and capture buffered directional/parry inputs via `createActionBuffer` (`defaultWindowSec: 0.12`, `PERFECT <= 45 ms`, `GREAT <= 95 ms`); animate tile hops in `110–150 ms` (`createTweenManager` + `easeOutBack`) and break streaks on off-beat whiffs.
- **Telegraphed Enemy Beat Patterns**: Step foes on `createTurnQueue` / `createFsm` beat cadences (`idle` → `windup` → `strike` → `recover`) with `dijkstraMap2D` / `findPathGrid` routing, guaranteeing **`>= 0.50s`** (`resolveTelegraphSec`) highlighted hazard tiles and direction chevrons before damage lands.
- **Combo Multiplier Grading (`createScoreTracker`)**: Award beat-accurate kills, parries, and room clears through `createScoreTracker` (`tiers`, `decaySec`, `S`/`A`/`B`/`C`/`D` grades, floor `recordSplit`) paired with `createInventory` weapons/relics and `createStatusEffectManager` buffs.
- **Procedural BSP Rooms (`generateBspDungeon`)**: Carve connected vaults, `bossRoom`, and `treasureRooms` onto `Tilemap2D` via `generateBspDungeon(ctx.rng, ...)` (never `Math.random`), verify reachability with `bfsReachable`, and update room reveal fog via `computeShadowcastFov2D`.

## Visual & Feel Checklist
- **Framing, Materials & Bloom**: Frame hero/enemies **`>= 48 px`** across **`>= 5` depth layers** (`tactical-strategy` floor `>= 36 px / 3` layers) using `bakeProceduralAtlas2D` / `loadNormalizedGlb`, `bakeTerrainTexture2D` / `bakeProceduralPbrMaterial` stone floors, contact shadows, and tight HDR bloom (`threshold >= 0.88`, `strength <= 0.24`).
- **Rhythmic Floor & Telegraph Readability**: Pulse checkerboard floor runes on the beat, flash upcoming enemy attack tiles crimson **`>= 0.50s`** ahead of impact, and layer `createJuice` hitstop/shake, `ParticleSystem2D` / `createBurstParticles3D` bursts, and `audio.sfx('footstep' | 'swordClash' | 'hit' | 'chime' | 'alarm')` + `audio.playTone`.
- **Bespoke `mountHud` & Metronome**: Mount a themed dungeon bezel/ribbon displaying a converging beat-bar indicator, active combo multiplier + grade badge, HP/shield pips, equipped relic slots, floor depth, and explored `computeShadowcastFov2D` minimap.

## Bot & Sim Contract
- **Pure Sim & Persistence**: Keep `generateBspDungeon`, `createTimeline`, `createActionBuffer`, `createScoreTracker`, `createFsm`, and `botInput` strictly pure in `src/sim/` (zero `Math.random`, DOM, or renderer imports); persist meta-currency/unlocks in `src/persistence.ts` via `createSaveStore`.
- **Skill-Scaled `botInput`**: At `ctx.skill = 0.9`, fire `createActionBuffer` steps inside `createTimeline` beat windows, sidestep telegraphed strike tiles, and route via `findPathGrid`/`bfsReachable` toward treasures and stairs; at `0.25`, mistime beats via `ctx.rng` or walk into telegraphs so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean score/survival gradient.
