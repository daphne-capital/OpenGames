# Genre Playbook — Arcade Pinball & Brick Breaker (`genreProfile: 'avatar-action'`)

Opt-in craft guide for portrait pinball tables, brick-breaker paddles, and elastic bumper-chain arcades.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id arcade-pinball-breaker --art retro-crt --physics pinball-elastic --orientation portrait --json`
- **Core Engine Primitives**: `createStage2D` / `createStageCanvas2D`, `resolveCircleCircleBounce2D`, `resolveCircleAABBBounce2D`, `overlapCircleAABB2D`, `ParticleSystem2D`, `createActionBuffer`, `createJuice`, `createFsm`, `createAudioDirector`, `normalizeSafe2D`, `clamp` (`createStage3D` optional for tilted 3D cabinets)

## Physics, Flipper & Bumper Craft
- **Sub-Stepped Elastic Reflection**: Run `4–6` fixed sub-steps inside `stepWorld` using `resolveCircleCircleBounce2D` (bumpers/multiballs, `invMass: 0` on static pegs) and `resolveCircleAABBBounce2D` (rails, bricks, paddles); clamp ball speed and enforce minimum vertical deflection to prevent horizontal loops.
- **Flipper Angular Impulse**: Sweep flippers over `45–70 ms` with `createActionBuffer` (`100 ms` buffer) and inject tangential angular impulse (`ω × r`) on contact so early/late hits aim cleanly across upper lanes.
- **Bumper Multipliers & Escalation**: Chain pop-bumpers, drop-targets, and breakable brick rows to step combo multipliers (`1× → 8×`) and trigger multiball or fever gates across the 3-minute arc.

## Visual & Feel Checklist
- **Portrait Framing (`720×1280`)**: Set `meta.viewport: { width: 720, height: 1280, orientation: 'portrait' }`, keep primary hero paddle/flipper span `>= 48 px` (`>= 96–140 px` table width), `>= 5` lit cabinet/playfield depth layers, and tight bloom (`strength <= 0.24`).
- **Tactile Impact Feedback**: Layer `20–35 ms` `juice.hitstop`, `juice.flash`, `ParticleSystem2D` spark bursts, `>= 0.5s` lane/hazard telegraphs, and pitch-ascending `audio.playTone` / `audio.sfx` cues (`hit`, `coin`, `powerup`).

## Bot / Sim Contract
- Teach `botInput` to predict ball `(x, y, vx, vy)` crossing at the flipper/paddle plane (`skill=0.9` times directional flipper shots and tracks rebounds; `skill=0.25` reacts late with slight jitter via `ctx.rng`).
- Verify `1×60` vs `2×30` determinism and positive skill separation via `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json`.
