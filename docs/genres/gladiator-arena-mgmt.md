# Genre Playbook — Gladiator Ludus & Arena Management (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for gladiator school (ludus) management, gear economies, autonomous arena bouts, and season ladders.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs my-ludus --title "My Ludus" --genre-id gladiator-arena-mgmt --art marble-neoclassical --play realtime-with-pause --mode 2d`
- **Core Engine Primitives**: `@engine` (`createMarketEconomy`, `createInventory`, `createFsm`, `createStatusEffectManager`, `createTurnQueue`, `createWaveDirector`, `createScoreTracker`, `draftWeightedUnique`, `pursue2D`, `arrive2D`, `flee2D`, `resolveTelegraphSec`, `createJuice`, `createSaveStore`, `audio.sfx`, `audio.setMusic`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `drawIsoTile2D`, `ParticleSystem2D`, `overlapCircle2D`), `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`)
- **Realtime-With-Pause**: Support `0x` (tactical ludus orders, gear swaps, and stance calls), `1x`, and `2x–3x` bout speeds via deterministic fixed-dt stepping inside `src/sim/`.

## Ludus, Combat & Crowd Systems
- **Roster Training & Gear Economy**: Price blades, shields, armor, and rations dynamically with `createMarketEconomy`, store ludus stock and forge `craft` recipes in `createInventory`, and draft recruits or traits via `draftWeightedUnique`.
- **Autonomous Arena Combat**: Drive each gladiator via explicit `createFsm` combat states (`approach` → `telegraph` → `strike` → `recover` → `guard` / `retreat`), `pursue2D` / `arrive2D` / `flee2D` steering, `overlapCircle2D` weapon reach checks, and `createStatusEffectManager` (`bleed`, `stun`, `fatigue`, `frenzy`).
- **Telegraphed Specials**: Enforce `>= 0.50s` (`resolveTelegraphSec`) wind-up arcs and `alarm` / `swordClash` cues before heavy cleaves, net throws, or beast charges resolve.
- **Crowd Favor & Season Ladder**: Track spectacle streaks with `createScoreTracker` (rewarding parries, disarm plays, and close saves with favor + coin bonuses), and schedule escalating rivals, boss champions, and league tiers via `createWaveDirector` + `createTurnQueue` + `createSaveStore`.

## Visual & Feel Checklist
- **Focal Scale & 5-Layer Depth**: Render articulated gladiators at **`>= 48–72 px`** with grounded contact shadows across `>= 5` depth layers (`bakeTerrainTexture2D` sand/marble pit, raked decals/scorch marks, arena columns/gates, fighters + `ParticleSystem2D` spark bursts, foreground banners/crowd rim), keeping bloom tight (`threshold >= 0.90`, `strength <= 0.22`).
- **Bespoke `mountHud` & Arena Audio**: Present treasury, roster HP/stamina, crowd favor meter, and season ladder inside marble/brass/parchment HUD frames with reactive `audio.sfx('swordClash' | 'hit' | 'coin' | 'alarm' | 'victory')` and `audio.setMusic`.

## Bot & Sim Contract
- In `botInput`, deterministically schedule training, trade gear, and set bout stances/focus targets (`skill=0.9` counters rival classes and rests wounded stars; `skill=0.25` overpays or sends fatigued fighters), proving real agency in `node tools/sim.mjs <slug> --bot --agency --json`.
