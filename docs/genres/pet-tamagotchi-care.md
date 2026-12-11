# Genre Playbook — Virtual Pet & Tamagotchi Care Sim (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for virtual pocket pets, need-decay care loops, cozy mini-interactions, and branching evolution sims.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id pet-tamagotchi-care --art pastel-crayon-sketch --play pointer-tactile --mode canvas2d --hud-style retro-lcd-bezel --audio chiptune-8bit --fail-state no-fail-cozy` (also `--art cozy-pastel | kawaii-sticker | gouache-storybook`, `--orientation portrait | landscape`)
- **Core Engine Primitives**: `@engine` (`createFsm`, `createBehaviorTree`, `btSelector`, `btSequence`, `btCondition`, `btAction`, `createMetaSaveStore`, `createSaveStore`, `createRegistry`, `createInventory`, `createTweenManager`, `easeOutBack`, `springStep`, `createJuice`, `createAudioDirector` with `audio.sfx` & `audio.playTone`, `resolveTelegraphSec`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `drawSpeechBubble2D`, `createCanvas2DFx`, `createStage2D`), `@engine/3d` (`createStage3D`, `loadNormalizedGlb`, `bakeProceduralPbrMaterial`)
- **Inputs & UI**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (tap/pet/feed/wash/play buttons + `1-5` hotkeys); mount care meters, age/stage, and coin pips in `cartridge.mountHud` and evolution codex in `cartridge.mountScreen`.

## Need-Decay, Care & Evolution Systems
- **Need-Decay FSM & Autonomous Pet AI (`createFsm` + `createBehaviorTree`)**: Drive life-phase and care states (`egg -> baby -> teen -> adult`, `idle -> hungry -> sleepy -> messy -> sick -> celebrating`) via `createFsm`, and run idle wandering, nap-seeking, toy-chasing, and urgent care-pinging through a stateless `createBehaviorTree` (`btSelector`, `btSequence`, `btCondition`, `btAction`).
- **Cozy Tactile Mini-Interactions**: Let players feed snacks from `createInventory`, scrub soap bubbles, pat/tickle via pointer strokes, and play quick rhythm/fetch mini-games; trigger `createCanvas2DFx` heart/star/soap bursts, `springStep`/`easeOutBack` squish bounces, and `drawSpeechBubble2D` mood barks.
- **Branching Growth & Persistent Codex (`createMetaSaveStore`)**: Evaluate care-score, discipline, and snack ratios registered in `createRegistry` at milestone timers to trigger branching evolutions; persist unlocked forms, care streaks, and keepsakes via `createSaveStore` + `createMetaSaveStore` (`'unlock-codex'` or `'branching-endings'`).
- **Fair Care Alerts (`resolveTelegraphSec`)**: Telegraph low-need tantrums, messes, or illness warnings for `>= 0.50s` (`resolveTelegraphSec`) with speech-bubble icons and gentle chime alerts before mood penalties apply.

## Visual & Feel Checklist
- **Layered Habitat & Crisp Framing (`>= 3` layers, `bloomStrength: 0`)**: Composite `bakeProceduralSurface` (`chalk` | `linen` | `parchment` | `pixel-dither`) backdrops, `drawNineSlice` device bezels/room mats, and an expressive `>= 64 px` multi-part pet (`focalSubjectSizePx >= 36`) with ground contact shadow and `drawSpeechBubble2D` barks.
- **Bespoke Tactile Audio & Juice**: Pair `createJuice` micro-bounces and `drawRoundRect2D` care gauges with `audio.sfx('chime' | 'splash' | 'uiClick' | 'powerup' | 'alarm')` plus pitch-scaled `audio.playTone` happy chirps and lullaby notes.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createFsm`, `createBehaviorTree`, `createInventory`) with zero `Math.random()` or DOM imports; expose current pet stage, need meters (hunger, hygiene, energy, joy), and unlocked evolutions via `inspect` and `visualMetrics`.
- In `botInput`, scale `ctx.skill` (`0.9` feeds balanced meals, cleans messes promptly, and completes mini-games before decay spikes; `0.25` reacts late or repeats junk treats) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clear care-score and evolution-tier gradient.
