# Genre Playbook — Music DJ Turntable & Beat-Mixing Deck (`genreProfile: 'avatar-action'` or `'pointer-puzzle'`)

Opt-in craft guide for dual-platter DJ turntables, beat-matched crossfading, vinyl scratch cues, and crowd hype mixing decks.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id music-dj-turntable --art neon-arcade-carpet --play turntable-scratch-cue --loop dj-crowd-hype-set --audio turntable-breakbeat --lighting club-strobe-magenta --meta-prog record-crate-vinyls --json` (alternates: `--art cassette-futurism | neon-noir-rain`, `--mode canvas2d` / `2d`)
- **Core Engine Primitives**: `@engine` (`createTimeline`, `createActionBuffer`, `createScoreTracker`, `createAudioDirector`, `audio.playTone`, `audio.sfx`, `createJuice`, `createSaveStore`, `createMetaSaveStore`, `createRegistry`, `resolveTelegraphSec`, `clamp`, `lerp`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `createCanvas2DFx`, `ParticleSystem2D`), `@engine/3d` (`createStage3D`, `createBurstParticles3D`)
- **Inputs & Timing**: Set `meta.tickRate: 120` Hz (`8.33 ms`), `touchLayout: 'tap-only'`, and `inputs: ['keyboard', 'mouse', 'touch', 'gamepad']` (Deck A/B cue pads, `A`/`D` or drag crossfader, `W`/`S` or wheel vinyl scratch, `Space` drop).

## Deck Systems, Cue Grid & Audio Synthesis
- **Sample-Accurate Cue Grid (`createTimeline`)**: Drive twin-deck BPM phrase loops, crossfade transitions, and incoming scratch cues deterministically via `createTimeline`, enforcing `>= 0.8–1.2s` visual approach telegraphs (`resolveTelegraphSec` floor `>= 0.50s`).
- **Crossfader & Scratch Buffers (`createActionBuffer`)**: Queue early cue taps, crossfader snaps, and backspin scratches (`defaultWindowSec: 0.08–0.12`) in `createActionBuffer` with forgiving `PERFECT <= 45 ms`, `GREAT <= 95 ms`, and `GOOD <= 140 ms` strike windows.
- **Combo Hype Grading (`createScoreTracker`)**: Track beat-match streaks, crowd hype multipliers, BPM phrasing splits (`recordSplit`), and `S`/`A`/`B`/`C` set grades via `createScoreTracker`, persisting unlocked vinyl crates via `createRegistry` + `createMetaSaveStore` (`'record-crate-vinyls'`).
- **Procedural Deck Audio (`createAudioDirector`)**: Synthesize basslines, chord stabs, and pitch-shifted scratch chirps via `audio.playTone` / `audio.playChord` + `audio.sfx('uiClick' | 'chime' | 'dash' | 'powerup' | 'victory')`, ducking harmonic volume smoothly on missed cues.

## Visual & Feel Checklist
- **Club Booth Framing (`>= 5` layers, `heroScreenSizePx >= 48`)**: Layer dark booth surface (`bakeProceduralSurface('circuit' | 'wood')`), dual `>= 180 px` spinning vinyl platters with tonearms & groove highlights, scrolling phrase waveform lanes, reactive crowd silhouettes, and tight bloom (`strength <= 0.24`, `threshold >= 0.88`, or `0` on `canvas2d`).
- **Tactile Deck Feedback & Bespoke `mountHud`**: Pair lane hues with distinct cue icons (cue diamond, scratch zigzag, fader chevron) for colorblind clarity; trigger `createCanvas2DFx` / `ParticleSystem2D` platter sparks, `createJuice` downbeat pulse, and a mixer-styled `src/ui/hud.ts` showing BPM, Deck A/B fader, combo, and hype meter.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createTimeline`, `createActionBuffer`, `createScoreTracker`, `clamp`, `lerp`) with zero `Math.random()` or DOM imports so `sim.mjs` verifies deterministically at `120` Hz.
- In `botInput`, read active `createTimeline` deck cues and crossfader target sides, scaling `ctx.skill` (`0.9` hits `PERFECT` cue drops, sweeps crossfader on phrase boundaries, and chains scratches; `0.25` introduces timing drift via `ctx.rng`) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a crisp hype and grade curve.
