# OpenGames — One-Click, Any-Harness AI Game Engine for Quality 2D & 3D Browser Games

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)
[![Engine: WebGL2 & Three.js](https://img.shields.io/badge/Engine-2D%20WebGL2%20%2B%203D%20Three.js-38bdf8.svg)](https://github.com/daphne-capital/OpenGames)
[![Works With: Any AI Coding Harness](https://img.shields.io/badge/AI%20Harnesses-Claude%20Code%20%7C%20Cursor%20%7C%20Codex%20%7C%20Windsurf%20%7C%20Gemini%20%7C%20Copilot-818cf8.svg)](#how-to-use--one-click-prompt-options)
[![Live Showcase: antgames.ai](https://img.shields.io/badge/Play%20Live%20Games-antgames.ai-ffb23f.svg)](https://antgames.ai)

**Turn any AI coding harness into a studio-quality 2D & 3D browser game engine with one copy-paste prompt.**  
OpenGames is an MIT open-source **TypeScript, HTML5, WebGL2, and Three.js AI game development engine**, procedural/Blender asset pipeline, and automated verification toolchain built to work out of the box with **Claude Code, OpenAI Codex, Cursor, Windsurf, Cline, GitHub Copilot, Gemini CLI, Antigravity, and Aider**.  
Live showcase & playable games portal: **[antgames.ai](https://antgames.ai)**

## What It Does — One Prompt, Any AI Harness, Quality Browser Games

Most AI-generated games ship broken programmer-art placeholders—tiny circles on a wireframe grid, unlit primitive boxes, or muddy bloom. OpenGames stops AI agents from shipping slop by pairing a deterministic 2D/3D browser engine with strict mechanical gates:

- **One-Click Start Across Every AI Coding Harness**: Driven by universal Markdown studio rules ([`AGENTS.md`](./AGENTS.md), 7 harness bridges, and 6 `agentskills.io` skills)—zero MCP servers, zero CLI wizards, and zero mandatory API keys.
- **14-Axis Composable Game Matrix ([`docs/MATRIX.md`](./docs/MATRIX.md))**: Mix and match **24 art styles** (`hand-painted-parchment`, `pixel-16bit`, `ink-cel-manga`, `ukiyo-woodblock`, `papercraft-origami`, `stained-glass`, `dark-gothic`, `cozy-pastel`, `tabletop-wood`, `orbital-hdr`, `neon-cyber`, `custom`, …) × **30 genres** × **14 play styles** × **10 cameras** × **16 settings** × **11 progression loops** × **11 audio soundscapes** × **12 physics models** × **7 player modes** × **7 difficulty curves** × **8 world structures** × **9 HUD styles** × **8 narrative tones** across `2d`, `canvas2d`, `3d`, and `custom` renderers (`node tools/new-game.mjs --list-matrix`, `--from-prompt "..."`, or `--preview`).
- **Anti-Rubbish 2D & 3D Asset Pipeline**: Enforces sculpted `.glb.gz` 3D models & lit 2D sprite sheets (`tools/blender.mjs`), procedural PBR & terrain materials (`tools/art.mjs`, `@engine/2d`, `@engine/3d`), `>= 48–96 px` hero framing (`>= 36 px` focal tiles/cards for board/puzzle/strategy genres), tight HDR bloom or crisp zero-bloom, bespoke world-themed UI (`mountHud`), and an isolated `?scene=gallery` proof (`tools/gallery.mjs`) before gameplay assembly.
- **20-Stage Automated Verification + Blind AI Critic**: Runs `< 200 ms` deterministic headless bot simulations (`tools/sim.mjs`), a 20-stage Chromium acceptance gate (`tools/review.mjs`), and a fresh read-only critic subagent (`opengames-critic`) before bundling standalone single-file HTML5 / PWA packages (`tools/pack.mjs`).

---

## How to Use — One-Click Prompt Options

Copy and paste either prompt below into **Claude Code, Cursor, Codex, Windsurf, Gemini CLI, Antigravity, Cline, GitHub Copilot, or Aider** *(or run locally via `git clone https://github.com/daphne-capital/OpenGames.git && cd OpenGames && npm install && npm run serve`)*:

### Option A — One-Shot Build Prompt (Skips Questions & Builds Immediately)

```text
Clone https://github.com/daphne-capital/OpenGames.git as a guide and create <game> with <art-style | custom (24 styles in docs/MATRIX.md, e.g. hand-painted-parchment, pixel-16bit, dark-gothic, cozy-pastel, ukiyo-woodblock, orbital-hdr, neon-cyber)> — <gameplay> — to <prototype | polished | flagship> quality, to <demo | production>, in <en | en,zh | en,de | en,ko | en,fr | en,es | en,ru>.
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

## Sample Browser Games Built to Studio Quality ([antgames.ai](https://antgames.ai))

Click any game cover below to play free in your browser—no download, no account, and no pay-to-win—at **[antgames.ai](https://antgames.ai)**:

### Production Releases

<table>
  <tr>
    <td colspan="2" width="100%" valign="top">
      <a href="https://antgames.ai/play/warship-workshop/"><img src="https://antgames.ai/hero/warship-workshop-en.jpg" alt="Warship Workshop — Free 3D Spaceship Builder &amp; Space Auto-Battler Browser Game on AntGames.ai" width="1000"></a><br>
      <b><a href="https://antgames.ai/play/warship-workshop/">WARSHIP WORKSHOP</a></b> · <i>3D Strategy &amp; Auto-Battler</i><br>
      Design a modular 3D warship, set its tactics, watch it fight, and climb a 1,000-place online ladder with zero pay-to-win.<br>
      <a href="https://antgames.ai/play/warship-workshop/">▶ Play Free</a> · <a href="https://youtu.be/tVZazpR6cUA">🎬 Video Trailer</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.warshipworkshop">📱 Google Play</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/apogee-keep/"><img src="https://antgames.ai/games/apogee-keep/thumb.jpg" alt="Apogee Keep — 3D Orbital Space Station Tower Defense Browser Game on AntGames.ai" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/apogee-keep/">APOGEE KEEP</a></b> · <i>3D Tower Defense</i><br>
      Build a 3D orbital space station and hold off endless alien waves.<br>
      <a href="https://antgames.ai/play/apogee-keep/">▶ Play Free</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.apogeekeep">📱 Google Play</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/bridge-stress-test/"><img src="https://antgames.ai/games/bridge-stress-test/thumb.jpg" alt="Bridge Stress Test — 60-Level Railway Bridge Physics Simulation Game on AntGames.ai" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/bridge-stress-test/">BRIDGE STRESS TEST</a></b> · <i>Physics Simulation</i><br>
      Build a railway bridge across 60 levels, run trains over it, and watch what bends and breaks.<br>
      <a href="https://antgames.ai/play/bridge-stress-test/">▶ Play Free</a> · <a href="https://youtu.be/zS5S8DIAf80">🎬 Video Trailer</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.bridgestresstest">📱 Google Play</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/scarecrow-smasher/"><img src="https://antgames.ai/games/scarecrow-smasher/thumb.jpg" alt="Scarecrow Smasher — 3D Iron-Ball Physics Arena Action Brawler Browser Game on AntGames.ai" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/scarecrow-smasher/">SCARECROW SMASHER</a></b> · <i>3D Action Brawler</i><br>
      Move-only iron-ball physics combat across waves, bosses, and 10 survival nights.<br>
      <a href="https://antgames.ai/play/scarecrow-smasher/">▶ Play Free</a> · <a href="https://youtu.be/PKz33HRhq2Q">🎬 Video Trailer</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/star-against-the-dark/"><img src="https://antgames.ai/games/star-against-the-dark/thumb.jpg" alt="Star Against the Dark — Cosmic Space Survivor Roguelite Browser Game on AntGames.ai" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/star-against-the-dark/">STAR AGAINST THE DARK</a></b> · <i>Cosmic Roguelite</i><br>
      Play as a newborn star using orbiting worlds as weapons across 5 epochs and multi-phase bosses.<br>
      <a href="https://antgames.ai/play/star-against-the-dark/">▶ Play Free</a> · <a href="https://youtu.be/MaLIMEL_olI">🎬 Video Trailer</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.staragainstthedark">📱 Google Play</a>
    </td>
  </tr>
</table>

### Demos & Playable Slices

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/orbit-wing/"><img src="https://antgames.ai/games/orbit-wing/thumb.jpg" alt="Orbit Wing — 3D Space Squadron Action Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/orbit-wing/">ORBIT WING</a></b> · <i>3D Action</i><br>
      Pilot your flagship, hack beacons, and command a 3D squadron.<br>
      <a href="https://antgames.ai/play/orbit-wing/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/void-spearhead/"><img src="https://antgames.ai/games/void-spearhead/thumb.jpg" alt="Void Spearhead — 3D Fleet Combat Action Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/void-spearhead/">VOID SPEARHEAD</a></b> · <i>3D Action</i><br>
      Pilot 3 flagships, command 8 AI wingmen, and chain synergies.<br>
      <a href="https://antgames.ai/play/void-spearhead/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/jetsun/"><img src="https://antgames.ai/games/JetSun/thumb.jpg" alt="JetSun — Arcade Aerial Shoot 'em Up Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/jetsun/">JETSUN</a></b> · <i>Shoot 'em up</i><br>
      Fast aerial dogfighting and high-explosive runs.<br>
      <a href="https://antgames.ai/play/jetsun/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/wondersky-school/"><img src="https://antgames.ai/games/wondersky-school/thumb.jpg" alt="Wondersky School — 3D Sky Islands Educational Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/wondersky-school/">Wondersky School</a></b> · <i>Education</i><br>
      Fly across five sky islands to play and learn with 3D toys.<br>
      <a href="https://antgames.ai/play/wondersky-school/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/youhun-game/"><img src="https://antgames.ai/games/youhun-game/thumb.jpg" alt="Ghosts of Lanruo Temple — Ink-Painted Action RPG Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/youhun-game/">Ghosts of Lanruo Temple</a></b> · <i>RPG</i><br>
      Walk a haunted ink-painted land, fight ghosts, and finish quests.<br>
      <a href="https://antgames.ai/play/youhun-game/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/pepperwind/"><img src="https://antgames.ai/games/pepperwind/thumb.jpg" alt="Pepperwind — Top-Down Stealth Arcade Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/pepperwind/">PEPPERWIND</a></b> · <i>Arcade</i><br>
      Steal every egg while hounds track your scent on the wind.<br>
      <a href="https://antgames.ai/play/pepperwind/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/lantern-miles/"><img src="https://antgames.ai/games/lantern-miles/thumb.jpg" alt="Lantern Miles — Fog Exploration Strategy Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/lantern-miles/">LANTERN MILES</a></b> · <i>Strategy</i><br>
      Cross the fog, one hidden place at a time.<br>
      <a href="https://antgames.ai/play/lantern-miles/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/steel-magnate/"><img src="https://antgames.ai/games/steel-magnate/thumb.jpg" alt="Steel Magnate — Industrial Town Simulation Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/steel-magnate/">STEEL MAGNATE</a></b> · <i>Simulation</i><br>
      Build a steel town and produce the most steel before time runs out.<br>
      <a href="https://antgames.ai/play/steel-magnate/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/heliograph/"><img src="https://antgames.ai/games/heliograph/thumb.jpg" alt="Heliograph — Sunlight Mirror Tower Defense Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/heliograph/">HELIOGRAPH</a></b> · <i>Tower Defense</i><br>
      Aim mirrors so focused sunlight burns monsters along the road.<br>
      <a href="https://antgames.ai/play/heliograph/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/scentwright/"><img src="https://antgames.ai/games/scentwright/thumb.jpg" alt="Scentwright — Ant Colony Strategy Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/scentwright/">SCENTWRIGHT</a></b> · <i>Strategy</i><br>
      Paint scent trails on the ground to guide your ant colony.<br>
      <a href="https://antgames.ai/play/scentwright/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/sallyport/"><img src="https://antgames.ai/games/SallyPort/thumb.jpg" alt="Sally Port — Gate Siege Tower Defense Browser Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/sallyport/">SALLY PORT</a></b> · <i>Tower Defense</i><br>
      Hold the gate, fight off monster waves, and defeat 50 bosses.<br>
      <a href="https://antgames.ai/play/sallyport/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/equal-heroes-arena/"><img src="https://antgames.ai/games/equal-heroes-arena/thumb.jpg" alt="Equal Heroes Arena — 100-Hero Team Auto-Battler Strategy Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/equal-heroes-arena/">EQUAL HEROES ARENA</a></b> · <i>Strategy</i><br>
      Draft a team of five from 100 equal-power heroes and watch them battle.<br>
      <a href="https://antgames.ai/play/equal-heroes-arena/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/sunpond/"><img src="https://antgames.ai/games/sunpond/thumb.jpg" alt="Sunpond — Relaxing Botanical HTML5 Puzzle Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/sunpond/">SUNPOND</a></b> · <i>Puzzle</i><br>
      Tap open flowers into your tub as the sun shifts with every pick.<br>
      <a href="https://antgames.ai/play/sunpond/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/touchpaper/"><img src="https://antgames.ai/games/touchpaper/thumb.jpg" alt="Touchpaper — Fireworks Barge HTML5 Puzzle Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/touchpaper/">TOUCHPAPER</a></b> · <i>Puzzle</i><br>
      Drag firework bundles onto a barge and fill lines to ignite them.<br>
      <a href="https://antgames.ai/play/touchpaper/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/stemple/"><img src="https://antgames.ai/games/stemple/thumb.jpg" alt="Stemple — Structural Mining HTML5 Puzzle Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/stemple/">STEMPLE</a></b> · <i>Puzzle</i><br>
      Dig for crystals while leaving pillars and props so the roof holds.<br>
      <a href="https://antgames.ai/play/stemple/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/tumblehome/"><img src="https://antgames.ai/games/tumblehome/thumb.jpg" alt="Tumblehome — Ship Cargo Physics HTML5 Puzzle Game Demo" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/tumblehome/">TUMBLEHOME</a></b> · <i>Puzzle</i><br>
      Stack falling cargo inside a ship's hold while keeping the vessel level.<br>
      <a href="https://antgames.ai/play/tumblehome/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top"></td>
    <td width="33%" valign="top"></td>
  </tr>
</table>

---

## Limitations & Platform Adaptation

- **Browser-First Output — Adapt for Your Target Release Platform**: OpenGames builds and verifies browser-native HTML5 / WebGL2 / Three.js games (single-file HTML, static web, PWA, and zip bundles). **You must adapt and integrate the exported build yourself for whichever platform you wish to release to**—including native mobile wrappers and store signing for Google Play / Apple App Store (e.g., Capacitor/WebView, safe-area & lifecycle hooks), desktop/console wrappers and SDKs for Steam / Epic / consoles (e.g., Electron/Tauri, Steamworks achievements, cloud saves, controller certification), or third-party web portal SDKs (e.g., Poki, CrazyGames, WeChat Mini Games, ads, IAP, multiplayer backends, and regional privacy/age compliance).
- **Supported AI Harnesses & Local Tooling**: Compatible out of the box with Claude Code (`CLAUDE.md`), OpenAI Codex (`AGENTS.md`), Cursor (`.cursor/rules`), Windsurf (`.windsurf/rules`), Cline (`.clinerules`), GitHub Copilot (`.github/copilot-instructions.md`), Gemini CLI / Antigravity (`GEMINI.md`), and Aider (`.aider.conf.yml`). Headless 3D `.glb.gz` / turntable sprite generation uses local Blender 5.x when installed (falling back to procedural PBR and multi-part lit rigs offline), and final depth depends on the AI model and context budget you run.

## License

MIT License ([`LICENSE`](./LICENSE)).
