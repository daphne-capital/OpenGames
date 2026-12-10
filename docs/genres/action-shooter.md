# Genre Playbook — Action, Survivor, Bullet-Hell & Arcade Sports (`genreProfile: 'avatar-action'`)

Opt-in craft guide for top-down arena survivors, twin-stick shooters, bullet-hell shmups, and fast arcade sports.

## Recommended Stack
- **Scaffold**: `--genre-id action-survivor | shmup-bullet-hell | sports-arcade` (`Stage2D` or `StageCanvas2D`; `orientation: portrait` for vertical shmups)
- **Engine Primitives**: `SpatialHash2D`, `Pool`, `createFsm`, `createJuice`, `ParticleSystem2D`, `normalizeSafe2D`

## Combat Readability & Feel Numbers
- **Hero Scale & Graze Hurtbox**: Render hero at **`>= 48–64 px`** with a crisp glowing core; keep the actual damage hurtbox at **`0.65–0.80×`** (or central core for bullet-hell) so near-misses feel thrilling and fair.
- **Projectile Color Hierarchy**: Friendly shots = cool/bright family (`cyan`/`ice`/`gold`); hostile bullets = high-contrast warm/alert family (`crimson`/`magenta`/`amber`) with dark outer rims so patterns read over any background.
- **Telegraphs**: Chargers, laser sweepers, and boss patterns show **`>= 0.5s`** aim lines or pulsing warning rings + `alarm` cue before firing.
- **Impact Choreography**: Combine `25–50 ms` hitstop on elite kills, subtle directional shake (`0.25–0.45`), pitch-varied `shoot`/`hit`/`explosion` (`rateLimitMs: 45`), and ascending `coin`/`powerup` chimes.

## 3-Minute Escalation Arc
- **0–45s**: Core movement + basic swarm/volley + instant XP/pickup feedback.
- **45–120s**: Introduce 2nd & 3rd enemy archetypes (flanker, sniper/turret, splitter) + weapon/upgrade draft.
- **120–180s**: Elite or multi-phase boss (`createFsm`) with telegraphed pattern shifts and arena hazard lanes.

## Bot & Verification Tips
- Teach `botInput` to compute threat repulsion vectors from nearby hazards/bullets while steering toward pickups (`skill=0.9` dodges tight patterns; `skill=0.25` reacts slower) and verify with `node tools/sim.mjs <slug> --bot --agency --json`.
