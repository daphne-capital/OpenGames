---
trigger: always_on
description: OpenGames multi-wave asset-first browser game studio rules and blind critic workflow
---

# OpenGames Windsurf Studio Rules

Always follow **`AGENTS.md`** at the repository root and load progressive workflows from **`.agents/skills/opengames-*/SKILL.md`** (`opengames-kickoff`, `opengames-engine`, `opengames-feel`, `opengames-scale`, `opengames-publish`, `opengames-critic`) and **`docs/*.md`**.

- **5-Slot Prompt Parser & 14-Axis Matrix (`docs/MATRIX.md`)**: Parse `game` (`--from-prompt`, `--genre-id`, `--play`, `--camera`, `--setting`, `--loop`, `--audio`, `--physics`, `--players`, `--difficulty`, `--world-gen`, `--hud-style`, `--tone`, `--mode 2d|canvas2d|3d|custom`, `--orientation`), `style` (`--art` across 21 art directions or `custom`), `gameplay`, `quality` (`prototype` | `polished` [default] | `flagship`), and `target` (`demo` [default] | `production`). If `game` + `style` + `gameplay` are already specified, do **not** ask redundant questions—fill defaults (`polished`, `demo`, `en`) and build! Ask up to 5 multiple-choice questions in one batch only for blank major axes (`.agents/skills/opengames-kickoff/SKILL.md`). For `target: production`, continue automatically from Stage 1 Demo through Stage 4 packaging (`pack.mjs`).
- **5 Anti-Rubbish Studio Mandates (`polished` & `flagship`)**:
  1. **Zero Primitive Art**: Build sculpted `.glb.gz` / lit sprite sheets (`tools/blender.mjs`), baked PBR/terrain textures (`tools/art.mjs`, `bakeTerrain`, `bakeProceduralPbrMaterial`), or `>= 6–12`-part per-pixel-lit `gouache`/`gloss` rigs with contact shadows—never raw SDF circles/boxes or primitive 3D `Box`/`Sphere`/`Cone` actors.
  2. **Gallery Proof First**: Implement `?scene=gallery`, run `node tools/gallery.mjs <slug> --json`, and inspect `.shots/gallery.png` with `Read` before assembling gameplay.
  3. **Framing, Depth, Intentional Lighting & Bespoke `mountHud`**: Hero `>= 48px` (`>= 64–96px` action/platformer) or `focalSubjectSizePx >= 36px` for non-avatar `genreProfile`s (`pointer-puzzle`, `tactical-strategy`, `physics-builder`, `narrative-rpg`, `custom`) at `1280×720`; `>= 5` visual depth layers (`>= 3` for non-avatar board/card/puzzle/narrative profiles); `bloomStrength: 0` (crisp pixel/ink/painterly/tabletop) or tight HDR bloom (`threshold >= 0.88`, `strength <= 0.26`); and art-directed `src/ui/hud.ts` via `cartridge.mountHud`.
  4. **Multi-Wave Architecture (`<= 900` LOC per module)**: Wave 1 Design & Art Proof $\rightarrow$ Wave 2 Pure Deterministic Sim (`ctx.rng`, `normalizeSafe2D`/`normalizeSafe3D`, `>= 0.5s` enemy telegraphs, `botInput`) $\rightarrow$ Wave 3 5-Layer World, Bespoke HUD & Layered WebAudio.
  5. **20-Stage Gate + Blind Critic**: Pass `node tools/review.mjs <slug> --json` (20-stage `check.mjs`), then spawn a **fresh read-only subagent** following `.agents/skills/opengames-critic/SKILL.md` to audit `.shots/review/*.png` against the 12-Point Rejection Rubric before handoff.
