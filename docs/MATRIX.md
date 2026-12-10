# OpenGames 14-Axis Composable Universal Game Matrix

OpenGames decouples **art direction**, **genre**, **play style**, **camera perspective**, **render mode / viewport orientation**, **world setting**, **progression loop**, **audio soundscape**, **physics / sim model**, **player structure**, **difficulty curve**, **world generation**, **HUD & UI presentation**, and **narrative tone** into fourteen independent, composable axes (`engine/core/art-recipes.ts`, `engine/core/genre-catalog.ts`, `engine/core/matrix-axes.ts`, `engine/core/matrix-prompt.ts`, `engine/core/matrix.ts`). Pick any combination via `node tools/new-game.mjs` (or `--from-prompt "..."` / `--preview`) or compose defaults programmatically with `composeGameBlueprint(...)`.

Inspect the full live catalog from the CLI at any time:

```bash
node tools/new-game.mjs --list-matrix --json
```

---

## Axis 1 — 24 Art Directions (`--art` / `meta.artStyle`)

Every art direction defines a complete visual recipe: shell `themeOverrides` (with CJK-safe typography), `Palette2D` colors, `Preset3DConfig` overrides, procedural surface/terrain/PBR defaults, pixel-art snapping, and calibrated HDR bloom (including **`bloomStrength: 0`** for crisp pixel, ink, painterly, and tabletop aesthetics).

| `ArtStyleId` (`--art`) | Label | Base Preset | Bloom (`strength / threshold`) | `pixelArt` | Surface (`bakeProceduralSurface`) | Typography | Preferred Renderer |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| `neon-cyber` | Neon Cyber | `neon-cyber` | `0.24 / 0.89` | `false` | `pixel-dither` | `sans` | `2d` / `3d` |
| `sunny-stylized` | Sunny Stylized | `sunny-stylized` | `0.16 / 0.94` | `false` | `linen` | `rounded` | `2d` / `3d` |
| `retro-crt` | Retro CRT | `retro-crt` | `0.22 / 0.90` | `true` | `pixel-dither` | `mono` | `2d` / `3d` |
| `tactical-clean` | Tactical Clean | `tactical-clean` | `0.16 / 0.93` | `false` | `stone` | `sans` | `2d` / `3d` |
| `orbital-hdr` | Orbital HDR | `orbital-hdr` | `0.24 / 0.88` | `false` | `stone` | `sans` | `3d` / `2d` |
| `pixel-8bit` | 8-Bit Pixel | `retro-crt` | `0 / 1.0` | `true` | `pixel-dither` | `mono` | `canvas2d` |
| `pixel-16bit` | 16-Bit Pixel | `custom` | `0 / 1.0` | `true` | `pixel-dither` | `mono` | `canvas2d` |
| `hand-painted-parchment` | Hand-Painted Parchment | `custom` | `0 / 1.0` | `false` | `parchment` | `serif` | `canvas2d` |
| `watercolor-storybook` | Watercolor Storybook | `sunny-stylized` | `0 / 1.0` | `false` | `linen` | `serif` | `canvas2d` |
| `ink-cel-manga` | Ink & Cel Manga | `custom` | `0 / 1.0` | `false` | `parchment` | `display` | `canvas2d` |
| `dark-gothic` | Dark Gothic | `custom` | `0.14 / 0.92` | `false` | `stone` | `serif` | `2d` / `3d` |
| `cozy-pastel` | Cozy Pastel | `sunny-stylized` | `0 / 1.0` | `false` | `linen` | `rounded` | `canvas2d` |
| `tabletop-wood` | Tabletop Wood & Felt | `custom` | `0 / 1.0` | `false` | `wood` | `serif` | `canvas2d` |
| `noir-monochrome` | Noir Monochrome | `custom` | `0.08 / 0.94` | `false` | `stone` | `serif` | `2d` / `3d` |
| `synthwave-vapor` | Synthwave Outrun | `neon-cyber` | `0.25 / 0.88` | `false` | `pixel-dither` | `display` | `2d` / `3d` |
| `voxel-blocky` | Voxel Blocky | `sunny-stylized` | `0.08 / 0.95` | `false` | `pixel-dither` | `mono` | `3d` / `2d` |
| `lowpoly-clay` | Low-Poly Clay | `sunny-stylized` | `0.06 / 0.96` | `false` | `linen` | `rounded` | `3d` / `2d` |
| `sci-fi-industrial` | Sci-Fi Industrial | `tactical-clean` | `0.18 / 0.91` | `false` | `stone` | `mono` | `3d` / `2d` |
| `isometric-diorama` | Isometric Diorama | `sunny-stylized` | `0.12 / 0.94` | `false` | `stone` | `sans` | `3d` / `2d` |
| `minimalist-bauhaus` | Minimalist Bauhaus | `custom` | `0 / 1.0` | `false` | `linen` | `sans` | `canvas2d` |
| `ukiyo-woodblock` | Ukiyo-e Woodblock | `custom` | `0 / 1.0` | `false` | `parchment` | `serif` | `canvas2d` |
| `papercraft-origami` | Papercraft Origami | `sunny-stylized` | `0 / 1.0` | `false` | `linen` | `rounded` | `canvas2d` |
| `stained-glass` | Luminous Stained Glass | `custom` | `0.16 / 0.91` | `false` | `stone` | `serif` | `2d` / `3d` |
| `custom` | Custom Style | `custom` | `0.14 / 0.92` | `false` | `linen` | `sans` | `any` (`2d`/`canvas2d`/`3d`/`custom`) |

> Art styles with `preferCanvas2d: true` (`pixel-8bit`, `pixel-16bit`, `hand-painted-parchment`, `watercolor-storybook`, `ink-cel-manga`, `cozy-pastel`, `tabletop-wood`, `minimalist-bauhaus`) default cleanly to `bloomStrength: 0` and crisp Canvas2D surfaces unless a 3D camera or explicit `--mode` overrides them.

---

## Axis 2 — 30 Genres (`--genre-id` / `meta.genreId`)

Each genre maps to a `GenreProfile` (controlling `VisualMetrics` framing & depth thresholds), default play style, camera, art style, render mode, orientation, and opt-in genre playbook (`docs/genres/*.md`).

| `GenreId` (`--genre-id`) | `GenreProfile` | Default Play Style | Default Camera | Default Art Style | Mode | Orient | Min Focal / Layers | Playbook |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `action-survivor` | `avatar-action` | `twin-stick-aim` | `top-down` | `neon-cyber` | `2d` | `landscape` | `48px / 5` | `docs/genres/action-shooter.md` |
| `shmup-bullet-hell` | `avatar-action` | `realtime-action` | `vertical-scroll` | `synthwave-vapor` | `2d` | `portrait` | `48px / 5` | `docs/genres/action-shooter.md` |
| `brawler-beatemup` | `avatar-action` | `realtime-action` | `2.5d-oblique` | `ink-cel-manga` | `2d` | `landscape` | `64px / 5` | `docs/genres/brawler-fighting.md` |
| `platformer-metroidvania` | `platformer` | `precision-platformer` | `side-view` | `sunny-stylized` | `2d` | `landscape` | `64px / 5` | `docs/genres/platformer.md` |
| `endless-runner` | `platformer` | `precision-platformer` | `side-view` | `sunny-stylized` | `2d` | `landscape` | `64px / 5` | `docs/genres/platformer.md` |
| `puzzle-match-logic` | `pointer-puzzle` | `pointer-tactile` | `fixed-board` | `cozy-pastel` | `canvas2d` | `any` | `36px / 3` | `docs/genres/puzzle-board.md` |
| `word-trivia` | `pointer-puzzle` | `pointer-tactile` | `fixed-board` | `minimalist-bauhaus` | `canvas2d` | `portrait` | `36px / 3` | `docs/genres/puzzle-board.md` |
| `card-deckbuilder` | `pointer-puzzle` | `drag-and-drop` | `fixed-board` | `hand-painted-parchment` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/card-deckbuilder.md` |
| `board-tabletop` | `tactical-strategy` | `turn-based` | `fixed-board` | `tabletop-wood` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/puzzle-board.md` |
| `tower-defense` | `tactical-strategy` | `realtime-with-pause` | `isometric` | `tactical-clean` | `3d` | `landscape` | `36px / 3` | `docs/genres/tactics-td.md` |
| `tactical-srpg` | `tactical-strategy` | `turn-based` | `isometric` | `isometric-diorama` | `2d` | `landscape` | `36px / 3` | `docs/genres/tactics-td.md` |
| `rts-4x` | `tactical-strategy` | `realtime-with-pause` | `isometric` | `tactical-clean` | `2d` | `landscape` | `36px / 3` | `docs/genres/tactics-td.md` |
| `physics-contraption` | `physics-builder` | `drag-and-drop` | `side-view` | `lowpoly-clay` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/physics-sandbox.md` |
| `city-base-builder` | `physics-builder` | `realtime-with-pause` | `isometric` | `isometric-diorama` | `3d` | `landscape` | `36px / 3` | `docs/genres/tactics-td.md` |
| `tycoon-idle` | `physics-builder` | `idle-incremental` | `fixed-board` | `cozy-pastel` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/tycoon-idle.md` |
| `topdown-rpg-roguelike` | `narrative-rpg` | `realtime-action` | `2.5d-oblique` | `pixel-16bit` | `2d` | `landscape` | `36px / 3` | `docs/genres/narrative-rpg.md` |
| `visual-novel-narrative` | `narrative-rpg` | `narrative-choice` | `fixed-board` | `watercolor-storybook` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/narrative-rpg.md` |
| `racing-driving` | `avatar-action` | `vehicle-steering` | `third-person-chase` | `synthwave-vapor` | `3d` | `landscape` | `48px / 5` | `docs/genres/racing-driving.md` |
| `flight-space-sim` | `avatar-action` | `vehicle-steering` | `third-person-chase` | `orbital-hdr` | `3d` | `landscape` | `48px / 5` | `docs/genres/3d-action-flight.md` |
| `fps-tps-shooter` | `avatar-action` | `first-person-look` | `first-person` | `sci-fi-industrial` | `3d` | `landscape` | `48px / 5` | `docs/genres/3d-action-flight.md` |
| `rhythm-music` | `avatar-action` | `rhythm-timing` | `vertical-scroll` | `neon-cyber` | `2d` | `landscape` | `48px / 5` | `docs/genres/rhythm-music.md` |
| `sports-arcade` | `avatar-action` | `realtime-action` | `top-down` | `sunny-stylized` | `2d` | `landscape` | `48px / 5` | `docs/genres/action-shooter.md` |
| `sandbox-creative` | `physics-builder` | `physics-sandbox` | `orbital-3d` | `voxel-blocky` | `3d` | `landscape` | `36px / 3` | `docs/genres/physics-sandbox.md` |
| `horror-stealth` | `avatar-action` | `realtime-action` | `top-down` | `dark-gothic` | `2d` | `landscape` | `48px / 5` | `docs/genres/stealth-horror.md` |
| `fighting-duel` | `avatar-action` | `realtime-action` | `side-view` | `ink-cel-manga` | `2d` | `landscape` | `64px / 5` | `docs/genres/brawler-fighting.md` |
| `auto-battler` | `tactical-strategy` | `drag-and-drop` | `isometric` | `tactical-clean` | `3d` | `landscape` | `36px / 3` | `docs/genres/tactics-td.md` |
| `survival-crafting` | `avatar-action` | `realtime-action` | `top-down` | `pixel-16bit` | `2d` | `landscape` | `48px / 5` | `docs/genres/narrative-rpg.md` |
| `mystery-detective` | `narrative-rpg` | `narrative-choice` | `fixed-board` | `noir-monochrome` | `canvas2d` | `landscape` | `36px / 3` | `docs/genres/narrative-rpg.md` |
| `arcade-pinball-breaker` | `avatar-action` | `realtime-action` | `vertical-scroll` | `retro-crt` | `2d` | `portrait` | `48px / 5` | `docs/genres/physics-sandbox.md` |
| `custom` | `custom` | `custom` | `custom` | `custom` | `canvas2d` | `landscape` | `36px / 3` | `docs/API.md` |

---

## Axis 3 — 14 Play Styles (`--play` / `meta.playStyle`)

Play styles configure active input devices, virtual touch overlay layout (`meta.touchLayout`), pointer lock (`meta.pointerLock`), and default tick rate.

| `PlayStyleId` (`--play`) | Label | Inputs | `touchLayout` | `pointerLock` | Tick Rate | Recommended Primitives |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `realtime-action` | Real-Time Action | `keyboard`, `mouse`, `gamepad`, `touch` | `stick-buttons` | `false` | `60` | `createFsm`, `createJuice` |
| `precision-platformer` | Precision Platformer | `keyboard`, `gamepad`, `touch` | `stick-buttons` | `false` | `60` | `CharacterMover2D`, `createJuice` |
| `twin-stick-aim` | Twin-Stick Aim | `keyboard`, `mouse`, `gamepad`, `touch` | `dual-stick` | `false` | `60` | `SpatialHash2D`, `Pool` |
| `pointer-tactile` | Pointer / Tap Tactile | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `createJuice` |
| `drag-and-drop` | Drag & Drop | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `createJuice` |
| `turn-based` | Turn-Based | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `createTurnQueue` |
| `realtime-with-pause` | Real-Time With Pause | `mouse`, `keyboard`, `touch` | `tap-only` | `false` | `60` | `createRegistry` |
| `first-person-look` | First-Person Look | `keyboard`, `mouse`, `gamepad` | `dual-stick` | `true` | `60` | `raycastAABB3D` |
| `vehicle-steering` | Vehicle / Flight Steering | `keyboard`, `gamepad`, `touch` | `stick-buttons` | `false` | `60` | `createTrailRibbon3D` |
| `rhythm-timing` | Rhythm Timing | `keyboard`, `mouse`, `touch`, `gamepad` | `tap-only` | `false` | `120` | `createAudioDirector` |
| `idle-incremental` | Idle / Incremental | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `createSaveStore` |
| `narrative-choice` | Narrative Choice | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `createFsm`, `createSaveStore` |
| `physics-sandbox` | Physics Sandbox | `mouse`, `touch`, `keyboard` | `tap-only` | `false` | `60` | `SpatialHash2D` |
| `custom` | Custom Play Style | `keyboard`, `mouse`, `gamepad`, `touch` | `stick-buttons` | `false` | `60` | `defineGame` |

---

## Axis 4 — 10 Camera Perspectives (`--camera` / `meta.cameraStyle`)

| `CameraStyleId` (`--camera`) | Label | Requires 3D | Prefers Portrait | World Plane | Recommended Modes |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `top-down` | Top-Down | `false` | `false` | `xy` | `2d`, `canvas2d`, `3d` |
| `side-view` | Side-View | `false` | `false` | `xy` | `2d`, `canvas2d`, `3d` |
| `isometric` | Isometric | `false` | `false` | `xz` | `3d`, `2d`, `canvas2d` |
| `2.5d-oblique` | 2.5D Oblique | `false` | `false` | `xy` | `2d`, `canvas2d`, `3d` |
| `third-person-chase` | Third-Person Chase | `true` | `false` | `xz` | `3d` |
| `first-person` | First-Person | `true` | `false` | `xz` | `3d` |
| `orbital-3d` | Orbital 3D | `true` | `false` | `xz` | `3d` |
| `fixed-board` | Fixed Board / Tabletop | `false` | `false` | `xy` | `canvas2d`, `2d`, `3d` |
| `vertical-scroll` | Vertical Scroll | `false` | `true` | `xy` | `2d`, `canvas2d`, `3d` |
| `custom` | Custom Camera | `false` | `false` | `xy` | `canvas2d`, `2d`, `3d`, `custom` |

---

## Axis 5 — 4 Render Modes (`--mode`) × 3 Viewport Orientations (`--orientation`)

- **Render Modes (`GameRenderMode`)**:
  - `2d` — Hardware-accelerated WebGL2 `Stage2D` (`@engine/2d`): lit sprites, GPU `bakeTerrain`, `gouache`/`gloss` multi-part rigs, tight HDR bloom.
  - `canvas2d` — Crisp HTML5 Canvas2D `StageCanvas2D` (`@engine/2d`): `pixelArt: true` nearest-neighbor scaling, `bakeProceduralSurface`, `drawNineSlice`, `rasterizeSvgSprite`, zero-bloom illustration/board/card/puzzle worlds.
  - `3d` — Three.js HDR `Stage3D` (`@engine/3d`): `.glb.gz` streaming (`loadNormalizedGlb`), procedural PBR (`bakeProceduralPbrMaterial`), PMREM IBL, `QualityGovernor`.
  - `custom` — Clean-room blank cartridge for custom WebGL/WGSL shaders, bespoke SVG/DOM boards, or hybrid renderers.
- **Viewport Orientations (`ViewportOrientation`)**:
  - `landscape` — Default `1280×720` desktop/widescreen framing.
  - `portrait` — Vertical `720×1280` arcade/mobile framing (auto-selected by `vertical-scroll`, `shmup-bullet-hell`, and `word-trivia`).
  - `any` — Fluid layout adapting cleanly across desktop landscape and mobile portrait viewports.

---

## Axes 6–14 — Universe, Loop, Audio, Physics, Players, Difficulty, World Gen, HUD & Tone (`engine/core/matrix-axes.ts`)

- **Axis 6 — 16 Settings / World Universes (`--setting` / `meta.setting`)**: `sci-fi-space`, `cyberpunk-metro`, `high-fantasy`, `dark-medieval`, `modern-urban`, `post-apocalyptic`, `historical-ancient`, `steampunk-clockwork`, `cozy-pastoral`, `underwater-abyss`, `microscopic-bio`, `mythic-eastern`, `western-frontier`, `horror-eldritch`, `abstract-geometric`, `custom` — defines prop vocabulary, lighting cues, and default art/audio pairing when omitted.
- **Axis 7 — 11 Progression / Session Loops (`--loop` / `meta.loopStyle`)**: `endless-score-chase`, `wave-survival`, `roguelike-run`, `stage-campaign`, `puzzle-pack`, `match-versus`, `open-sandbox`, `narrative-chapters`, `daily-challenge`, `idle-prestige`, `custom` — defines win/loss rules, 3-minute escalation beats, and `createSaveStore` persistence guidance.
- **Axis 8 — 11 Audio Soundscapes (`--audio` / `meta.audioStyle`)**: `arcade-synth`, `chiptune-8bit`, `synthwave-retro`, `lofi-cozy`, `acoustic-tabletop`, `dark-ambient`, `orchestral-epic`, `industrial-percussive`, `minimal-foley`, `silent-tactile`, `custom` — maps to `musicMood`, BPM, curated SFX palettes across all 22 `SfxPresetId`s, and harmonic `scaleHz` for `playTone`/`playChord`.
- **Axis 9 — 12 Physics / Simulation Models (`--physics` / `meta.physicsModel`)**: `arcade-kinematic`, `platformer-gravity`, `topdown-steering`, `grid-discrete`, `hex-tactical`, `rigid-bounce`, `vehicle-drift`, `flight-6dof`, `turn-state-machine`, `card-rule-engine`, `none`, `custom` — injects matching `@engine` / `@engine/2d` / `@engine/3d` physics & pathing primitives into `DESIGN.md`.
- **Axis 10 — 7 Player Structures (`--players` / `meta.playerMode`)**: `solo-endless`, `solo-campaign`, `vs-ai-duel`, `local-hotseat`, `local-coop-split`, `async-leaderboard`, `custom` — defines single-player vs local multiplayer seats and `botInput` verification role.
- **Axis 11 — 7 Difficulty Curves (`--difficulty` / `meta.difficultyCurve`)**: `relaxed-cozy`, `steady-ramp`, `arcade-steep`, `punishing-precision`, `adaptive-dynamic`, `sandbox-peaceful`, `custom` — configures minimum telegraph wind-up (`0.50–0.85s`), hurtbox forgiveness (`0.72–0.78×`), undo allowance, and pacing notes.
- **Axis 12 — 8 World Structures (`--world-gen` / `meta.worldGen`)**: `authored-levels`, `procedural-rooms`, `procedural-endless`, `open-chunked`, `arena-single`, `board-seeded`, `branching-nodes`, `custom` — configures level/world generation primitives and layout strategy.
- **Axis 13 — 9 HUD & UI Styles (`--hud-style` / `meta.hudStyle`)**: `cockpit-mfd`, `parchment-ribbon`, `minimal-floating`, `arcade-marquee`, `tactical-bezel`, `pixel-frame`, `storybook-banner`, `diegetic-world`, `custom` — guides bespoke `mountHud` chrome, borders, and telemetry layout matched to `meta.artStyle`.
- **Axis 14 — 8 Narrative Tones (`--tone` / `meta.tone`)**: `heroic-epic`, `cozy-wholesome`, `tense-suspense`, `whimsical-playful`, `gritty-tactical`, `melancholic-poetic`, `arcade-kinetic`, `custom` — calibrates feedback `juiceScale` (`0.65×–1.20×`) and in-game copy voice.

---

## CLI Examples

```bash
# 1. Inspect every valid ID across all 14 orthogonal axes
node tools/new-game.mjs --list-matrix --json

# 2. Dry-run preview a 14-axis blueprint from plain English (zero files written!)
node tools/new-game.mjs --from-prompt "cozy underwater watercolor puzzle with diegetic hud" --preview --json

# 3. Auto-compose and scaffold all 14 axes directly from a plain-English prompt
node tools/new-game.mjs crypt-cards --title "Crypt Cards" --from-prompt "dark gothic turn-based eldritch card deckbuilder with branching map" --json

# 2. Dark-Gothic Eldritch Roguelike SRPG (Isometric Hex Tactics)
node tools/new-game.mjs ash-citadel --title "Ash Citadel" --genre-id tactical-srpg --art dark-gothic --setting horror-eldritch --loop roguelike-run --audio dark-ambient --physics hex-tactical --players solo-campaign --json

# 3. Hand-Painted Parchment Card Deckbuilder (Canvas2D, zero bloom)
node tools/new-game.mjs quill-covenant --title "Quill Covenant" --genre-id card-deckbuilder --art hand-painted-parchment --setting high-fantasy --play drag-and-drop --camera fixed-board --mode canvas2d --json

# 4. Vertical 16-Bit Pixel Bullet-Hell Shmup (Portrait Canvas2D)
node tools/new-game.mjs star-danmaku --title "Star Danmaku" --genre-id shmup-bullet-hell --art pixel-16bit --setting sci-fi-space --play realtime-action --camera vertical-scroll --orientation portrait --mode canvas2d --json

# 5. Cozy Pastel Tycoon / Idle Workshop (Canvas2D)
node tools/new-game.mjs tea-botanica --title "Tea Botanica" --genre-id tycoon-idle --art cozy-pastel --setting cozy-pastoral --loop idle-prestige --audio lofi-cozy --mode canvas2d --json

# 6. Sci-Fi Industrial 3D First-Person Shooter (Pointer Lock + Stage3D)
node tools/new-game.mjs iron-bulkhead --title "Iron Bulkhead" --genre-id fps-tps-shooter --art sci-fi-industrial --setting post-apocalyptic --play first-person-look --camera first-person --mode 3d --quality flagship --json
```

---

## Runtime Composition Helpers

```ts
import { getArtStyleRecipe } from '@engine';
import { composeGameBlueprint } from '@engine/matrix';
import { getPalette2DForArtStyle } from '@engine/2d';
import { applyArtStyle3D } from '@engine/3d';

// Resolve all 14 axes + shell theme overrides + audio palette + HUD/tone + viewport defaults in one call:
const bp = composeGameBlueprint({
  genre: 'tactical-srpg',
  art: 'dark-gothic',
  play: 'turn-based',
  camera: 'isometric',
  setting: 'horror-eldritch',
  loop: 'roguelike-run',
  audio: 'dark-ambient',
  physics: 'hex-tactical',
  players: 'solo-campaign',
  hudStyle: 'tactical-bezel',
  tone: 'tense-suspense',
});

// Inspect exact art recipe (bloom, pixelArt, surfaceKind, themeOverrides, palette2d):
const art = getArtStyleRecipe('hand-painted-parchment');

// 2D renderer: derive a full Palette2D directly from any of the 24 ArtStyleIds:
const palette2d = getPalette2DForArtStyle('dark-gothic');

// 3D renderer: apply lighting, sky, fog, ground PBR, and bloom from any ArtStyleId:
applyArtStyle3D(stage3d.scene, 'sci-fi-industrial');
```
