# Genre Playbook — Sports, Golf & Precision Physics (`genreProfile: 'physics-builder' | 'avatar-action'`)

Opt-in craft guide for golf, billiards, curling, bowling, slingshot sports, and precision ball-physics games.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --genre-id golf-precision --art sunny-stylized --play physics-slingshot --physics golf-putting-friction --hud-style broadcast-scoreboard` (or `--genre-id sports-arcade --art tabletop-wood`)
- **Core Engine Primitives**: `@engine` (`createFsm`, `createJuice`, `createSaveStore`, `normalizeSafe2D`, `normalizeSafe3D`, `damp`, `clamp`), `@engine/2d` (`Stage2D`, `createStageCanvas2D`, `CameraRig2D`, `bakeTerrainTexture2D`, `overlapCircle2D`, `resolveCircleCircleBounce2D`, `resolveCircleAABBBounce2D`, `sweepAABB2D`), `@engine/3d` (`createStage3D`, `Heightfield3D`, `createTrailRibbon3D`, `resolveSphereAABB3D`)
- **Inputs**: Aim-pull-release slingshot drag, keyboard fine-aim + power hold, `R` / HUD **Retry Shot** reset, and `touchLayout: 'tap-only'`.

## Visual & Feel Checklist
- **Aim-Pull-Release Slingshot**: Draw a segmented dotted aim trajectory + clamped power ring (`0–100%`) with a center cancel deadzone, locking input until ball velocity settles below rest threshold.
- **Rolling Friction & Spin**: Apply surface-tuned `damp` friction (green, fairway, rough, sand/ice), lateral topspin/backspin curve, and deterministic sub-stepped rebounds (`resolveCircleAABBBounce2D`, `resolveCircleCircleBounce2D`, `resolveSphereAABB3D`).
- **Wind & Slope Telegraphs**: Display **`>= 0.5s`** pre-shot wind pennants/streamlines, animated slope chevron contours, and clear hazard rims before release.
- **Focal Scale & Depth**: Keep ball/puck and cup/pins **`>= 36–48 px`** with grounded contact shadows, `>= 3–5` depth/terrain layers (`bakeTerrainTexture2D` / `Heightfield3D`), and `bloomStrength <= 0.16` (or `0` for tabletop/illustrative styles).
- **Par/Medal Scoring & Broadcast Scoreboard HUD**: Mount a bespoke `broadcast-scoreboard` `mountHud` showing hole/frame, strokes vs. par (`Eagle / Birdie / Par`), Gold/Silver/Bronze medal targets, wind vector, and 1-click **Instant Shot Retry**.
- **Impact & Cup Juice**: Pair `createJuice` micro-shake, `createTrailRibbon3D` / turf dust bursts, cup-lip rim-out tension, and `ctx.audio.sfx('woodTap' | 'chime' | 'victory')`.

## Bot & Sim Contract
- **Deterministic Sub-Steps**: Step ball roll, spin, and bounce in fixed sub-steps guarded by `normalizeSafe2D`/`normalizeSafe3D` (zero `Math.random()`) so `sim.mjs` `1×60` vs. `2×30` replay stays exact.
- **Skill-Scaled `botInput`**: Aim toward the cup/target while compensating for wind and slope (`ctx.skill = 0.9` banks cleanly under par; `0.25` adds angle/power scatter) so `node tools/sim.mjs <slug> --bot --agency --json` proves skill agency across multi-hole progression.
