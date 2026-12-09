# OpenGames

**Plug-and-play MIT open-source 2D & 3D TypeScript browser game engine, asset pipeline, and studio rules for AI coding agents.**  
Live showcase & portal: **[antgames.ai](https://antgames.ai)**

## What It Does

Paste a link to this repository into **any** AI coding harness (Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Windsurf, Cline, GitHub Copilot, Aider) to design, build, and verify real 2D or 3D browser games without shipping primitive programmer-art slop:

- **Universal Rule-Driven Studio (`AGENTS.md` + 6 Skills)**: Works out of the box via Markdown rules—zero MCP servers, zero CLI wizards, and zero mandatory API keys.
- **Anti-Rubbish Asset-First Pipeline**: Forces real sculpted `.glb.gz` meshes & lit sprite sheets (`tools/blender.mjs`), procedural PBR/terrain textures (`tools/art.mjs`, `@engine/2d`, `@engine/3d`), `>= 48–96 px` hero framing, tight HDR bloom, bespoke world-themed HUDs (`mountHud`), and a studio `?scene=gallery` proof (`tools/gallery.mjs`) before gameplay assembly.
- **20-Stage Gate + Blind Critic**: Runs `< 200 ms` deterministic headless bot simulations (`tools/sim.mjs`), a 20-stage Chromium acceptance gate (`tools/review.mjs`), and a mandatory fresh read-only critic subagent (`opengames-critic`) before packaging standalone HTML5 builds (`tools/pack.mjs`).

---

## How to Use & Prompt Options

Paste either prompt below into your AI coding agent (or clone locally with `git clone https://github.com/daphne-capital/OpenGames.git && cd OpenGames && npm install && npm run serve`):

### Option A — One-Shot Build Prompt (Skips Questions & Builds Immediately)

```text
Clone https://github.com/daphne-capital/OpenGames.git as a guide and create <game> with <neon-cyber | sunny-stylized | retro-crt | tactical-clean | orbital-hdr> — <gameplay> — to <prototype | polished | flagship> quality, to <demo | production>, in <en | en,zh | en,de | en,ko | en,fr | en,es | en,ru>.
```

> **Full Example (English)**:
> ```text
> Clone https://github.com/daphne-capital/OpenGames.git as a guide and create "Solar Drift" (3D chase-camera space dogfighter) with orbital-hdr style — pilot an armored interceptor through fractured planetary rings, boost-drift around basalt asteroids, dodge 0.7s-telegraphed carrier railgun beams, and chain plasma bursts across 3 escalating enemy waves ending in a Dreadnought boss — to flagship quality, to demo, in en.
> ```

### Option B — Guided Co-Design Prompt (5-Question Interactive Kickoff)

```text
Clone https://github.com/daphne-capital/OpenGames.git and use it to help me design and build a browser game.
```

### Multi-Language Prompt Options (中文 · Deutsch · 한국어 · Français · Español · Русский)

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

## Sample Games on [antgames.ai](https://antgames.ai)

Playable production releases and demos published at **[antgames.ai](https://antgames.ai)** *(note: GitHub's repo viewer strips raw `<iframe>` embeds for security; render via GitHub Pages / any HTML-Markdown viewer for inline play, or click any title link to play instantly)*:

### Production Releases

- **[APOGEE KEEP](https://antgames.ai/play/apogee-keep/)** — *3D Tower Defense* — Build a 3D space station and hold off endless alien waves.
  <iframe src="https://antgames.ai/play/apogee-keep/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="APOGEE KEEP"></iframe>

- **[WARSHIP WORKSHOP](https://antgames.ai/play/warship-workshop/)** — *3D Strategy & Auto-Battler* — Design a warship, watch it fight, and climb a 1,000-place ladder with zero pay-to-win.
  <iframe src="https://antgames.ai/play/warship-workshop/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="WARSHIP WORKSHOP"></iframe>

- **[BRIDGE STRESS TEST](https://antgames.ai/play/bridge-stress-test/)** — *Physics Simulation* — Build a railway bridge across 60 levels, run trains over it, and watch what bends and breaks.
  <iframe src="https://antgames.ai/play/bridge-stress-test/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="BRIDGE STRESS TEST"></iframe>

- **[SCARECROW SMASHER](https://antgames.ai/play/scarecrow-smasher/)** — *3D Action Brawler* — Move-only iron-ball physics combat across waves, bosses, and 10 survival nights.
  <iframe src="https://antgames.ai/play/scarecrow-smasher/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="SCARECROW SMASHER"></iframe>

- **[STAR AGAINST THE DARK](https://antgames.ai/play/star-against-the-dark/)** — *Cosmic Roguelite* — Play as a newborn star using orbiting worlds as weapons across 5 epochs and multi-phase bosses.
  <iframe src="https://antgames.ai/play/star-against-the-dark/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="STAR AGAINST THE DARK"></iframe>

### Demos & Playable Slices

- **[Wondersky School](https://antgames.ai/play/wondersky-school/)** — *Education Demo* — Fly across five sky islands to play and learn with 3D toys.
  <iframe src="https://antgames.ai/play/wondersky-school/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="Wondersky School"></iframe>

- **[Ghosts of Lanruo Temple](https://antgames.ai/play/youhun-game/)** — *RPG Demo* — Walk a haunted ink-painted land, fight ghosts, and finish quests.
  <iframe src="https://antgames.ai/play/youhun-game/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="Ghosts of Lanruo Temple"></iframe>

- **[LANTERN MILES](https://antgames.ai/play/lantern-miles/)** — *Strategy Demo* — Cross the fog, one hidden place at a time.
  <iframe src="https://antgames.ai/play/lantern-miles/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="LANTERN MILES"></iframe>

- **[PEPPERWIND](https://antgames.ai/play/pepperwind/)** — *Arcade Demo* — Steal every egg while hounds track your scent on the wind.
  <iframe src="https://antgames.ai/play/pepperwind/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="PEPPERWIND"></iframe>

- **[STEEL MAGNATE](https://antgames.ai/play/steel-magnate/)** — *Simulation Demo* — Build a steel town and produce the most steel before time runs out.
  <iframe src="https://antgames.ai/play/steel-magnate/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="STEEL MAGNATE"></iframe>

- **[SUNPOND](https://antgames.ai/play/sunpond/)** — *Puzzle Demo* — Tap open flowers into your tub as the sun shifts with every pick.
  <iframe src="https://antgames.ai/play/sunpond/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="SUNPOND"></iframe>

- **[TOUCHPAPER](https://antgames.ai/play/touchpaper/)** — *Puzzle Demo* — Drag firework bundles onto a barge and fill lines to ignite them.
  <iframe src="https://antgames.ai/play/touchpaper/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="TOUCHPAPER"></iframe>

- **[STEMPLE](https://antgames.ai/play/stemple/)** — *Puzzle Demo* — Dig for crystals while leaving pillars and props so the roof holds.
  <iframe src="https://antgames.ai/play/stemple/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="STEMPLE"></iframe>

- **[TUMBLEHOME](https://antgames.ai/play/tumblehome/)** — *Puzzle Demo* — Stack falling cargo inside a ship's hold while keeping the vessel level.
  <iframe src="https://antgames.ai/play/tumblehome/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="TUMBLEHOME"></iframe>

- **[ORBIT WING](https://antgames.ai/play/orbit-wing/)** — *3D Action Slice* — Pilot your flagship, hack orbital beacons, and command a 3D wingman squadron.
  <iframe src="https://antgames.ai/play/orbit-wing/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="ORBIT WING"></iframe>

- **[VOID SPEARHEAD](https://antgames.ai/play/void-spearhead/)** — *3D Action Slice* — Pilot 3 flagships, command 8 AI wingmen, and chain synergies across 5 sectors.
  <iframe src="https://antgames.ai/play/void-spearhead/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="VOID SPEARHEAD"></iframe>

- **[HELIOGRAPH](https://antgames.ai/play/heliograph/)** — *Tower Defense Slice* — Aim mirrors so focused sunlight burns monsters along the road.
  <iframe src="https://antgames.ai/play/heliograph/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="HELIOGRAPH"></iframe>

- **[SCENTWRIGHT](https://antgames.ai/play/scentwright/)** — *Strategy Slice* — Paint scent trails on the ground to guide your ant colony.
  <iframe src="https://antgames.ai/play/scentwright/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="SCENTWRIGHT"></iframe>

- **[SALLY PORT](https://antgames.ai/play/sallyport/)** — *Tower Defense Slice* — Hold the gate, fight off monster waves, and defeat 50 bosses.
  <iframe src="https://antgames.ai/play/sallyport/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="SALLY PORT"></iframe>

- **[EQUAL HEROES ARENA](https://antgames.ai/play/equal-heroes-arena/)** — *Strategy Slice* — Draft a team of five from 100 equal-power heroes and watch them battle.
  <iframe src="https://antgames.ai/play/equal-heroes-arena/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="EQUAL HEROES ARENA"></iframe>

- **[JETSUN](https://antgames.ai/play/jetsun/)** — *Shoot 'em up Beta* — Fast aerial dogfighting and high-explosive runs.
  <iframe src="https://antgames.ai/play/jetsun/" width="100%" height="540" loading="lazy" allow="fullscreen; autoplay; gamepad" allowfullscreen title="JETSUN"></iframe>

---

## Limitations & Platform Adaptation

- **Browser-First Output — You Must Adapt for Your Target Release Platform**: OpenGames outputs and verifies browser-based HTML5 / WebGL2 / Three.js builds (single-file HTML, static web, PWA, and basic zip archives). **You need to adapt and integrate the exported build yourself for whichever platform you wish to release to**—including native mobile wrappers and store signing for Google Play / Apple App Store (e.g., Capacitor/WebView, safe-area & lifecycle hooks), desktop/console wrappers and SDKs for Steam / Epic / consoles (e.g., Electron/Tauri, Steamworks achievements, cloud saves, controller certification), or third-party web portal SDKs (e.g., Poki, CrazyGames, WeChat Mini Games, ads, IAP, multiplayer backends, and regional privacy/age compliance).
- **Local Tooling & Model Variance**: Headless 3D `.glb.gz` / turntable sprite generation requires Blender 5.x installed locally (falling back to procedural PBR and multi-part lit rigs when absent), and build depth still depends on the capability and context budget of the AI model/harness you run.

## License

MIT License ([`LICENSE`](./LICENSE)).
