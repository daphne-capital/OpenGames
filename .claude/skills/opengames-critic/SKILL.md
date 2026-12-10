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

## 3. The 12-Point Automatic Rejection Rubric

Score **every** item `PASS` or `REJECT`. **A single `REJECT` on any of the 12 points makes the overall verdict `VERDICT: REJECT`.**

### 1. Primitive Geometric Actors (`REJECT` Immediately)
- **Fail Condition**: Hero, enemies, bosses, or key props look like raw SDF circles, rectangles, triangles, capsules, or bare Three.js `Box`/`Sphere`/`Cylinder`/`Cone` mashups (`VisualMetrics.rawPrimitiveActors > 0`), or lack surface shading and ground contact shadows.
- **Required Bar**: Sculpted/beveled `.glb.gz` models (`loadNormalizedGlb`), pre-rendered multi-angle lit 2D sprite sheets (`tools/blender.mjs`), or `>= 6–12`-part per-pixel-lit `gouache`/`gloss` articulated rigs with directional shading, specular highlights, and contact shadows.

### 2. Muddy HDR Bloom Washout (`> 6%` Near-White Pixels)
- **Fail Condition**: Overblown glow turns actors, projectiles, or floor tiles into radioactive white blobs (`> 6%` of viewport pixels clipped near pure white, `bloomThreshold < 0.88`, or `bloomStrength > 0.26`).
- **Required Bar**: Tight, selective HDR accents (`bloomThreshold >= 0.88`, `bloomStrength <= 0.26`) confined to thrusters, blade edges, laser cores, and energy pickups while preserving crisp dark/mid-tone material detail.

### 3. Tiny `< 48–64 px` Hero / Zoomed-Out Ant Void
- **Fail Condition**: At `1280×720`, the hero's rendered silhouette measures `< 48 px` across (`< 64–96 px` for platformers, brawlers, and character-action games), leaving tiny specks swimming in vast empty space.
- **Required Bar**: Hero commands unmistakable screen presence (`VisualMetrics.heroScreenSizePx >= 48`, or `>= 64–96` for character-focused genres) via tighter camera framing or denser arena proportions.

### 4. Bare Wireframe Grid or Flat Solid-Color Void Backdrop
- **Fail Condition**: Gameplay floats over a debug wireframe grid (`debugGridActive: true`), an untextured solid clear color, or fewer than 5 distinct depth planes (`depthLayers < 5`).
- **Required Bar**: Rich 5-layer depth composition: (1) atmospheric sky/nebula/gradient backdrop, (2) mid-ground parallax architecture or horizon silhouettes, (3) baked/textured playfield (`art.mjs`, `bakeTerrain`, `bakeProceduralPbrMaterial`) with ground contact shadows, (4) lit foreground actors, and (5) crisp layered VFX.

### 5. Generic Cookie-Cutter Debug HUD Pills
- **Fail Condition**: `bespokeHudMounted === false`, fallback `.og-chip` debug pills are visible, or `src/ui/hud.ts` renders plain unstyled text boxes that could belong to any generic template.
- **Required Bar**: Bespoke world-themed `cartridge.mountHud` (`src/ui/hud.ts`) art-directed to the game's fiction (e.g., holographic cockpit MFD brackets, riveted brass/wood frames, tactical radar bezel, or illuminated parchment banners) with segmented health/shield meters and reactive combo/wave callouts.

### 6. Indistinct Enemy & Hazard Color / Silhouette Hierarchy
- **Fail Condition**: Enemies, hostile projectiles, or lethal hazards blend into the background or share the same color/value family and silhouette class as the hero, friendly shots, or pickups.
- **Required Bar**: Instant 0.5-second glance separation—hostile threats occupy a dedicated high-contrast warm/alert color family and distinct angular/spiked silhouette language separate from player and collectible hues.

### 7. Unreadable, Overlapping, or Clipped `< 14 px` Text at `1280×720`
- **Fail Condition**: Any HUD readout, wave banner, control prompt, or localized `lang-<xx>.png` label renders below `14 px` logical height, lacks contrast backing over bright combat, obscures center-screen player dodging, or truncates/wraps brokenly in non-English locales.
- **Required Bar**: Crisp `>= 14–16 px` body/HUD typography (`>= 36 px` display titles) with high-contrast framing, CJK-safe font fallbacks, `30%` horizontal expansion headroom, and clear center-playfield sightlines.

### 8. Static 3-Minute Film (`film-3min.png`) With Zero Progression Arc
- **Fail Condition**: Snapshots from `15s`, `60s`, `120s`, and `180s` in `film-3min.png` look virtually identical—same single enemy type trickling into the same unchanging room with no escalation.
- **Required Bar**: Visible 3-minute dramatic arc: escalating wave compositions, new enemy archetypes or elite/miniboss arrivals, evolving arena hazards/lighting shifts, and upgraded player firepower/combo states.

### 9. Missing Asset Gallery (`gallery.png`) or Broken 4-View Blender Proof
- **Fail Condition**: `gallery.png` is missing, blank, overlaps models on top of each other, omits gameplay entities/props, or reveals broken normals, Z-fighting, untextured grey faces, or detached limbs in Blender 4-view sheets.
- **Required Bar**: Clean studio pedestal grid in `?scene=gallery` labeling every hero, enemy, boss, prop, terrain swatch, and VFX emitter with clean proportions and cohesive lighting.

### 10. Mute, Clipping, or Monotonous Single-Beep Audio
- **Fail Condition**: Audio tour/review telemetry reports silence (`RMS < 0.002`), digital clipping (`peak >= 0.99`), static music that ignores combat intensity, or un-throttled identical single-pitch beeps spamming on rapid fire.
- **Required Bar**: Balanced WebAudio mix with pitch-varied, spatially panned, `rateLimitMs`-throttled SFX choreography (`onAudio`) and dynamic `audio.setMusic({ intensity })` responding to wave/boss pressure.

### 11. Unfair Untelegraphed Instant-Hit Damage or F2P Dark Patterns
- **Fail Condition**: Enemies spawn directly on top of the player, fire unavoidable instant-hitscan attacks without a `>= 0.5s` wind-up telegraph, punish near-misses with oversized player hurtboxes, or display F2P dark patterns (energy timers, fake currency shops, nag popups).
- **Required Bar**: Every lethal lunge, beam, explosion, or volley displays a clear **`>= 0.5s` visual + audio telegraph** (aim laser, charging sigil, warning ring + `alarm` cue), player hurtboxes stay `0.75–0.85x` of visual silhouette, and zero predatory UI exists.

### 12. Unfinished Title Screen or Broken 1-Input Start
- **Fail Condition**: `title-1280x720.png` looks like a placeholder modal sitting over a dead black canvas, mismatches in-game art direction, or requires hunting through multiple sub-menus before playing.
- **Required Bar**: `title-1280x720.png` showcases a live or art-staged 5-layer world vista behind cohesive title branding and launches straight into `playing` on a single click, key press, touch tap, or gamepad `A`/`Start`.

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
| 2 | Tight HDR Bloom (`<= 6%` white, `thresh >= 0.88`, `str <= 0.26`) | `PASS/REJECT` | ... |
| 3 | Hero Screen Scale (`>= 48px` / `>= 64-96px` action) | `PASS/REJECT` | ... |
| 4 | 5-Layer Textured Depth & Contact Shadows | `PASS/REJECT` | ... |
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
