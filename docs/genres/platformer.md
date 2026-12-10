# Genre Playbook — Platformer (`genreProfile: 'platformer'`)

Opt-in craft guide for precision, action, and metroidvania 2D/3D platformers.

## Recommended Stack
- **Scaffold**: `--genre-id platformer-metroidvania | endless-runner --art pixel-16bit | sunny-stylized` (`Stage2D` or `StageCanvas2D` with `pixelArt: true`)
- **Engine Primitives**: `Tilemap2D`, `CharacterMover2D`, `CameraRig2D`, `createActionBuffer`, `createTweenManager`, `createFsm`, `springStep`

## Non-Negotiable Feel Numbers
- **Hero Screen Scale**: **`>= 64–96 px`** tall at `1280×720` so foot placement and jump arcs read effortlessly.
- **Coyote Time**: `90–120 ms` (`5–7` ticks at 60 Hz) after walking off a ledge.
- **Jump Buffering**: `100–130 ms` (`6–8` ticks) before landing so early inputs always fire.
- **Variable Jump Height**: Cut upward velocity (`vy *= 0.45–0.55`) only on release *after* initiation tick.
- **Apex Hang**: Lower gravity by `30–40%` when `|vy| < 75 px/s` for crisp air control.
- **Camera Lookahead**: Lead horizontally `60–110 px` in facing direction with smooth damping (`CameraRig2D`).

## Visual & Audio Craft
- **5 Depth Layers**: Sky/clouds → distant mountains/parallax silhouettes → mid props/foliage → beveled tiles with ground contact shadows → hero/enemies + landing dust & squash-stretch (`juice.squash`).
- **Telegraphs**: Spikes, crushers, and jumpers give `>= 0.5s` visual shake/glow + `alarm` / `footstep` cues before striking.
- **Fair Hitboxes**: Keep hero hurtbox `0.75–0.82×` of visual body; make coin/pickup magnets slightly generous (`1.15×`).

## Bot & Verification Tips
- Give `botInput` forward path scanning via `Tilemap2D` lookahead (detect walls/pits 2–3 tiles ahead, hold jump across gaps).
- Run `node tools/sim.mjs <slug> --agency --json` to confirm an active runner climbs platforms and scores well above an idle character.
