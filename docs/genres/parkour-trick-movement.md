# Genre Playbook — Parkour, Gravity-Flip & Trick Movement (`genreProfile: 'platformer'`)

Opt-in craft guide for high-speed parkour runners, gravity-flip gauntlets, wallrun arenas, and trick-combo arcades.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id skate-trick-arcade --art comic-halftone --play grapple-momentum --json` (or `--genre-id parkour-firstperson --art brutalist-concrete --mode 3d`)
- **Core Engine Primitives**: `CharacterMover2D`, `Tilemap2D`, `CameraRig2D`, `raycastTilemap2D`, `createStage2D`, `ParticleSystem2D`, `createActionBuffer` (`buffer`/`consume`, `setTimer`, `hitCombo`/`combo`/`resetCombo`), `createFsm`, `createJuice`, `springStep`, `clamp`, `damp`, `createAudioDirector` (`createStage3D`, `raycastAABB3D`, `createTrailRibbon3D`, `createBurstParticles3D` for 3D)
- **Inputs**: Support `['keyboard', 'gamepad', 'mouse', 'touch']` (`stick-buttons` touch layout for jump, flip/dash, and trick/slide).

## Momentum, Gravity-Flip & Trick Craft
- **Momentum Preservation**: Never hard-clamp horizontal speed down to base `maxSpeed` while airborne; use `damp` toward cruise only when grounded so wall-kicks, slides, and boosts carry `1.2×–1.8×` speed cleanly.
- **Coyote, Buffer & Wallrun Feel**: Use `createActionBuffer` (`100–130 ms` jump/flip buffers, `90–120 ms` ledge & wall-coyote timers, `0.35–0.85s` wallrun adhesion with reduced fall gravity and crisp diagonal wall-kick impulse).
- **Gravity Inversion**: Toggle `gravityDir` (`+1 / -1`) via `createActionBuffer.useCooldown('gravFlip', 0.25)` with a brief `60–90 ms` apex hang and damped camera lead reversal so ceiling transitions stay readable.
- **Trick Chain Multiplier**: Chain wall-transfers, air tricks, rail grinds, and mid-air gravity flips via `createActionBuffer.hitCombo(2.4)` (`1× → 8×` multiplier), banking on safe landing and calling `resetCombo()` on hazard/bail.

## Visual & Feel Checklist
- **Hero Scale & 5 Depth Layers**: Keep hero height `>= 64–96 px` (`>= 48 px` in 3D) across `>= 5` layers (skyline → distant architecture → kinetic rails/banners → beveled tiles/surfaces with contact shadows → hero + trails).
- **Speed Feedback & Telegraphs**: Layer `juice.squash`, `springStep` camera lag/FOV kick (`+4–8°` at peak speed), `ParticleSystem2D` / `createTrailRibbon3D` slipstreams, `>= 0.5s` hazard telegraphs, and pitch-escalating `jump` / `dash` / `land` / `powerup` audio cues.

## Bot / Sim Contract
- Teach `botInput` to scan ahead with `raycastTilemap2D` / `raycastAABB3D` for walls, pits, ceiling pads, and trick rails (`skill=0.9` chains wall-kicks, gravity flips, and mid-air tricks; `skill=0.25` clears basic gaps).
- Verify `1×60` vs `2×30` determinism and positive skill separation via `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json`.
