# Genre Playbook — Pinball Roguelike & Peg-Dropper (`genreProfile: 'avatar-action'`)

Opt-in craft guide for roguelike pinball tables, peg-dropper deckbuilders, elastic bumper chains, and quota-boss runs.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id pinball-roguelike --art mayan-jade-carving --physics pinball-elastic --orientation portrait --quality polished` (alternates: `--art art-deco-gilded | tarot-occult | retro-crt`, `--mode canvas2d`)
- **Core Engine Primitives**: `@engine` (`createLootTable`, `draftWeightedUnique`, `createDeck`, `createWaveDirector`, `createScoreTracker`, `createRegistry`, `createStatusEffectManager`, `resolveDamage`, `createHealthPool`, `createActionBuffer`, `createFsm`, `createJuice`, `createTweenManager`, `createSaveStore`, `resolveTelegraphSec`, `createAudioDirector` via `audio.sfx` / `audio.playTone`, `normalizeSafe2D`, `clamp`); `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `resolveCircleCircleBounce2D`, `resolveCircleAABBBounce2D`, `overlapCircle2D`, `overlapCircleAABB2D`, `ParticleSystem2D`, `bakeTerrainTexture2D`, `paintTerrain2D`, `bakeProceduralAtlas2D`, `bakeProceduralSurface`, `getPalette2DForArtStyle`); `@engine/3d` (`createStage3D`, `createBurstParticles3D`, `bakeProceduralPbrMaterial`)
- **Inputs**: Portrait `inputs: ['mouse', 'touch', 'keyboard']` (`A`/`D` or Left/Right flippers, drag/mouse-aim plunger or peg-dropper angle, `Space`/tap launch, `1`–`3`/click relic draft).

## Bumper Chains, Relic Synergies & Quota Bosses
- **Sub-Stepped Elastic Bumper Chains**: Run `4–6` fixed sub-steps inside `stepWorld` using `resolveCircleCircleBounce2D` (multiballs & `invMass: 0` static pegs/bumpers) and `resolveCircleAABBBounce2D` (walls, flippers, shields); clamp max speed, enforce minimum vertical deflection, and track chain hits in `createScoreTracker`.
- **Relic Tag Synergies & Drafts**: Register orb/relic definitions in `createRegistry` with elemental/mechanic tags (`volt`, `crit`, `split`, `frost`), roll 3-choice weighted post-round rewards via `createLootTable` (`rollUniqueDraft` with `tags` & `pityRules`) or `draftWeightedUnique`, and compute tag-threshold synergy multipliers purely in `src/sim/` feeding `resolveDamage` & `createStatusEffectManager`.
- **Escalating Quota Bosses (`createWaveDirector`)**: Step encounter rounds, breather draft windows, and escalating score/HP quotas through `createWaveDirector`; telegraph boss peg-locks, drain hazards, and armor shifts `>= 0.50s` ahead (`resolveTelegraphSec`) before calling `notifyBossDefeated()` on quota clear.

## Visual & Feel Checklist
- **Portrait Depth & Focal Scale (`720×1280`)**: Set `meta.viewport: { width: 720, height: 1280, orientation: 'portrait' }`, frame hero launcher/flippers `>= 48 px` across `>= 5` lit cabinet layers (`paintTerrain2D(..., 'jade-carving', ...)` / `bakeTerrainTexture2D` + `bakeProceduralAtlas2D`), and keep HDR bloom tight (`threshold >= 0.88`, `strength <= 0.24`, or `0` on `tarot-occult`/matte styles).
- **Peg Readability & Chain Juice**: Pair peg hues with distinct engraved silhouettes (Crit, Bomb, Shield, Refresh) for colorblind clarity; layer `createJuice` micro-hitstop/shake, `ParticleSystem2D` sparks, floating damage pops, and pitch-ascending `audio.playTone` + `audio.sfx('hit' | 'coin' | 'powerup' | 'alarm')`.
- **Bespoke `mountHud` & `mountScreen`**: Mount a carved-tablet/marquee HUD showing round quota progress, shots/balls remaining, combo multiplier, and active relic tag pips, plus an unboxed 3-card relic draft overlay via `cartridge.mountScreen`.

## Bot & Sim Contract
- **Pure Deterministic Sim**: Keep `resolveCircleCircleBounce2D`, `createLootTable`, `createDeck`, `createWaveDirector`, `createScoreTracker`, and relic tag-synergy scoring DOM-free in `src/sim/` using `ctx.rng` so `1×60` vs `2×30` ticks match identically; persist meta unlocks in `src/persistence.ts` via `createSaveStore`.
- **Skill-Scaled `botInput`**: At `ctx.skill = 0.9`, aim shots through dense high-value/refresh peg lanes, sweep flippers via `createActionBuffer` on predicted drain crossings, and draft tag-matching relics; at `0.25`, perturb aim via `ctx.rng` and pick suboptimal drafts so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves strong agency.
