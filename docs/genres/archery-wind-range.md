# Genre Playbook — Archery & Wind Ballistics Range (`genreProfile: 'tactical-strategy' | 'avatar-action'`)

Opt-in craft guide for wind-ballistics archery ranges, moving-target trick-shot galleries, and draw-tension bow trials.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id artillery-trajectory --art gouache-storybook --play physics-slingshot --physics ballistic-trajectory --hud-style broadcast-scoreboard --loop time-attack-trial --mode canvas2d --quality polished` (or `--genre-id sports-arcade --mode 2d | 3d`)
- **Core Engine Primitives**: `@engine` (`createFsm`, `createScoreTracker`, `createJuice`, `patrolRoute2D`, `createTimeline`, `createTweenManager`, `EASINGS`, `createWaveDirector`, `resolveTelegraphSec`, `createRegistry`, `createSaveStore`, `createAudioDirector` / `audio.sfx`, `clamp`, `lerp`, `damp`, `smoothstep`, `normalizeSafe2D`, `normalizeSafe3D`, `valueNoise2D`); `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `CameraRig2D`, `bakeTerrainTexture2D`, `bakeProceduralSurface`, `createCanvas2DFx`, `ParticleSystem2D`, `overlapCircle2D`, `sweepAABB2D`); `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`, `createTrailRibbon3D`, `raycastSphere3D`)
- **Inputs & Controls**: Pull-and-release bow draw (pointer drag or hold/release), fine aim elevation, cancel deadzone / `secondaryPressed`, and `touchLayout: 'tap-only'`.

## Ballistics, Moving Targets & Scoring Systems
- **Draw-Tension Bow Aim (`createFsm`)**: Drive `idle -> draw -> fullDraw -> release -> recover` states with clamped tension (`0–100%`), subtle breath sway at peak hold, and a short dotted initial-arc preview that fades before the target so wind reading stays skill-based.
- **Wind-Vector Parabolic Arcs**: Integrate arrow velocity in fixed deterministic sub-steps with gravity, aerodynamic drag (`damp`), and `valueNoise2D`/`lerp` wind gusts; orient arrow shafts along `normalizeSafe2D`/`normalizeSafe3D` velocity and test impacts via `sweepAABB2D`, `overlapCircle2D`, or `raycastSphere3D`.
- **Moving Target Paths (`patrolRoute2D` / `EASINGS`)**: Glide rail targets, swinging pendulums, and bobbing medallions along `patrolRoute2D` (`'pingpong' | 'loop'`) and `EASINGS` / `smoothstep` curves; broadcast **`>= 0.50s`** (`resolveTelegraphSec`) wind-shift flags and armored-shutter warnings via `createTimeline`.
- **Bullseye Streak Grading (`createScoreTracker`)**: Award concentric ring tiers (`outer -> inner -> bullseye` X-ring), scale consecutive bullseye streak multipliers, evaluate quiver/time par splits and `S/A/B/C/D` ranks via `createScoreTracker`, and persist medal bests in `createSaveStore`.

## Visual & Feel Checklist
- **Range Depth & Focal Scale**: Frame targets and archer/bow rig **`>= 36–48 px`** across **`>= 3–5` depth layers** (`bakeProceduralSurface` / `bakeTerrainTexture2D` / `bakeProceduralPbrMaterial`, distant ridge silhouettes, animated wind pennants & grass, contact shadows, `bloomStrength <= 0.16` or `0` for painterly/Canvas2D).
- **Impact Hitstop, Trails & Bespoke HUD**: Trigger crisp `25–50 ms` `createJuice` hitstop + camera punch on bullseyes, fletching trails (`createTrailRibbon3D` / `createCanvas2DFx` splinter bursts & ring popups), `audio.sfx('dash' | 'shoot' | 'woodTap' | 'hit' | 'chime' | 'victory')`, and a bespoke `mountHud` wind-vane dial, quiver pips, and score ribbon.

## Bot / Sim Contract
- Keep arrow sub-steps, wind gusts, target paths, and `createScoreTracker` pure and deterministic inside `src/sim/` using `ctx.rng` (zero `Math.random()` or DOM; persist records outside `src/sim/` via `createSaveStore`).
- Scale `botInput` with `ctx.skill`: `0.9` solves parabolic gravity, wind drift, and moving-target lead for high bullseye streaks, while `0.25` under-compensates crosswind and target speed (`node tools/sim.mjs <slug> --steps 1800 --bot --agency --json`).
