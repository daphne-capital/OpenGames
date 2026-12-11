# Genre Playbook — Music Sandbox & Rhythm Runner (`genreProfile: 'pointer-puzzle'` or `'platformer'`)

Opt-in craft guide for step-sequencer music sandboxes, groove loopers, and lane/runner rhythm games.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id music-sandbox-sequencer --art cassette-futurism --mode canvas2d` (also `--genre-id rhythm-runner --art neon-cyber --play rhythm-lane-tap --mode 2d`)
- **Core Engine Primitives**: `@engine` (`createTimeline`, `createActionBuffer`, `createScoreTracker`, `createAudioDirector`, `createHistoryStack`, `createSaveStore`, `createJuice`), `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `CharacterMover2D`, `ParticleSystem2D`), `@engine/3d` (`createStage3D`, `createBurstParticles3D`)
- **Inputs & Precision**: Set `tickRate: 120` Hz (`8.33 ms`) for tight timing, `touchLayout: 'tap-only'`, and `inputs: ['keyboard', 'mouse', 'touch', 'gamepad']` with `playTone` / `playChord` melodic synth and `sfx('woodTap' | 'chime' | 'dash')`.

## Visual & Feel Checklist
- **Sample-Accurate Beat Timeline (`createTimeline`)**: Drive BPM subdivisions, bar loops, and scrolling cue tracks deterministically via `createTimeline` with `>= 0.8s` visual lead-in before the strike bar.
- **Input Tolerance Buffer (`createActionBuffer`)**: Queue early taps (`defaultWindowSec: 0.08–0.12`) in `createActionBuffer` and resolve forgiving `PERFECT <= 45 ms`, `GREAT <= 95 ms`, and `GOOD <= 140 ms` hit windows without dropped inputs.
- **Combo Multiplier & Rank Grading (`createScoreTracker`)**: Track hit streaks, fever multipliers, accuracy percentage, and final `S` / `A` / `B` / `C` rank thresholds cleanly with `createScoreTracker`.
- **Stage Framing & Tactile Pads (`>= 3–5` layers)**: Pair distinct lane/pad shapes with colorblind-safe hues (`>= 36 px` pads on `circuit`/`wood` Canvas2D surfaces or `>= 64 px` runner hero across `>= 5` layers, tight bloom `<= 0.24`), plus bespoke `mountHud` for BPM, combo, and rank meter.
- **Audio-Visual Juice**: Trigger harmonic scale tones via `playTone` / `playChord`, pad pulse rings and `ParticleSystem2D` bursts via `createJuice`, and undoable pattern snapshots via `createHistoryStack` + `createSaveStore`.

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createTimeline`, `createActionBuffer`, `createScoreTracker`) with zero `Math.random()` or DOM imports so `sim.mjs` verifies deterministically at `120` Hz.
- In `botInput`, read upcoming `createTimeline` beat cues or empty sequencer slots and scale `ctx.skill` (`0.9` lands `PERFECT` hits and balanced grooves; `0.25` adds timing drift via `ctx.rng` or sparse misses) so `node tools/sim.mjs <slug> --bot --agency --json` proves a clean score and rank gradient.
