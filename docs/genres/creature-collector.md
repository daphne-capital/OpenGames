# Genre Playbook — Creature Collector & Monster Rancher (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for creature tamers, monster ranchers, elemental squad battlers, and codex-collection RPGs.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id creature-collector --art pixel-16bit`
- **Core Engine Primitives**: `createTurnQueue`, `createFsm`, `createRegistry`, `createInventory`, `createMetaSaveStore` (`'unlock-codex'`), `createSaveStore`, `createTweenManager`, `createJuice`, `createAudioDirector` (`audio.sfx('powerup' | 'hit' | 'chime' | 'pageTurn')`), `createStage2D`, `createStageCanvas2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `createSpriteAnimator2D`, `ParticleSystem2D`, `drawNineSlice`
- **Inputs & UI**: Set `touchLayout: 'tap-only'` with `cartridge.mountHud` for party HP/XP bars, elemental badges, and capture lure stock, plus `cartridge.mountScreen` for ranch/team swap and codex pages.

## Visual & Feel Checklist
- **Elemental Type Matchups & Team Synergy**: Define species, elemental affinities (`fire`/`water`/`flora`/`volt`/`stone`), and squad aura bonuses in `createRegistry`; show crisp effectiveness tags (`2×` / `0.5×`) and distinct elemental silhouettes/emblems (colorblind-safe!).
- **Turn-Based Battles (`createTurnQueue` + `createFsm`)**: Schedule speed-ordered turns via `createTurnQueue`, drive `command -> telegraph -> resolve -> capture` phases via `createFsm`, and display `>= 0.50s` enemy attack wind-ups before impact.
- **Status Effects & Lunge Juice**: Track deterministic turn-ticking conditions (`burn`, `shock`, `bind`, `shield`) inside `src/sim/` turn hooks; trigger `createTweenManager` lunge arcs, `ParticleSystem2D` elemental bursts, and `createJuice` hit-flash/shake.
- **Capture Odds & Ranch Care**: Surface live capture probability (`HP% × statusBonus × lureTier`) on target rings, celebrate catches with `audio.sfx('chime')` + `powerup`, and manage treats/lures with `createInventory`.
- **Framing & Codex Persistence**: Render creatures `>= 48 px` (`>= 64 px` in duels) over `>= 5` layered arena/biome planes (`bakeTerrainTexture2D` / `bakeProceduralSurface`); persist discovered species and mastery in `src/persistence.ts` via `createMetaSaveStore` (`'unlock-codex'`) / `createSaveStore`.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createTurnQueue`, `createFsm`, `createRegistry`, `createInventory`) with zero `Math.random()` or DOM imports so `node tools/sim.mjs <slug> --agency --json` runs deterministically.
- In `botInput`, scale `ctx.skill`: `0.9` exploits `2×` elemental weaknesses, swaps injured leads, and throws lures below `30%` HP, while `0.25` picks neutral moves or wastes lures (`expert.avgScore >> idle.avgScore`).
- Escalate encounters across wild zones, status-inflicting elites, and ranch rival battles so `stepped-play` and `film-3min.png` verify captures, evolutions/level-ups, and codex growth.
