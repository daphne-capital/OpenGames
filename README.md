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

Click any game cover below to play directly in your browser on **[antgames.ai](https://antgames.ai)**:

### Production Releases

<table>
  <tr>
    <td colspan="2" width="100%" valign="top">
      <a href="https://antgames.ai/play/warship-workshop/"><img src="https://antgames.ai/hero/warship-workshop-en.jpg" alt="WARSHIP WORKSHOP" width="1000"></a><br>
      <b><a href="https://antgames.ai/play/warship-workshop/">WARSHIP WORKSHOP</a></b> · <i>3D Strategy &amp; Auto-Battler</i><br>
      Design a modular 3D warship, set its tactics, watch it fight, and climb a 1,000-place online ladder with zero pay-to-win.<br>
      <a href="https://antgames.ai/play/warship-workshop/">▶ Play Free</a> · <a href="https://youtu.be/tVZazpR6cUA">🎬 Video Trailer</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.warshipworkshop">📱 Google Play</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/apogee-keep/"><img src="https://antgames.ai/games/apogee-keep/thumb.jpg" alt="APOGEE KEEP" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/apogee-keep/">APOGEE KEEP</a></b> · <i>3D Tower Defense</i><br>
      Build a 3D orbital space station and hold off endless alien waves.<br>
      <a href="https://antgames.ai/play/apogee-keep/">▶ Play Free</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.apogeekeep">📱 Google Play</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/bridge-stress-test/"><img src="https://antgames.ai/games/bridge-stress-test/thumb.jpg" alt="BRIDGE STRESS TEST" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/bridge-stress-test/">BRIDGE STRESS TEST</a></b> · <i>Physics Simulation</i><br>
      Build a railway bridge across 60 levels, run trains over it, and watch what bends and breaks.<br>
      <a href="https://antgames.ai/play/bridge-stress-test/">▶ Play Free</a> · <a href="https://youtu.be/zS5S8DIAf80">🎬 Video Trailer</a> · <a href="https://play.google.com/store/apps/details?id=ai.antgames.bridgestresstest">📱 Google Play</a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/scarecrow-smasher/"><img src="https://antgames.ai/games/scarecrow-smasher/thumb.jpg" alt="SCARECROW SMASHER" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/scarecrow-smasher/">SCARECROW SMASHER</a></b> · <i>3D Action Brawler</i><br>
      Move-only iron-ball physics combat across waves, bosses, and 10 survival nights.<br>
      <a href="https://antgames.ai/play/scarecrow-smasher/">▶ Play Free</a> · <a href="https://youtu.be/PKz33HRhq2Q">🎬 Video Trailer</a>
    </td>
    <td width="50%" valign="top">
      <a href="https://antgames.ai/play/star-against-the-dark/"><img src="https://antgames.ai/games/star-against-the-dark/thumb.jpg" alt="STAR AGAINST THE DARK" width="100%"></a><br>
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
      <a href="https://antgames.ai/play/orbit-wing/"><img src="https://antgames.ai/games/orbit-wing/thumb.jpg" alt="ORBIT WING" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/orbit-wing/">ORBIT WING</a></b> · <i>3D Action</i><br>
      Pilot your flagship, hack beacons, and command a 3D squadron.<br>
      <a href="https://antgames.ai/play/orbit-wing/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/void-spearhead/"><img src="https://antgames.ai/games/void-spearhead/thumb.jpg" alt="VOID SPEARHEAD" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/void-spearhead/">VOID SPEARHEAD</a></b> · <i>3D Action</i><br>
      Pilot 3 flagships, command 8 AI wingmen, and chain synergies.<br>
      <a href="https://antgames.ai/play/void-spearhead/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/jetsun/"><img src="https://antgames.ai/games/JetSun/thumb.jpg" alt="JETSUN" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/jetsun/">JETSUN</a></b> · <i>Shoot 'em up</i><br>
      Fast aerial dogfighting and high-explosive runs.<br>
      <a href="https://antgames.ai/play/jetsun/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/wondersky-school/"><img src="https://antgames.ai/games/wondersky-school/thumb.jpg" alt="Wondersky School" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/wondersky-school/">Wondersky School</a></b> · <i>Education</i><br>
      Fly across five sky islands to play and learn with 3D toys.<br>
      <a href="https://antgames.ai/play/wondersky-school/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/youhun-game/"><img src="https://antgames.ai/games/youhun-game/thumb.jpg" alt="Ghosts of Lanruo Temple" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/youhun-game/">Ghosts of Lanruo Temple</a></b> · <i>RPG</i><br>
      Walk a haunted ink-painted land, fight ghosts, and finish quests.<br>
      <a href="https://antgames.ai/play/youhun-game/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/pepperwind/"><img src="https://antgames.ai/games/pepperwind/thumb.jpg" alt="PEPPERWIND" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/pepperwind/">PEPPERWIND</a></b> · <i>Arcade</i><br>
      Steal every egg while hounds track your scent on the wind.<br>
      <a href="https://antgames.ai/play/pepperwind/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/lantern-miles/"><img src="https://antgames.ai/games/lantern-miles/thumb.jpg" alt="LANTERN MILES" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/lantern-miles/">LANTERN MILES</a></b> · <i>Strategy</i><br>
      Cross the fog, one hidden place at a time.<br>
      <a href="https://antgames.ai/play/lantern-miles/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/steel-magnate/"><img src="https://antgames.ai/games/steel-magnate/thumb.jpg" alt="STEEL MAGNATE" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/steel-magnate/">STEEL MAGNATE</a></b> · <i>Simulation</i><br>
      Build a steel town and produce the most steel before time runs out.<br>
      <a href="https://antgames.ai/play/steel-magnate/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/heliograph/"><img src="https://antgames.ai/games/heliograph/thumb.jpg" alt="HELIOGRAPH" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/heliograph/">HELIOGRAPH</a></b> · <i>Tower Defense</i><br>
      Aim mirrors so focused sunlight burns monsters along the road.<br>
      <a href="https://antgames.ai/play/heliograph/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/scentwright/"><img src="https://antgames.ai/games/scentwright/thumb.jpg" alt="SCENTWRIGHT" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/scentwright/">SCENTWRIGHT</a></b> · <i>Strategy</i><br>
      Paint scent trails on the ground to guide your ant colony.<br>
      <a href="https://antgames.ai/play/scentwright/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/sallyport/"><img src="https://antgames.ai/games/SallyPort/thumb.jpg" alt="SALLY PORT" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/sallyport/">SALLY PORT</a></b> · <i>Tower Defense</i><br>
      Hold the gate, fight off monster waves, and defeat 50 bosses.<br>
      <a href="https://antgames.ai/play/sallyport/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/equal-heroes-arena/"><img src="https://antgames.ai/games/equal-heroes-arena/thumb.jpg" alt="EQUAL HEROES ARENA" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/equal-heroes-arena/">EQUAL HEROES ARENA</a></b> · <i>Strategy</i><br>
      Draft a team of five from 100 equal-power heroes and watch them battle.<br>
      <a href="https://antgames.ai/play/equal-heroes-arena/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/sunpond/"><img src="https://antgames.ai/games/sunpond/thumb.jpg" alt="SUNPOND" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/sunpond/">SUNPOND</a></b> · <i>Puzzle</i><br>
      Tap open flowers into your tub as the sun shifts with every pick.<br>
      <a href="https://antgames.ai/play/sunpond/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/touchpaper/"><img src="https://antgames.ai/games/touchpaper/thumb.jpg" alt="TOUCHPAPER" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/touchpaper/">TOUCHPAPER</a></b> · <i>Puzzle</i><br>
      Drag firework bundles onto a barge and fill lines to ignite them.<br>
      <a href="https://antgames.ai/play/touchpaper/">▶ Play Demo</a>
    </td>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/stemple/"><img src="https://antgames.ai/games/stemple/thumb.jpg" alt="STEMPLE" width="100%"></a><br>
      <b><a href="https://antgames.ai/play/stemple/">STEMPLE</a></b> · <i>Puzzle</i><br>
      Dig for crystals while leaving pillars and props so the roof holds.<br>
      <a href="https://antgames.ai/play/stemple/">▶ Play Demo</a>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <a href="https://antgames.ai/play/tumblehome/"><img src="https://antgames.ai/games/tumblehome/thumb.jpg" alt="TUMBLEHOME" width="100%"></a><br>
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

- **Browser-First Output — You Must Adapt for Your Target Release Platform**: OpenGames outputs and verifies browser-based HTML5 / WebGL2 / Three.js builds (single-file HTML, static web, PWA, and basic zip archives). **You need to adapt and integrate the exported build yourself for whichever platform you wish to release to**—including native mobile wrappers and store signing for Google Play / Apple App Store (e.g., Capacitor/WebView, safe-area & lifecycle hooks), desktop/console wrappers and SDKs for Steam / Epic / consoles (e.g., Electron/Tauri, Steamworks achievements, cloud saves, controller certification), or third-party web portal SDKs (e.g., Poki, CrazyGames, WeChat Mini Games, ads, IAP, multiplayer backends, and regional privacy/age compliance).
- **Local Tooling & Model Variance**: Headless 3D `.glb.gz` / turntable sprite generation requires Blender 5.x installed locally (falling back to procedural PBR and multi-part lit rigs when absent), and build depth still depends on the capability and context budget of the AI model/harness you run.

## License

MIT License ([`LICENSE`](./LICENSE)).
