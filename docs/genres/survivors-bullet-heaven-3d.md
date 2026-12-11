# Genre Playbook — 3D Survivors & Bullet-Heaven Arena (`genreProfile: 'avatar-action'`)

Opt-in craft guide for 3D Vampire-Survivors-style auto-attacking horde arenas, XP gem magnet sweeps, and escalating boss waves.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id survivors-bullet-heaven-3d --art biopunk-chitin-glow --mode 3d` (also `--art dark-gothic | neon-cyber | orbital-hdr`)
- **Core Engine Primitives**: `@engine` (`SpatialHash3D`, `flocking2D`, `seek2D`, `pursue2D`, `resolveDamage`, `createHealthPool`, `createLootTable`, `createWaveDirector`, `createStatusEffectManager`, `createJuice`, `Pool`, `resolveTelegraphSec`, `normalizeSafe3D`, `damp`, `createAudioDirector`, `audio.sfx`, `audio.playTone`), `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `createInstancedGlbBatch`, `bakeProceduralPbrMaterial`, `buildProceduralEnvMap3D`, `applyArtStyle3D`, `createBurstParticles3D`, `createTrailRibbon3D`, `TacticalOverlay3D`, `QualityGovernor`)

## Horde Sim, Combat & Weighted Level-Up Drafts
- **Instanced Hordes & `SpatialHash3D`**: Index active enemies, projectiles, and XP gems in `SpatialHash3D` each tick; render 100–500+ swarm units, orbs, and auto-fire bolts in single draw calls via `createInstancedGlbBatch` under `QualityGovernor`.
- **Flocking XZ Pursuit**: Drive swarm kiting on the arena XZ plane (`(x, z)` mapped to `flocking2D` / `pursue2D` / `seek2D`) with `SpatialHash3D` neighbor queries so hordes encircle the hero without collapsing into one point.
- **Armor, Crit & I-Frames**: Model hero and elite durability with `createHealthPool` (`iFramesSec`, shields, regen) and evaluate hits via `resolveDamage` (armor mitigation, crit rolls via `ctx.rng`, elemental resistances, knockback).
- **Weighted Drafts & Escalation**: Drive 3-minute swarm surges and boss milestones with `createWaveDirector` (`>= 0.50s` via `resolveTelegraphSec` before boss charges/AoEs) and offer non-repeating 3-card level-up upgrades via `createLootTable.rollUniqueDraft(3, ctx.rng)`.

## Visual & Feel Checklist
- **Zero Primitives & 5-Layer Depth**: Author `.glb.gz` hero, enemy archetypes, destructible props, and pickups via `node tools/blender.mjs` (`loadNormalizedGlb`), grounded on `bakeProceduralPbrMaterial` arena terrain with `buildProceduralEnvMap3D`, contact shadows, fog, and silhouette landmarks; keep hero screen height **`>= 48–96 px`** (`focalSubjectSizePx >= 48`).
- **Telegraphs, Tight Bloom & Audio Juice**: Render crisp `>= 0.50s` ground warning decals + `audio.sfx('alarm')` before enemy leaps/volleys; keep HDR bloom tight (`threshold >= 0.88`, `strength <= 0.26`, or `0` for matte/ink styles); pair `createBurstParticles3D` / `createTrailRibbon3D` and `createJuice` hitstop with `audio.sfx('hit' | 'coin' | 'powerup' | 'explosion')` and pitch-rising `audio.playTone` on XP pickup chains.
- **Bespoke `mountHud`**: Build a world-themed arena HUD (XP progress ribbon, active weapon/passive slot grid, wave/boss timer, HP & shield bar) plus crisp level-up draft cards (`TacticalOverlay3D` optional for elite/boss health bars).

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `SpatialHash3D`, `flocking2D`, `resolveDamage`, `createHealthPool`, `createLootTable`, `createWaveDirector`) with zero DOM, Three.js, or `Math.random()` imports.
- In `botInput`, read `SpatialHash3D` density to kite open lanes, sweep toward nearby XP gem clusters, exit `>= 0.50s` hazard rings, and pick draft upgrades deterministically (`skill=0.9` prioritizes damage/AoE synergies and dodges; `skill=0.25` wanders into swarms) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
