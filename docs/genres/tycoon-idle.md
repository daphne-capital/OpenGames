# Genre Playbook — Tycoon, Management & Incremental Idle (`genreProfile: 'physics-builder'`)

Opt-in craft guide for cozy workshops, shop/cafe management, automation tycoons, and incremental prestige games.

## Recommended Stack
- **Scaffold**: `--genre-id tycoon-idle --art cozy-pastel --setting cozy-pastoral --loop idle-prestige --audio lofi-cozy --mode canvas2d`
- **Engine Primitives**: `createRegistry`, `createSaveStore`, `createStageCanvas2D`, `bakeProceduralSurface`, `createJuice`, `sfx('coin' | 'woodTap' | 'chime')`

## Tactile Feedback & Pacing Curve
- **Alive World, Not a Spreadsheet**: Visualize production directly on the canvas—animated workstations, floating resource pops (`+12`), conveyor/worker motion, and visibly upgrading buildings (`focalSubjectSizePx >= 48 px`) across `>= 3` depth layers.
- **Meaningful Choices Within 30 Seconds**: Give the player an immediate active harvest/craft click verb PLUS their first automated upgrade within `10–15s`, followed by synergistic multipliers and milestone unlocks within `60–180s`.
- **Clean Persistence**: Save currencies, unlocked tiers, and prestige count in `src/persistence.ts` via `createSaveStore` (outside pure `src/sim/`).
- **Zero Dark Patterns**: Never include real-money shops, fake timers, VIP popups, or wait-to-play energy walls (`review.mjs` blocks forbidden terms automatically).

## Bot & Verification Tips
- Because `sim.mjs --agency` checks active play vs idle, ensure active player clicks/reinvestments meaningfully outpace doing nothing (`expert.avgScore >> idle.avgScore`) and `botInput` buys highest-ROI upgrades cleanly.
