---
name: opengames-critic
description: Mandatory fresh blind adversarial visual and gameplay critic for OpenGames. Audits .shots/review/*.png evidence sheets and VisualMetrics against the 12-Point Automatic Rejection Rubric and outputs structured APPROVE or REJECT fix orders.
license: MIT
---

# OpenGames Critic — Mandatory Fresh Blind Adversarial Visual & Gameplay Gate

Use this skill to audit an OpenGames build **after** `node tools/review.mjs <slug> --json` passes all 20 mechanical checks and **before** declaring any `polished` (default) or `flagship` game finished.

## 1. Hard Separation-of-Powers Rule (Zero Self-Grading!)

- **Builders May NEVER Grade Their Own Screenshots**: The agent context that wrote `games/<slug>/src/**` suffers from sunk-cost blindness and is **strictly forbidden** from issuing final visual approval.
- **Spawn a Fresh Read-Only Critic Subagent**: Before reporting completion (at Gate 1 for `target: demo`, and again at Gate 2 for `target: production`), the builder agent MUST spawn a **fresh read-only subagent** (`research` / `Explore` / read-only `Task` worker) with zero prior authoring history and pass it this skill path plus `<slug>`.
- **Fallback Only If Harness Strictly Lacks Subagents**: If running in a single-agent CLI with zero subagent tool, execute a dedicated cold-eye critic pass in a separate turn that opens every `.shots/review/*.png` file via `Read` and scores all 12 rubric items verbatim without excusing any defect.

### Builder-to-Critic Subagent Invocation Prompt

```text
You are the Blind Adversarial Art & Gameplay Director for OpenGames.
Read `.agents/skills/opengames-critic/SKILL.md` FIRST and enforce every rule with zero leniency.
Target game: `games/<slug>/`.
1. Read `games/<slug>/DESIGN.md`, `games/<slug>/game.json`, and `games/<slug>/.shots/review/review-packet.json` (or run `node tools/review.mjs <slug> --json` if missing).
2. Open EVERY image in `games/<slug>/.shots/review/` (`gallery.png`, `title-1280x720.png`, `busy-play-1280x720.png`, `film-3min.png`, and any `lang-*.png` or Blender 4-view proof sheets) using `Read`.
3. Grade all 12 items of the Automatic Rejection Rubric. Any single failure forces `VERDICT: REJECT` with exact file-level rework orders. Assume the build contains programmer-art shortcuts until the pixels prove otherwise.
```

---

## 2. Required Evidence Pack (`games/<slug>/.shots/review/`)

Verify that `node tools/review.mjs <slug> --json` generated and passed all 20 mechanical stages AND inspect every image below at `1280×720` with multimodal `Read`:

1. **`gallery.png`** (`?scene=gallery`): Studio pedestal lineup isolating every hero, enemy archetype, boss, key prop, terrain tile, and signature VFX.
2. **`title-1280x720.png`**: Initial boot title screen framing, emblem/typography craft, live or staged world backdrop, and 1-input start clarity.
3. **`busy-play-1280x720.png`**: Peak mid-combat action frame showing hero scale, 5-layer depth, hostile color hierarchy, tight HDR bloom, and bespoke `mountHud`.
4. **`film-3min.png`**: Multi-frame 3-minute (`0s → 180s`) gameplay filmstrip proving wave escalation, new enemy/hazard mechanics, and scenic/phase progression.
5. **`lang-<xx>.png`** *(when `languages.length > 1`)*: Localized title and HUD verification for CJK/European glyph legibility and zero text clipping.
6. **Blender 4-View Sheets** *(when `blender.mjs` 3D `.glb.gz` or pre-rendered 2D sprite assets are used)*: Front, three-quarter, side, and top views confirming beveled silhouettes, clean normals, and cohesive PBR materials.

---

## 3. The 12-Point Automatic Rejection Rubric (Universal Craft Floor + Genre-Profile Adaptation)

Read `meta.genreProfile` (`avatar-action` | `platformer` | `pointer-puzzle` | `tactical-strategy` | `physics-builder` | `narrative-rpg` | `custom`), `meta.artStyle` (100 styles), `meta.hudStyle` (36 styles), `meta.lightingMood` (32 moods), `meta.metaProgression` (28 schemas), `meta.pacing`, `meta.controlScheme`, `meta.colorPaletteMood` (incl. `colorblind-okabe-ito`, `colorblind-deuteranopia-safe` & `high-contrast-accessible`), `meta.failStateStyle`, `meta.combatStyle`, `meta.aiBehavior`, `meta.vfxDensity`, `meta.sessionLength`, `meta.economyModel`, `meta.narrativeDelivery`, `meta.physicsFeel`, `meta.cameraJuice`, `meta.progressionCurve`, `meta.worldScale`, `meta.soundMix`, `meta.uiDensity`, `meta.accessibilityPreset`, `meta.proceduralAudioFoley`, `meta.animationStyle`, `meta.scoringStructure`, and `meta.viewport` from `review-packet.json` / `game.json` before grading. **The universal visual craft bar never lowers** (zero programmer-art placeholders, crisp typography, bespoke HUD, real progression, clean audio, art-staged title), while genre- and medium-specific thresholds adapt cleanly to the game's art direction and mechanics.

Score **every** item `PASS` or `REJECT`. **A single `REJECT` on any of the 12 points makes the overall verdict `VERDICT: REJECT`.**

### 1. Primitive Geometric Actors (`REJECT` Immediately)
- **Fail Condition**: Hero, enemies, bosses, tiles, cards, units, or key props look like raw unshaded SDF circles, rectangles, triangles, or bare Three.js `Box`/`Sphere`/`Cylinder`/`Cone` mashups (`VisualMetrics.rawPrimitiveActors > 0`), or lack surface shading, illustration detail, and contact shadows.
- **Required Bar**: Sculpted/beveled `.glb.gz` models (`loadNormalizedGlb`), pre-rendered lit 2D sprite sheets (`tools/blender.mjs`), multi-part (`>= 6–12` parts) lit `gouache`/`gloss` articulated rigs, or richly illustrated/textured `StageCanvas2D` / custom sprites, cards, tiles, and emblems with shading, bevels, and contact shadows.

### 2. Muddy HDR Bloom Washout (`> 6%` Near-White Pixels, or `> 45%` on Zero-Bloom Light Paper)
- **Fail Condition**: Overblown glow turns actors, projectiles, or floor tiles into radioactive white blobs (`> 6%` of viewport pixels clipped near pure white for bloomed/dark games, or `> 45%` on zero-bloom light-paper styles; or when bloom is active: `bloomThreshold < 0.88` or `bloomStrength > 0.26`).
- **Required Bar**: Either **tight, selective HDR accents** (`bloomThreshold >= 0.88`, `bloomStrength <= 0.26`) confined to energy cores/highlights, OR **intentional zero-bloom (`bloomStrength === 0`)** for all 54 crisp zero-bloom styles (pixel-art, `isometric-pixel`, `retro-ega-16`, `pico-micro-pixel`, `retro-cga-4color`, `retro-amiga-copper`, `retro-c64-palette`, `retro-dos-vga`, ink/manga, `cel-comic-noir`, `monochrome-manga-tone`, `linocut-woodcut`, `woodcut-grimoire`, `copperplate-etching`, `risograph-duotone`, `pastel-risograph-zine`, `pop-art-screenprint`, `gouache-storybook`, `kawaii-sticker`, `paper-theater`, `folk-paper-cutout`, `isometric-paper-craft`, `porcelain-delft`, `terracotta-fresco`, `greek-terracotta-vase`, `alchemy-manuscript`, `cartographic-atlas`, `chinese-gongbi-silk`, `noir-charcoal-sketch`, `zine-collage`, `nordic-tapestry`, `pastel-chalk-soft`, `pastel-crayon-sketch`, `steampunk-blueprint`, `isometric-bauhaus`, `bauhaus-poster-bold`, `minimal-zen-sand`, watercolor, parchment, woodblock, origami, Bauhaus, or matte tabletop)—with crisp contrast and zero muddy washout.

### 3. Tiny Focal Subject / Zoomed-Out Ant Void
- **Fail Condition**: At `1280×720`, the hero measures `< 48 px` (`< 64–96 px` for platformers/brawlers/character-action), OR for non-avatar `genreProfile`s (`pointer-puzzle`, `tactical-strategy`, `physics-builder`, `narrative-rpg`, `custom`), the primary interactive focal subject (`focalSubjectSizePx` — tile, card, unit, contraption, or portrait) measures `< 36 px` and feels cramped or unreadable in vast dead space.
- **Required Bar**: Unmistakable screen presence (`heroScreenSizePx >= 48` [or `>= 64–96` for character-focused genres], or `focalSubjectSizePx >= 36` for non-avatar genres) with balanced composition and zero wasted void.

### 4. Bare Wireframe Grid or Flat Solid-Color Void Backdrop
- **Fail Condition**: Gameplay floats over a debug wireframe grid (`debugGridActive: true`), a flat untextured solid clear color, or insufficient depth (`depthLayers < 5` for action/platformer/3D worlds; `depthLayers < 3` for board/card/puzzle/illustrated `genreProfile`s).
- **Required Bar**: Layered depth suited to the genre: 5 layers for action/3D worlds (sky, mid-ground parallax, textured playfield + contact shadows, lit actors, crisp VFX), or `>= 3` tactile material layers for board/puzzle/card/narrative games (textured environment/table surface, recessed board/playmat with contact shadows, illustrated interactive pieces + crisp feedback FX).

### 5. Generic Cookie-Cutter Debug HUD Pills
- **Fail Condition**: `bespokeHudMounted === false`, fallback `.og-chip` debug pills are visible, or `src/ui/hud.ts` renders plain unstyled text boxes that could belong to any generic template.
- **Required Bar**: Bespoke world-themed `cartridge.mountHud` (`src/ui/hud.ts`) art-directed to the game's fiction (cockpit MFD, riveted brass/wood frames, parchment banners, botanical bookplates, tabletop score rails) with crisp status meters and reactive feedback.

### 6. Indistinct Interactive & Threat Color / Silhouette Hierarchy
- **Fail Condition**: Interactive pieces, enemies, hazards, or match/faction groups blend into the background or share confusingly similar colors and silhouettes.
- **Required Bar**: Instant 0.5-second glance separation—hostile threats occupy a dedicated high-contrast color/silhouette family in action/strategy games, and distinct puzzle/card/unit types use both distinct hues AND distinct silhouettes/emblems (colorblind-safe readability).

### 7. Unreadable, Overlapping, or Clipped `< 14 px` Text at `1280×720`
- **Fail Condition**: Any HUD readout, wave/level banner, control prompt, or localized `lang-<xx>.png` label renders below `14 px` logical height, lacks contrast backing, obscures the active playfield, or truncates/wraps brokenly in non-English locales.
- **Required Bar**: Crisp `>= 14–16 px` body/HUD typography (`>= 36 px` display titles) with high-contrast framing, CJK-safe font fallbacks, `30%` horizontal expansion headroom, and clear center-playfield sightlines.

### 8. Static 3-Minute Film (`film-3min.png`) With Zero Progression Arc
- **Fail Condition**: Snapshots across `film-3min.png` look virtually identical—unchanging board/room, flat score, or zero new mechanics, levels, turns, or threats.
- **Required Bar**: Visible gameplay progression arc appropriate to the genre: escalating wave/boss/biome pressure in action games, or advancing puzzles/levels/boards, evolving tactical states, new contraptions, or story/choice beats in non-avatar genres.

### 9. Missing Asset Gallery (`gallery.png`) or Broken 4-View Blender Proof
- **Fail Condition**: `gallery.png` is missing, blank, overlaps items on top of each other, omits gameplay pieces/entities/props, or reveals broken normals, Z-fighting, untextured grey faces, or detached limbs in Blender 4-view sheets.
- **Required Bar**: Clean studio showcase grid in `?scene=gallery` labeling every key hero/enemy/boss/tile/card/prop/swatch/VFX with clean proportions and cohesive lighting.

### 10. Mute, Clipping, or Monotonous Single-Beep Audio
- **Fail Condition**: Audio tour/review telemetry reports silence (`RMS < 0.002`), digital clipping (`peak >= 0.99`), or un-throttled identical single-pitch beeps spamming continuously.
- **Required Bar**: Balanced WebAudio mix with pitch-varied, `rateLimitMs`-throttled SFX choreography (`onAudio`) matching the genre's mood, plus adaptive music (`audio.setMusic({ intensity })`) or intentional custom/ambient soundscape (`musicMood: 'custom' | 'none'` with rich tactile foley/chimes).

### 11. Unfair Untelegraphed Instant-Hit Damage, Unclear Affordances, or F2P Dark Patterns
- **Fail Condition**: Action enemies spawn on the player or deal instant-hitscan damage without a `>= 0.5s` wind-up telegraph; puzzle/strategy/builder rules hide consequences or punish inputs unpredictably; or any F2P dark patterns (energy timers, fake currency shops, nag popups) appear.
- **Required Bar**: Every real-time lethal attack displays a **`>= 0.5s` visual + audio telegraph** (enforced via `resolveTelegraphSec` across all `pacing` profiles) with forgiving hurtboxes (`0.75–0.85x`); puzzle/strategy/narrative games show clear hover/selection/turn affordances (and honest `failStateStyle` recovery hints) with deterministic feedback; zero predatory UI exists.

### 12. Unfinished Title Screen or Broken 1-Input Start
- **Fail Condition**: `title-1280x720.png` looks like a placeholder modal sitting over a dead black canvas, mismatches in-game art direction, or requires hunting through multiple sub-menus before playing.
- **Required Bar**: `title-1280x720.png` showcases a live or art-staged world/board vista behind cohesive title branding (`themeOverrides` matched to the game's palette) and launches straight into `playing` on a single click, key press, touch tap, or gamepad `A`/`Start`.

---

## 4. Mandatory Structured Critic Output Template

Return your review to the builder agent in this exact format:

```markdown
# Blind Adversarial Critic Report — `<slug>`

- **VERDICT**: `APPROVE` | `REJECT`
- **Quality / Target**: `<polished|flagship>` / `<demo|production>`
- **Evidence Inspected**: `gallery.png`, `title-1280x720.png`, `busy-play-1280x720.png`, `film-3min.png`, `[lang-*.png]`, `VisualMetrics`

## 12-Point Rubric Scorecard

| # | Criterion | Grade (`PASS` / `REJECT`) | Specific Visual & Telemetry Observations |
| :--- | :--- | :--- | :--- |
| 1 | Zero Primitive Geometric Actors | `PASS/REJECT` | ... |
| 2 | Intentional Lighting & Bloom (`bloomStrength === 0` or `<= 6%` white, `thresh >= 0.88`, `str <= 0.26`) | `PASS/REJECT` | ... |
| 3 | Focal / Hero Screen Scale (`>= 48px`, `>= 64-96px` action, or `focalSubjectSizePx >= 36px` non-avatar) | `PASS/REJECT` | ... |
| 4 | Layered Textured Depth (`>= 5` layers action/3D, `>= 3` non-avatar) & Contact Shadows | `PASS/REJECT` | ... |
| 5 | Bespoke World-Themed `mountHud` | `PASS/REJECT` | ... |
| 6 | Hostile vs. Hero/Pickup Color & Shape Hierarchy | `PASS/REJECT` | ... |
| 7 | `>= 14px` Crisp Unclipped Typography & i18n | `PASS/REJECT` | ... |
| 8 | 3-Minute Visual & Mechanical Progression Arc | `PASS/REJECT` | ... |
| 9 | Complete Pedestal `gallery.png` & 4-View Asset Integrity | `PASS/REJECT` | ... |
| 10 | Layered Non-Clipping Adaptive WebAudio | `PASS/REJECT` | ... |
| 11 | `>= 0.5s` Attack Telegraphs & Fair Hitboxes | `PASS/REJECT` | ... |
| 12 | Art-Staged Title Vista & 1-Input Start | `PASS/REJECT` | ... |

## Mandatory File-Level Fix Orders (Required Whenever `VERDICT: REJECT`)

1. **`games/<slug>/src/...`** — *[Rubric #X]*: <Exact defect seen in screenshot/metrics> -> <Concrete code/asset change required>.
2. **`games/<slug>/...`** — *[Rubric #Y]*: <Exact defect> -> <Concrete code/asset change required>.

## Re-Verification Sequence After Fixes
`node tools/gallery.mjs <slug> --json` -> `node tools/build.mjs <slug> --json` -> `node tools/review.mjs <slug> --json` -> Re-run fresh `opengames-critic`.
```
