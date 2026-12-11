# Genre Playbook — Rhythm & Music Action (`genreProfile: 'avatar-action'`)

Opt-in craft guide for lane-based rhythm games, beat-synced action, and musical timing challenges.

## Recommended Stack
- **Scaffold**: `--genre-id rhythm-music --play rhythm-timing --physics arcade-kinematic` (`tickRate: 120` Hz default)
- **Engine Primitives**: `createAudioDirector` (`audio.playTone` / `audio.playChord`), `Pool`, `createJuice`, `ParticleSystem2D`

## Timing & Audio-Sync Craft
- **120 Hz Precision**: Keep `meta.tickRate: 120` (`8.33 ms` tick) so judgement windows stay rock-solid and deterministic in both browser and headless `sim.mjs`.
- **Generous Judgement Windows**: `PERFECT <= 45 ms`, `GREAT <= 95 ms`, `GOOD <= 140 ms`, `MISS > 140 ms` — display crisp floating judgement text + lane flash on every hit.
- **Visual Lead-In**: Spawn beat markers with **`>= 0.8–1.2s`** scroll telegraph down high-contrast highway lanes toward a bright judgement bar; color-code beat subdivisions (downbeat vs offbeat) AND pair with distinct note shapes.
- **Musical Feedback**: Drive procedural harmonic notes via `audio.playTone` / `audio.playChord` using `recipes.audio.scaleHz` so hitting notes feels directly connected to the melody (and muting/ducking subtly on miss).

## Pacing & Escalation
- Ramp chart density across 3 minutes: intro quarter-notes (`0–45s`) → eighth-note patterns + holds (`45–120s`) → double-lane chords & fever multiplier sections (`120–180s`).

## Bot & Verification Tips
- Give `botInput` deterministic lookahead to strike lanes when note distance crosses the judgement line (`skill=0.9` hits `PERFECT`; `skill=0.25` adds slight jitter via `ctx.rng`), verified via `node tools/sim.mjs <slug> --bot --agency --json`.
