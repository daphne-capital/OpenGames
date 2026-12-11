# OpenGames — Turn Any LLM Coding Harness Into a 2D & 3D Browser Game Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)
[![Engine: WebGL2 & Three.js](https://img.shields.io/badge/Engine-2D%20WebGL2%20%2B%203D%20Three.js-38bdf8.svg)](https://github.com/daphne-capital/OpenGames)
[![Works With: Any AI Coding Harness](https://img.shields.io/badge/AI%20Harnesses-Claude%20Code%20%7C%20Cursor%20%7C%20Codex%20%7C%20Windsurf%20%7C%20Gemini%20%7C%20Copilot-818cf8.svg)](#how-to-use--copy-paste-prompts)
[![Live Showcase: antgames.ai](https://img.shields.io/badge/Play%20Live%20Games-antgames.ai-ffb23f.svg)](https://antgames.ai)

**Use any LLM coding harness** (Claude Code, OpenAI Codex, Cursor, Windsurf, Gemini CLI, Antigravity, Cline, GitHub Copilot, or Aider), paste **one prompt using the 32-Axis Universal Game Matrix**, and build a **quality playable 2D or 3D browser game demo — or full production game — in one workflow**.  
OpenGames is an MIT open-source **TypeScript, HTML5, WebGL2, Canvas2D, and Three.js game engine** paired with a procedural/Blender asset pipeline and **20-stage automated visual + playtest verification**, so AI coding agents never ship primitive placeholder slop.  
Live showcase & playable games portal: **[antgames.ai](https://antgames.ai)**

## What OpenGames Solves

Most AI-generated browser games ship flat circles on a wireframe grid, unlit primitive boxes, or broken controls. OpenGames enforces studio-grade craft mechanically across every AI coding harness:

- **Works With Any AI Coding Harness Out of the Box**: Driven by a single universal rules file ([`AGENTS.md`](./AGENTS.md)) and 6 `agentskills.io` skills in `.agents/skills/` — zero harness-specific config bloat, zero MCP servers, zero CLI wizards, zero mandatory API keys.
- **32-Axis Universal Game Matrix ([`docs/MATRIX.md`](./docs/MATRIX.md))**: Compose **100 art styles** (`hand-painted-parchment`, `pixel-16bit`, `risograph-duotone`, `gouache-storybook`, `sumi-e-wash`, `comic-halftone`, `ukiyo-woodblock`, `art-deco-gilded`, `tarot-occult`, `y2k-liquid-chrome`, `neon-noir-rain`, `porcelain-delft`, `cassette-futurism`, `obsidian-gold-lacquer`, `ceramic-kintsugi`, `minimal-zen-sand`, `cartographic-atlas`, `chinese-gongbi-silk`, `persian-miniature-gold`, `mayan-jade-carving`, `art-nouveau-mucha`, `greek-terracotta-vase`, `nordic-runestone`, `orbital-hdr`, `neon-cyber`, `custom`, …) × **100 genres** (45 genre playbooks) × **40 play styles** × **32 cameras** × **52 settings** × **35 loops** × **40 audio soundscapes** (25 timbres) × **37 physics models** × **19 player modes** × **18 difficulty curves** × **24 world structures** × **32 HUD styles** × **28 tones** × **28 lighting moods** × **24 meta-progressions** × **12 pacings** × **13 control schemes** (incl. `accessibility-one-switch` & `one-hand-tap`) × **15 color palette moods** (incl. `colorblind-okabe-ito`, `colorblind-deuteranopia-safe` & `high-contrast-accessible`) × **12 fail-state economies** × **11 combat styles** × **11 AI behaviors** × **8 VFX densities** × **8 session lengths** × **10 economy models** × **9 narrative deliveries** × **9 physics feels** × **8 camera juices** × **9 progression curves** × **8 world scales** × **8 sound mixes** (incl. `streamer-safe-no-music`) × **8 UI densities** (incl. `accessibility-large-text`) across `2d`, `canvas2d`, `3d`, and `custom` renderers (`node tools/new-game.mjs --list-matrix` or `--from-prompt "..." --preview`).
- **Anti-Placeholder 2D & 3D Asset Pipeline**: Builds sculpted `.glb.gz` 3D models & pre-rendered lit 2D sprite sheets (`tools/blender.mjs`), 26 offline WebGL2 backdrops & procedural PBR/terrain/surface bakers (`tools/art.mjs`, 26 terrains, 22 surfaces, 25 PBR materials in `@engine/2d` & `@engine/3d`), `>= 48–96 px` hero framing (`>= 36 px` focal tiles/cards for board/puzzle/strategy genres), tight selective HDR bloom or crisp zero-bloom, bespoke world-themed `mountHud`, and an isolated `?scene=gallery` proof (`tools/gallery.mjs`) before gameplay assembly.
- **20-Stage Automated Verification + Blind AI Critic**: Runs `< 200 ms` deterministic headless bot simulations (`tools/sim.mjs`), a 20-stage Chromium acceptance gate (`tools/review.mjs`), and a fresh read-only critic subagent (`opengames-critic`) before exporting standalone single-file HTML5 / Pages / itch.io / PWA packages (`tools/pack.mjs`).

---

## How to Use — Copy-Paste Prompts

Paste either prompt below into **Claude Code, Codex, Cursor, Windsurf, Gemini CLI, Antigravity, Cline, GitHub Copilot, or Aider** *(or clone locally: `git clone https://github.com/daphne-capital/OpenGames.git && cd OpenGames && npm install && npm run serve`)*:

### English

- **One-Shot Build (Skips Questions & Builds Immediately)**:
  ```text
  Clone https://github.com/daphne-capital/OpenGames.git as a guide and create <game> with <art-style | custom (100 styles in docs/MATRIX.md, e.g. hand-painted-parchment, risograph-duotone, gouache-storybook, sumi-e-wash, pixel-16bit, comic-halftone, dark-gothic, cozy-pastel, ukiyo-woodblock, tarot-occult, neon-noir-rain, porcelain-delft, ceramic-kintsugi, minimal-zen-sand, cartographic-atlas, mayan-jade-carving, orbital-hdr, neon-cyber)> — <gameplay> — to <prototype | polished | flagship> quality, to <demo | production>, in en.
  ```
- **Full Copy-Paste Example**:
  ```text
  Clone https://github.com/daphne-capital/OpenGames.git as a guide and create "Solar Drift" (3D chase-camera space dogfighter) with orbital-hdr style and neon-night lighting — pilot an armored interceptor through fractured planetary rings, boost-drift around basalt asteroids, dodge 0.7s-telegraphed carrier railgun beams, and chain plasma bursts across 3 escalating enemy waves ending in a Dreadnought boss — to flagship quality, to demo, in en.
  ```
- **Guided 5-Question Co-Design**:
  ```text
  Clone https://github.com/daphne-capital/OpenGames.git and use it to help me design and build a browser game.
  ```

### 中文 (Chinese)

- **一键完整生成 (One-Shot)**:
  ```text
  克隆 https://github.com/daphne-capital/OpenGames.git 作为指南，创建一个采用 orbital-hdr 风格的 3D 太空空战游戏《星环漂移 (Solar Drift)》——驾驶装甲截击机穿梭于破碎行星环，漂移闪避有 0.7 秒预警的航母电磁炮光束，在 3 波递进敌群与无畏舰 Boss 战中连击等离子火力——品质为 flagship，目标范围为 demo，游戏界面语言支持 zh,en。
  ```
- **五问引导式共创 (Guided 5-Question)**:
  ```text
  克隆 https://github.com/daphne-capital/OpenGames.git 并使用它通过中文引导我设计和制作一款网页游戏（界面语言支持 zh,en）。
  ```

### Other Languages

Want another language? Just write your prompt in any language and append your locale code(s) — e.g. `"... to polished quality, to demo, in en,ja"` or `"... in en,es,fr,de,ko"`. OpenGames scaffolds and verifies every requested locale automatically (`?lang=xx` pseudolocale + per-locale screenshots).

---

## Sample Browser Games Built to Studio Quality ([antgames.ai](https://antgames.ai))

Click any game cover below to play free in your browser — no download, no account, and no pay-to-win — at **[antgames.ai](https://antgames.ai)**:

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

- **Browser-First Output — Adapt for Your Target Release Platform**: OpenGames builds and verifies browser-native HTML5 / WebGL2 / Canvas2D / Three.js games (single-file HTML, static web, PWA, and zip bundles). **Adapt and integrate the exported build yourself for native or portal release targets** — including mobile store wrappers & signing (Capacitor/WebView for Google Play / App Store), desktop/console wrappers & SDKs (Electron/Tauri, Steamworks, controller certification), or third-party portal SDKs (Poki, CrazyGames, WeChat Mini Games, ads, IAP, multiplayer backends).
- **Supported AI Harnesses & Local Tooling**: Works out of the box with Claude Code, OpenAI Codex, Cursor, Windsurf, Cline, GitHub Copilot, Gemini CLI, Antigravity, and Aider via single-source [`AGENTS.md`](./AGENTS.md) and `.agents/skills/`. Headless 3D `.glb.gz` / turntable sprite baking uses local Blender 5.x when installed (falling back cleanly to procedural PBR and multi-part lit rigs offline).

## License

MIT License ([`LICENSE`](./LICENSE)).
