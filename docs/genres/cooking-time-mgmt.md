# Genre Playbook — Cooking & Time-Management Rush (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for short-order kitchens, multi-station plating, beverage/pastry rushes, and diner service loops.

## Recommended Stack & Primitives
- **Scaffold**: `node tools/new-game.mjs <slug> --genre-id cooking-time-mgmt --art cozy-pastel --play drag-and-drop --mode canvas2d`
- **Core Engine Primitives**: `@engine`: `createInventory`, `createActionBuffer`, `createFsm`, `createRegistry`, `createTweenManager`, `createJuice`, `resolveTelegraphSec`, `createSaveStore`; `@engine/2d`: `createStageCanvas2D`, `bakeProceduralSurface`, `createCanvas2DFx`, `drawRoundRect2D`, `drawSpeechBubble2D`; `@engine/3d` (optional): `createStage3D`, `loadNormalizedGlb`.

## Order Flow, Station Timers & Ingredient Chaining
- **Order Tickets**: Pin active tickets on an overhead rail with distinct dish silhouettes, ordered step icons, and high-contrast patience bars (`>= 14 px` labels).
- **Ingredient Chaining (`createInventory`)**: Model prep chains (`raw` → `prepped` → `cooked` → `plated`) as deterministic `CraftingRecipe` steps via `createInventory` (`canCraft` / `craft` / `spend`) inside `src/sim/`.
- **Station Timers & Telegraphed Burn**: Drive station states (`idle` → `cooking` → `ready` → `warning` → `burnt`) with `createFsm`; enforce a `>= 0.50s`–`1.5s` (`resolveTelegraphSec`) pulsing warning + smoke/alarm cue before burning, and drain customer patience gradually with amber/red urgency tiers.
- **Combo Streak Tips**: Track fast back-to-back serves with `createActionBuffer` (`hitCombo` / `comboRemaining`) to award escalating tip multipliers (`+1x`..`+4x`), floating tip popups, and pitch-ascending audio cues.

## Visual & Feel Checklist
- **Kitchen Staging (`>= 3` layers, `bloomStrength: 0` for `cozy-pastel`)**: Textured counter/floor (`bakeProceduralSurface('wood' | 'linen' | 'mosaic')`), beveled stations (`>= 48–72 px`, `focalSubjectSizePx >= 36`) with ground contact shadows, and `createCanvas2DFx` steam/sizzle bursts + `createTweenManager` plate slides.
- **Dual Input**: Support both drag-and-drop and click-pick/click-place (`touchLayout: 'tap-only'`), plus right-click trash/cancel (`input.secondaryPressed`) and `audio.sfx('woodTap' | 'splash' | 'chime' | 'coin' | 'alarm')`.

## Bot / Sim Contract
- **Skill-Scaled `botInput`**: At `skill=0.9`, prioritize the lowest-patience ticket, rescue `warning` stations before burn, and chain `createInventory` prep without trashing plated dishes; at `skill=0.25`, serve FIFO with idle pauses via `ctx.rng` so `node tools/sim.mjs <slug> --bot --agency --json` proves `expert.avgScore >> idle.avgScore`.
- **Pacing**: Ramp ticket cadence and multi-ingredient recipes across `0–180s` so `film-3min.png` shows escalated rush pressure and tip streaks.
