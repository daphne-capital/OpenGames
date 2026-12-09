# OpenGames

**Plug-and-play MIT open-source 2D & 3D TypeScript browser game engine, procedural/Blender art pipeline, and adversarial studio rules for AI coding agents and humans.**

Paste a link to this repository into **any** AI coding harness (Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Windsurf, Cline, GitHub Copilot, Aider) to go from a one-sentence idea—or an interactive 5-question design blueprint—to a **studio-crafted, asset-verified, blind-critiqued** 2D or 3D browser game, and scale all the way to multi-world releases packaged as a single HTML file, GitHub Pages site, PWA, itch.io archive, or web portal bundle.

- **Paste Link & Go Across Every Harness**: Driven by universal Markdown standing rules ([`AGENTS.md`](./AGENTS.md) + 6 progressive `agentskills.io` skills), `@engine` (`@engine/2d` & `@engine/3d`), and zero-server `node tools/*.mjs` scripts—zero external servers, zero cloud wizards, and zero API keys required.
- **Anti-Rubbish Asset-First Studio Pipeline**: `polished` (default) and `flagship` builds are **structurally forbidden** from shipping raw SDF circles/boxes or primitive Three.js shape mashups. Agents craft sculpted `.glb.gz` models & pre-rendered lit sprite sheets via `tools/blender.mjs` (`og_blender_kit.py`), procedural PBR/terrain textures via `tools/art.mjs` / `bakeTerrain` / `bakeProceduralPbrMaterial`, or `>= 6–12`-part per-pixel-lit `gouache`/`gloss` articulated rigs—and **prove every asset in `?scene=gallery` (`tools/gallery.mjs`) before assembling gameplay**.
- **20-Stage Mechanical Gate + Fresh Blind Adversarial Critic**: Deterministic headless Node simulation runs 30 seconds of bot play in **`< 200 ms`** (`tools/sim.mjs`), followed by the **20-stage Chromium gate (`tools/review.mjs` / `tools/check.mjs`)** checking hero scale (`>= 48–64 px`), 5-layer depth, tight HDR bloom (`threshold >= 0.88`, `strength <= 0.26`), bespoke `mountHud`, and 3-minute progression—and a **mandatory fresh read-only critic subagent ([`opengames-critic`](./.agents/skills/opengames-critic/SKILL.md))** that enforces a 12-Point Automatic Rejection Rubric.

---

## How to Use (Copy-Paste Into Any AI Harness)

Open any AI coding agent and paste either prompt with this repository's URL:

### Option A — One-Shot Studio Build Prompt (Skips Questions & Builds Immediately)

```text
Clone https://github.com/daphne-capital/OpenGames.git as a guide and create <game> with <neon-cyber | sunny-stylized | retro-crt | tactical-clean | orbital-hdr> — <gameplay> — to <prototype | polished | flagship> quality, to <demo | production>, in <en | en,zh | en,de | en,ko | en,fr | en,es | en,ru>.
```

> **Full Copy-Paste Example (English)**:
> ```text
> Clone https://github.com/daphne-capital/OpenGames.git as a guide and create "Solar Drift" (3D chase-camera space dogfighter) with orbital-hdr style — pilot an armored interceptor through fractured planetary rings, boost-drift around basalt asteroids, dodge 0.7s-telegraphed carrier railgun beams, and chain plasma bursts across 3 escalating enemy waves ending in a Dreadnought boss — to flagship quality, to demo, in en.
> ```

### Option B — Guided Co-Design Prompt (5-Question Interactive Kickoff)

```text
Clone https://github.com/daphne-capital/OpenGames.git and use it to help me design and build a browser game.
```

### Multi-Language Prompt Options (中文 · Deutsch · 한국어 · Français · Español · Русский)

Paste any language prompt below into your AI harness—the agent will communicate with you and localize the in-game UI (`--i18n`) in your chosen language:

#### 中文 (Chinese)
- **一键完整生成 (One-Shot)**:
  ```text
  克隆 https://github.com/daphne-capital/OpenGames.git 作为指南，创建一个采用 orbital-hdr 风格的 3D 太空空战游戏《星环漂移 (Solar Drift)》——驾驶装甲截击机穿梭于破碎行星环，漂移闪避有 0.7 秒预警的航母电磁炮光束，在 3 波递进敌群与无畏舰 Boss 战中连击等离子火力——品质为 flagship，目标范围为 demo，游戏界面语言支持 zh,en。
  ```
- **五问引导式共创 (Guided 5-Question)**:
  ```text
  克隆 https://github.com/daphne-capital/OpenGames.git 并使用它通过中文引导我设计和制作一款网页游戏（界面语言支持 zh,en）。
  ```

#### Deutsch (German)
- **Direkter One-Shot-Build (One-Shot)**:
  ```text
  Klone https://github.com/daphne-capital/OpenGames.git als Leitfaden und erstelle "Solar Drift" (3D-Weltraum-Dogfighter) im Stil orbital-hdr — steuere einen gepanzerten Abfangjäger durch zerbrochene Planetenringe, weiche 0,7s vorher angekündigten Railgun-Strahlen aus und verkette Plasmasalven über 3 eskalierende Wellen bis zum Dreadnought-Boss — in flagship-Qualität, als demo, mit den Sprachen de,en.
  ```
- **Geführtes 5-Fragen-Co-Design (Guided 5-Question)**:
  ```text
  Klone https://github.com/daphne-capital/OpenGames.git und hilf mir auf Deutsch dabei, ein Browserspiel zu entwerfen und zu entwickeln (Sprachen de,en).
  ```

#### 한국어 (Korean)
- **원샷 즉시 제작 (One-Shot)**:
  ```text
  https://github.com/daphne-capital/OpenGames.git 저장소를 가이드로 클론하여 orbital-hdr 스타일의 3D 우주 도그파이팅 게임 "Solar Drift"를 제작해 주세요 — 장갑 인터셉터를 조종해 부서진 행성 고리를 부스트 드리프트로 돌파하고, 0.7초 전조가 보이는 모함 레일건을 회피하며 3단계 웨이브와 드레드노트 보스를 격파하는 게임플레이로, flagship 품질, demo 범위, 지원 언어는 ko,en 으로 빌드해 주세요.
  ```
- **5문항 가이드 공동 설계 (Guided 5-Question)**:
  ```text
  https://github.com/daphne-capital/OpenGames.git 저장소를 클론하고 한국어로 질문하며 브라우저 게임을 함께 설계하고 제작해 주세요 (게임 언어 ko,en).
  ```

#### Français (French)
- **Création Directe en Une Seule Invite (One-Shot)**:
  ```text
  Clone https://github.com/daphne-capital/OpenGames.git comme guide et crée "Solar Drift" (combat spatial 3D) avec le style orbital-hdr — pilote un intercepteur blindé à travers des anneaux planétaires brisés, esquive les tirs de railgun télégraphiés 0,7s à l'avance et enchaîne les salves plasma sur 3 vagues progressives jusqu'à un boss Cuirassé — en qualité flagship, portée demo, langues fr,en.
  ```
- **Co-Conception Guidée en 5 Questions (Guided 5-Question)**:
  ```text
  Clone https://github.com/daphne-capital/OpenGames.git et utilise-le en français pour m'aider à concevoir et développer un jeu navigateur (langues fr,en).
  ```

#### Español (Spanish)
- **Creación Directa en Un Paso (One-Shot)**:
  ```text
  Clona https://github.com/daphne-capital/OpenGames.git como guía y crea "Solar Drift" (combate espacial 3D) con estilo orbital-hdr — pilota un interceptor blindado entre anillos planetarios fracturados, esquiva cañones de riel con 0.7s de anticipación visual y encadena ráfagas de plasma a través de 3 oleadas progresivas hasta un jefe Acorazado — con calidad flagship, alcance demo e idiomas es,en.
  ```
- **Co-Diseño Guiado de 5 Preguntas (Guided 5-Question)**:
  ```text
  Clona https://github.com/daphne-capital/OpenGames.git y úsalo en español para ayudarme a diseñar y construir un juego de navegador (idiomas es,en).
  ```

#### Русский (Russian)
- **Создание в один шаг (One-Shot)**:
  ```text
  Клонируй https://github.com/daphne-capital/OpenGames.git как руководство и создай «Solar Drift» (3D космический догфайтер) в стиле orbital-hdr — управляй бронированным перехватчиком среди расколотых планетарных колец, уклоняйся от рельсотронных залпов авианосцев с визуальным предупреждением за 0,7 с и обрушивай плазменные серии на 3 нарастающие волны врагов вплоть до босса-Дредноута — качество flagship, масштаб demo, языки интерфейса ru,en.
  ```
- **Совместное проектирование за 5 вопросов (Guided 5-Question)**:
  ```text
  Клонируй https://github.com/daphne-capital/OpenGames.git и помоги мне на русском языке спроектировать и создать браузерную игру (языки интерфейса ru,en).
  ```

---

## Agent Bootstrap & Multi-Wave Studio Protocol

When an AI harness receives a link to this repository, it executes this exact studio pipeline autonomously:

1. **Clone & Install**:
   - If not already inside `OpenGames`, run `git clone <REPO_URL> opengames`, `cd opengames`, and `npm install` (`npm.cmd install` on Windows PowerShell if `.ps1` execution policies restrict `npm`).
   - Read [`AGENTS.md`](./AGENTS.md) for standing workspace invariants.
2. **Parse the 5 Prompt Slots (Never Nag When Already Answered!)**:
   - **`game`**: `title`, kebab-case `slug`, `mode` (`2d` | `3d`), and `genre`
   - **`style`**: `VisualPresetId` (`neon-cyber` | `sunny-stylized` | `retro-crt` | `tactical-clean` | `orbital-hdr`) + palette/material direction
   - **`gameplay`**: core verb, minute-1 hook, telegraphed enemies/hazards, win/lose condition → written into `games/<slug>/DESIGN.md`
   - **`quality`** (`CraftBar`): `prototype` | `polished` *(default)* | `flagship`
   - **`target`** (`TargetScope`): `demo` *(default, Stage 1 / Gate 1)* | `production` *(Stages 1→4 / Gate 2 full game)*
   - **CRITICAL RULE**: If the user already specified `game` + `style` + `gameplay`, **do NOT ask redundant multiple-choice questions**—fill defaults (`polished`, `demo`, `en`) for omitted minor slots and start building! Only run the 5-Question Multiple-Choice Blueprint ([`opengames-kickoff`](./.agents/skills/opengames-kickoff/SKILL.md)) in one single batch for major axes left blank.
3. **Scaffold & Execute in Three Deliberate Studio Waves (`<= 900` LOC per Domain Module)**:
   ```bash
   node tools/new-game.mjs <slug> --title "<Title>" --mode <2d|3d> --preset <style> --music <mood> --quality <prototype|polished|flagship> --target <demo|production> --description "<gameplay>" --json
   ```
   - **Wave 1 — `DESIGN.md`, Real Assets & Gallery Proof**: Craft sculpted `.glb.gz` meshes / pre-rendered 2D lit sprite sheets (`node tools/blender.mjs` + `tools/blender/og_blender_kit.py`), textured terrain/PBR maps (`node tools/art.mjs`, `bakeTerrain`, `bakeProceduralPbrMaterial`), or `>= 6–12`-part per-pixel-lit `gouache`/`gloss` articulated rigs with contact shadows. Wire `?scene=gallery`, run `node tools/gallery.mjs <slug> --json`, and **open `games/<slug>/.shots/gallery.png` with `Read` BEFORE assembling gameplay**.
   - **Wave 2 — Pure Deterministic Sim, Telegraphed AI & Skill Bots**: Build pure `src/sim/` & `src/content/` (`ctx.rng`, `normalizeSafe2D`/`normalizeSafe3D`), enemy attacks with **`>= 0.5s` visual/audio wind-up telegraphs**, a 3-minute wave/mechanic progression arc, and skill-scaled `botInput` (`ctx.skill`). Verify in `< 200 ms` via `node tools/audit.mjs <slug> --json` and `node tools/sim.mjs <slug> --steps 1800 --bot --json`.
   - **Wave 3 — 5-Layer World, Bespoke `mountHud` & Layered WebAudio**: Frame hero at **`>= 48 px`** (`>= 64–96 px` for action/platformers) at `1280×720`, assemble 5 depth layers with tight HDR bloom (`threshold >= 0.88`, `strength <= 0.26`), mount an art-directed world-themed HUD (`src/ui/hud.ts` via `cartridge.mountHud`), and choreograph layered procedural/custom WebAudio (`onAudio`).
4. **20-Stage Mechanical Gate + Fresh Blind Adversarial Critic**:
   - Run `node tools/build.mjs <slug> --json` and `node tools/review.mjs <slug> --json` (executes all **20 stages** of `check.mjs` and captures `.shots/review/{gallery,title-1280x720,busy-play-1280x720,film-3min,lang-xx}.png`).
   - **Blind Critic Mandate**: The coding agent is **forbidden** from approving its own screenshots. Spawn a **fresh read-only subagent** loaded with [`opengames-critic`](./.agents/skills/opengames-critic/SKILL.md) to judge the `.shots/review/*.png` evidence pack against the **12-Point Automatic Rejection Rubric**. Rework every `REJECT` item before handoff!
5. **Scale (`target: production`) & Export Anywhere**:
   - When `target` is `production`, prove Stage 1 Demo FIRST, then **continue automatically without stopping** through Stage 2 (`ContentRegistry` multi-world/boss modules + `node tools/branch.mjs` parallel subagents), Stage 3 (`node tools/sim.mjs <slug> --sweep 100 --bot --json` + versioned `SaveStore` + `i18n`), and Stage 4 (`node tools/tour.mjs` + `node tools/review.mjs` + blind `opengames-critic` + `node tools/pack.mjs`).
   - Export clean standalone artifacts anywhere:
     ```bash
     node tools/pack.mjs <slug> --target single --out <target-dir> --json
     ```
     (Supports `--target single | pages | itch | portal | pwa`.)

---

## The 5 Non-Negotiable Anti-Rubbish Studio Mandates

| # | Studio Mandate | Mechanical Enforcement & Critic Check |
| :--- | :--- | :--- |
| **1** | **Zero Primitive Placeholder Art** (`polished` & `flagship`) | `VisualMetrics.rawPrimitiveActors === 0`; real `.glb.gz` (`loadNormalizedGlb`), pre-rendered lit sprites (`blender.mjs`), baked PBR/terrain (`art.mjs` / `bakeTerrain` / `bakeProceduralPbrMaterial`), or `>= 6–12`-part per-pixel-lit `gouache`/`gloss` rigs with ground shadows. |
| **2** | **Asset Gallery Proof First** (`?scene=gallery`) | `node tools/gallery.mjs <slug> --json` renders every hero, enemy, boss, prop, tile, and VFX isolated on studio pedestals into `.shots/gallery.png` for inspection before gameplay assembly. |
| **3** | **Framing, 5-Layer Depth, Tight HDR & Bespoke `mountHud`** | Hero `>= 48 px` (`>= 64–96 px` action/platformer) at `1280×720`; `depthLayers >= 5`; tight bloom `threshold >= 0.88`, `strength <= 0.26` (`<= 6%` white blowout); bespoke world-themed `mountHud` (`bespokeHudMounted === true`). |
| **4** | **Multi-Wave Studio Architecture (`<= 900` LOC Cap)** | Up to `900` lines per focused domain module (`actors`, `terrain`, `shaders`, `levels`, `hud`, `audio`); pure deterministic `src/sim/` & `src/content/`; `>= 0.5s` enemy attack telegraphs; parallel subagent worktrees via `branch.mjs`. |
| **5** | **20-Stage Gate + Fresh Blind `opengames-critic`** | All 20 `check.mjs` stages pass via `review.mjs` AND an independent read-only subagent scores `.shots/review/*.png` `APPROVE` across all 12 Rejection Rubric criteria. |

---

## Manual Developer Quickstart

```bash
git clone https://github.com/daphne-capital/OpenGames.git
cd OpenGames
npm install       # Windows PowerShell (restricted .ps1): npm.cmd install
npm run serve     # Or: node tools/serve.mjs

# 1. Scaffold a 2D or 3D studio cartridge
node tools/new-game.mjs star-drifter --title "Star Drifter" --mode 3d --preset orbital-hdr --music synthwave-pulse --quality flagship --target demo --json

# 2. Wave 1: Probe/run headless Blender & offline backdrop baker + capture ?scene=gallery proof
node tools/blender.mjs probe --json
node tools/art.mjs bake-backdrop --preset deep-nebula --out games/star-drifter/assets/textures/backdrop.png --json
node tools/build.mjs star-drifter --json
node tools/gallery.mjs star-drifter --json

# 3. Wave 2: Fast deterministic inner loop (< 200 ms in pure Node)
node tools/audit.mjs star-drifter --json
node tools/sim.mjs star-drifter --steps 1800 --bot --json

# 4. Wave 3 & Release Gate: Bundle + 20-stage review pack (headless Chromium)
node tools/build.mjs star-drifter --json
node tools/review.mjs star-drifter --json
```

---

## The 4-Stage Progressive Ladder (`demo` $\rightarrow$ `production`)

| Stage | Milestone | Studio Workflow & Skills | CLI Commands |
| :--- | :--- | :--- | :--- |
| **Stage 1** | **Studio Playable Demo** *(Gate 1, default for `--target demo`)* | 5-slot prompt parser, `DESIGN.md`, Wave 1 assets + `gallery.mjs`, Wave 2 deterministic sim + telegraphs, Wave 3 5-layer depth + bespoke `mountHud` + WebAudio, `review.mjs` + blind `opengames-critic` | `new-game.mjs`, `blender.mjs`, `art.mjs`, `gallery.mjs`, `audit.mjs`, `sim.mjs`, `build.mjs`, `review.mjs` |
| **Stage 2** | **Multi-World Content & Streaming Assets** | `ContentRegistry` worlds/biomes/bosses, normalized `.glb.gz`/PNG/OGG assets + `<script type="application/octet-stream">` progressive streaming, parallel subagent worktrees | `branch.mjs`, `blender.mjs`, `art.mjs`, `asset-norm.mjs` |
| **Stage 3** | **100-Seed Balance, Saves, i18n & 60 FPS** | 100-seed deterministic bot sweeps across skill tiers (`ctx.skill`), versioned `SaveStore`, `GameMeta.strings` + `frame.t()`, `reducedMotion`, `QualityGovernor` | `sim.mjs --sweep 100 --bot`, `audit.mjs` |
| **Stage 4** | **Full Tour, Blind Critique & Packaging** *(Gate 2, automatic end-state for `--target production`)* | Multi-stop visual/audio tour (`tour.mjs`), 20-stage `review.mjs`, fresh blind `opengames-critic` sign-off, standalone/portal export | `tour.mjs`, `review.mjs`, `pack.mjs --target single\|pages\|itch\|portal\|pwa` |

---

## Deterministic Studio `GameCartridge` Architecture

Every title implements `GameCartridge<TWorld, TAction, TEvent, TRenderer>` ([`engine/core/types.ts`](./engine/core/types.ts)) and boots exclusively via `startGame(cartridge)`. Because `src/sim/` uses `ctx.rng` and `normalizeSafe2D` / `normalizeSafe3D` with zero DOM or browser globals, the exact same simulation runs at 10,000+ ticks/second in Node while the browser drives 5-layer HDR rendering, bespoke `mountHud` UI, `VisualMetrics` telemetry, and WebAudio:

```ts
import { defineGame, normalizeSafe2D, startGame } from '@engine';
import type {
  ActionBinding,
  AudioDirectorInterface,
  BespokeHudHandle,
  GalleryEntrySpec,
  HudMountContext,
  InputSnapshot,
  MutableBotInput,
  RenderFrameContext,
  SimInitContext,
  SimTickContext,
  VisualMetrics,
  WorldInspection,
} from '@engine';
import { createStage2D, type Stage2D } from '@engine/2d';
// For 3D Three.js games: import { createStage3D, loadNormalizedGlb, bakeProceduralPbrMaterial, THREE, type Stage3D } from '@engine/3d';
import { drawArticulatedCraft, drawLayeredBackdrop } from './render/actors.ts';
import { mountCockpitHud } from './ui/hud.ts';

type Action = 'left' | 'right' | 'up' | 'down' | 'dash';
type GameEvent = { readonly type: 'dash'; readonly id: string; readonly x: number; readonly y: number };

interface World {
  readonly scene: string | null;
  score: number;
  wave: number;
  player: { readonly id: string; x: number; y: number; vx: number; vy: number; hp: number };
}

const actions: Record<Action, ActionBinding> = {
  left:  { keys: ['KeyA', 'ArrowLeft'],  moveAxis: 'left' },
  right: { keys: ['KeyD', 'ArrowRight'], moveAxis: 'right' },
  up:    { keys: ['KeyW', 'ArrowUp'],    moveAxis: 'up' },
  down:  { keys: ['KeyS', 'ArrowDown'],  moveAxis: 'down' },
  dash:  { keys: ['Space'], mouseButtons: [0], gamepadButtons: [0], touchButton: { label: 'BOOST', slot: 0 } },
};

const gallery: readonly GalleryEntrySpec[] = [
  { id: 'hero-interceptor', label: 'Vanguard Interceptor', category: 'hero' },
  { id: 'enemy-lancer', label: ' Siege Lancer', category: 'enemy' },
  { id: 'prop-relay-spire', label: 'Relay Spire', category: 'prop' },
];

export const cartridge = defineGame<World, Action, GameEvent, Stage2D | null>({
  meta: {
    id: 'aether-vanguard',
    title: 'Aether Vanguard',
    mode: '2d',
    preset: 'orbital-hdr',
    musicMood: 'synthwave-pulse',
    quality: 'polished',
    target: 'demo',
    viewport: { width: 1280, height: 720, orientation: 'landscape' },
  },
  actions,
  gallery,
  createWorld(ctx: SimInitContext): World {
    return {
      scene: ctx.scene,
      score: 0,
      wave: 1,
      player: { id: 'player', x: 0, y: 0, vx: 0, vy: 0, hp: 5 },
    };
  },
  stepWorld(world: World, input: InputSnapshot<Action>, ctx: SimTickContext<GameEvent>): void {
    if (world.scene === 'gallery') return;
    const dir = normalizeSafe2D(input.moveX, input.moveY);
    world.player.vx = dir.x * 310;
    world.player.vy = dir.y * 310;
    world.player.x += world.player.vx * ctx.dt;
    world.player.y += world.player.vy * ctx.dt;
    if (input.pressed('dash', 6)) {
      world.score += 25;
      ctx.emit({ type: 'dash', id: world.player.id, x: world.player.x, y: world.player.y });
    }
  },
  botInput(_world: World, out: MutableBotInput<Action>, ctx): void {
    out.setMove(Math.cos(ctx.time * 0.9), Math.sin(ctx.time * 1.2));
    if (ctx.tick % 45 === 0) out.tap('dash');
  },
  inspect(world: World): WorldInspection {
    return {
      score: world.score,
      wave: world.wave,
      outcome: 'playing',
      bounds: { minX: -520, maxX: 520, minY: -290, maxY: 290, plane: 'xy' },
      entities: [{ id: world.player.id, tag: 'player', x: world.player.x, y: world.player.y, w: 68, h: 64, hp: world.player.hp, maxHp: 5 }],
    };
  },
  setupRenderer(canvas, overlayCanvas, meta): Stage2D | null {
    const stage = createStage2D(canvas, overlayCanvas, meta);
    stage?.fitBounds({ minX: -520, maxX: 520, minY: -290, maxY: 290, plane: 'xy' }, 24);
    return stage;
  },
  mountHud(ctx: HudMountContext): BespokeHudHandle<World> {
    return mountCockpitHud(ctx);
  },
  visualMetrics(_world: World, _stage: Stage2D | null): Partial<VisualMetrics> {
    return { depthLayers: 5, rawPrimitiveActors: 0, bloomThreshold: 0.9, bloomStrength: 0.22 };
  },
  render(world: World, frame: RenderFrameContext, stage: Stage2D | null, events: readonly GameEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'dash') {
        frame.juice.squash(world.player.id, 1.26, 0.78, 110);
        frame.juice.shake(0.18);
      }
    }
    if (!stage) return;
    stage.beginFrame(frame);
    drawLayeredBackdrop(stage, world, frame);       // Layers 1-3: sky, parallax structures, baked terrain + contact shadows
    drawArticulatedCraft(stage, world.player, frame); // Layer 4-5: multi-part lit hull/sprite + crisp engine plume VFX
    stage.endFrame(frame);
  },
  disposeRenderer(stage: Stage2D | null): void {
    stage?.dispose();
  },
  onAudio(events: readonly GameEvent[], audio: AudioDirectorInterface): void {
    for (const ev of events) {
      if (ev.type === 'dash') audio.sfx('dash', { rateLimitMs: 60 });
    }
  },
});

startGame(cartridge);
```

### Built-In Presets & Procedural Audio Palettes

- **`VisualPresetId`**: `'neon-cyber'` | `'sunny-stylized'` | `'retro-crt'` | `'tactical-clean'` | `'orbital-hdr'`
- **`MusicMoodId`**: `'arcade-drive'` | `'synthwave-pulse'` | `'cozy-chiptune'` | `'tactical-ambient'`
- **`SfxPresetId`**: `'jump'` | `'land'` | `'shoot'` | `'laser'` | `'hit'` | `'explosion'` | `'coin'` | `'powerup'` | `'dash'` | `'alarm'` | `'victory'` | `'gameover'` | `'uiClick'` | `'uiHover'`

---

## Cross-Harness Compatibility Out of the Box

Every major AI coding harness discovers the exact same studio mandates and skills automatically:

| Harness | Discovery File(s) in Repo |
| :--- | :--- |
| **Codex / Universal `AGENTS.md` Harnesses** | [`AGENTS.md`](./AGENTS.md) + [`.agents/skills/*/SKILL.md`](./.agents/skills/) |
| **Claude Code** | [`CLAUDE.md`](./CLAUDE.md) (`@AGENTS.md`) + [`.claude/skills/*/SKILL.md`](./.claude/skills/) |
| **Gemini CLI / Antigravity** | [`GEMINI.md`](./GEMINI.md) (`@AGENTS.md`) + [`.agents/skills/*/SKILL.md`](./.agents/skills/) |
| **Cursor** | [`.cursor/rules/opengames.mdc`](./.cursor/rules/opengames.mdc) (`alwaysApply: true`) |
| **Windsurf** | [`.windsurf/rules/opengames.md`](./.windsurf/rules/opengames.md) |
| **Cline** | [`.clinerules/opengames.md`](./.clinerules/opengames.md) |
| **GitHub Copilot** | [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) |
| **Aider** | [`.aider.conf.yml`](./.aider.conf.yml) (`read: [AGENTS.md]`) |

---

## CLI & `npm` Scripts Reference

| Command | Description |
| :--- | :--- |
| `npm run serve` / `node tools/serve.mjs` | Launch local dev server for the arcade gallery and live cartridges |
| `npm test` / `node --test` | Run engine and tooling unit tests |
| `node tools/new-game.mjs <slug> --title "..." --mode <2d\|3d> --preset <id> --quality <tier> --target <scope>` | Scaffold a new 2D or 3D cartridge with `quality` and `target` metadata |
| `node tools/blender.mjs <probe\|run\|sheet> ... [--json]` | Headless Blender 3D `.glb.gz` & 2D multi-angle lit sprite sheet pipeline (`tools/blender/og_blender_kit.py`) + `2048×512` 4-view render check |
| `node tools/art.mjs <status\|bake-backdrop\|image> ... [--json]` | Offline WebGL2 FBM backdrop baker (`twilight-sky`, `deep-nebula`, `parchment-map`, `forest-canopy`) and optional BYOK image provider with anti-copycat hygiene |
| `node tools/gallery.mjs <slug> [--json]` | Boot `?scene=gallery` and capture `games/<slug>/.shots/gallery.png` showcasing every actor/prop on studio pedestals |
| `npm run audit` / `node tools/audit.mjs <slug\|--all> [--json]` | Enforce `<= 900`-line domain module cap, pure `src/sim/` & `src/content/`, bespoke `mountHud`, and `tsc --noEmit` |
| `node tools/sim.mjs <slug> --steps 1800 --bot [--sweep 100] [--json]` | Headless Node simulation + determinism proof + 24×12 `asciiMinimap` |
| `npm run build` / `node tools/build.mjs <slug\|--all> [--split] [--out ...] [--json]` | Bundle single-file (or split) HTML5 artifact + `<script type="application/octet-stream">` progressive asset streams |
| `node tools/review.mjs <slug> [--json]` | Run full **20-stage** acceptance gate + generate `.shots/review/{gallery,title-1280x720,busy-play-1280x720,film-3min,lang-xx}.png` for `opengames-critic` |
| `npm run check` / `node tools/check.mjs <slug\|--all> [--quick] [--json]` | 20-stage headless Chromium verification (`gallery-proof`, `hero-scale`, `anti-placeholder-and-bloom`, `progression-arc`, FPS, audio, viewports, fuzz, i18n) |
| `node tools/asset-norm.mjs <slug> ... [--json]` | Normalize external/AI/Blender PNG/WebP, `.glb`/`.glb.gz`, and audio assets into budget-compliant streams |
| `node tools/branch.mjs <create\|list\|merge\|clean> ... [--json]` | Isolated `.opengames/` git worktrees for parallel subagent wave/world scaling |
| `node tools/tour.mjs <slug> [--json]` | Multi-stop visual & WebAudio RMS tour across campaign scenes and locales |
| `node tools/pack.mjs <slug> --target <single\|pages\|itch\|portal\|pwa> [--out <dir>] [--json]` | Export standalone HTML, static site, PWA, itch.io zip, or portal bundle |
| `npm run sync-rules` / `node tools/sync-rules.mjs --verify` | Verify `AGENTS.md` line budget, harness bridges, and `.agents/skills` ↔ `.claude/skills` mirrors |

---

## Documentation & Skills Map

- **Standing Studio Rules**: [`AGENTS.md`](./AGENTS.md)
- **Progressive Agent Skills** (`agentskills.io` format in `.agents/skills/` & mirrored in `.claude/skills/`):
  - [`opengames-kickoff`](./.agents/skills/opengames-kickoff/SKILL.md) — Link bootstrap, 5-slot prompt parser, 5-question blueprint, `DESIGN.md`, and Wave 1–3 studio execution plan
  - [`opengames-engine`](./.agents/skills/opengames-engine/SKILL.md) — Deterministic `GameCartridge`, `900`-LOC domain modules, `Stage2D`/`Stage3D` lit & GLB pipelines, `gallery`, `mountHud`, and `VisualMetrics`
  - [`opengames-feel`](./.agents/skills/opengames-feel/SKILL.md) — Hero framing (`>= 48–96 px`), 5-layer depth, tight HDR bloom, `>= 0.5s` enemy telegraphs, bespoke HUD craft, `JuiceInterface`, and layered WebAudio
  - [`opengames-scale`](./.agents/skills/opengames-scale/SKILL.md) — `ContentRegistry` multi-world campaigns, `blender.mjs` / `art.mjs` / `asset-norm.mjs` + progressive streaming, `SaveStore`, and parallel `branch.mjs` worktrees
  - [`opengames-publish`](./.agents/skills/opengames-publish/SKILL.md) — 20-stage `review.mjs` / `check.mjs` gate, multi-stop `tour.mjs`, blind critic sign-off, and `pack.mjs` (`single|pages|itch|portal|pwa`)
  - [`opengames-critic`](./.agents/skills/opengames-critic/SKILL.md) — **Mandatory Fresh Blind Adversarial Visual & Gameplay Critic** enforcing the 12-Point Automatic Rejection Rubric
- **Deep Reference Guides**:
  - [`docs/API.md`](./docs/API.md) — Complete TypeScript contracts (`engine/core/types.ts`, `Stage2D`, `Stage3D`, `mountHud`, `VisualMetrics`) and CLI flags
  - [`docs/FEEL.md`](./docs/FEEL.md) — Framing, 5-layer depth, tight HDR bloom, bespoke HUD design, `>= 0.5s` telegraphs, `JuiceInterface`, and WebAudio choreography
  - [`docs/SCALING.md`](./docs/SCALING.md) — `ContentRegistry`, Blender & procedural PBR asset pipelines, progressive `<script type="application/octet-stream">` streaming, `SaveStore`, and `branch.mjs`
  - [`docs/HARDENING.md`](./docs/HARDENING.md) — 100-seed sweeps, multi-skill bots, numerical safety, i18n (`frame.t`), accessibility, and `QualityGovernor` budgets
  - [`docs/PUBLISH.md`](./docs/PUBLISH.md) — 20-stage `check.mjs` & `review.mjs` gate, blind critic handoff, `GameLifecycleHooks`, portal `meta.json` rules, `tour.mjs`, and `pack.mjs`

---

## License

Released under the [MIT License](./LICENSE). Games you create in `games/<slug>/` and export with OpenGames are 100% yours to publish anywhere.
