# Genre Playbook — Brawler & Fighting Duel (`genreProfile: 'avatar-action'`)

Opt-in craft guide for side-scrolling beat-em-ups, 2.5D brawlers, and 1v1 fighting duels.

## Recommended Stack
- **Scaffold**: `--genre-id brawler-beatemup | fighting-duel --art ink-cel-manga --play realtime-action`
- **Engine Primitives**: `createFsm`, `overlapAABB2D`, `SpatialHash2D`, `createJuice`, `ParticleSystem2D`, `sfx('hit' | 'swordClash' | 'dash')`

## Combat Framing & Frame-Data Craft
- **Large Expressive Silhouettes**: Render fighters at **`>= 72–110 px`** tall at `1280×720` with grounded contact shadows so stances, reach, and wind-ups read in a split second.
- **Explicit Attack FSM Phases (`createFsm`)**: Model every move cleanly as `startup` → `active` → `recovery` (plus `hitstun` / `blockstun` / `invuln`).
- **Fair Enemy Telegraphs**: Heavy strikes, grabs, and lunges MUST display **`>= 0.5s`** glowing wind-up posture + weapon glint + `alarm` / `swordClash` cue before active hurtframes begin.
- **Weight & Impact Juice**: Trigger `40–75 ms` hitstop on heavy connections, directional knockback, spark bursts, white hit-flash (`juice.flash`), and squash-stretch (`juice.squash`).

## Pacing & Arena Flow
- Keep arena depth clear (2.5D oblique lanes with grounded shadows or 1v1 stage bounds), escalating from basic grunts to armored bruisers, ranged flankers, and multi-phase boss rivals.
- For `vs-ai-duel`, scale rival reaction timing cleanly and make `botInput` space, block telegraphed heavies, and punish recovery windows.
