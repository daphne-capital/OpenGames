# OpenGames Studio Feel Guide — Framing, 5-Layer Depth, Tight HDR, Bespoke HUD, Telegraphs & Audio

Studio-grade browser games command instant visual authority at `1280×720` and hook players in the first 3 seconds through **heroic camera framing**, **5-layer lit depth**, **bespoke world-themed UI**, **fair `>= 0.5s` threat telegraphs**, **snappy controls**, and **musical WebAudio feedback**.

---

## 1. `1280×720` Framing, 5-Layer Depth & Tight HDR Bloom

### Hero & Focal Subject Scale (`>= 48 px`, `>= 64–96 px` Action/Platformers, `>= 36 px` Non-Avatar)

The single most common amateur defect in AI-generated games is zooming the camera so far out that the player becomes a `16px` ant floating in an empty void. Both `check.mjs` (`hero-scale`) and `opengames-critic` enforce strict minimum silhouette sizes at `1280×720`:
- **Top-Down Arena, Tactical Action, Flight & Bullet-Heaven**: `VisualMetrics.heroScreenSizePx >= 48` (target `52–76 px`).
- **Side-View Platformers, Brawlers & Character Action**: `VisualMetrics.heroScreenSizePx >= 64` (target `68–96 px`).
- **Non-Avatar `genreProfile`s (`pointer-puzzle`, `tactical-strategy`, `physics-builder`, `narrative-rpg`, `custom`)**: Report `VisualMetrics.focalSubjectSizePx >= 36` for primary interactive tiles, cards, chess/board pieces, or isometric units so board density stays comfortable and legible.
- **How to Fix Small Scale**: Move the 3D camera closer (`fov: 42..50` with tight follow offset) or tighten 2D visible camera bounds (`stage.fitBounds(...)` with camera follow over a larger scrolled world) rather than shrinking actors to fit the whole level on one screen.

### Visual Depth Layers (`>= 5` Avatar/3D Worlds; `>= 3` Non-Avatar Board/Card/Puzzle)

Never draw gameplay over a solid clear color or a raw debug grid (`debugGridActive` MUST be `false` in `polished` and `flagship` builds). Structure action, platformer, and 3D scenes into **5 distinct planes** (`depthLayers >= 5`), or board/card/puzzle/narrative scenes (`pointer-puzzle`, `tactical-strategy`, `physics-builder`, `narrative-rpg`, `custom`) into at least **3 layered material planes** (`depthLayers >= 3`, e.g., textured surface/tabletop, crisp interactive cards/tiles with contact shadows, foreground highlights/FX):
1. **Layer 1 — Atmospheric Sky / Distant Vista**: Painted sky gradient, deep nebula starfield (`tools/art.mjs`), sunlit clouds, or cavernous vaulted backdrop with depth fog.
2. **Layer 2 — Mid-Ground Parallax Scenery**: Architectural silhouettes, canyon ridges, industrial gantries, or floating dockyard structures scrolling at `0.25–0.6x` camera motion.
3. **Layer 3 — Textured Playfield & Ground Contact Shadows**: Surface-textured floor or terrain (`bakeTerrain` in `Stage2D`, `bakeProceduralSurface` in `StageCanvas2D`, `bakeProceduralPbrMaterial` + `tools/art.mjs` maps in `Stage3D`) with subtle wear/decals AND soft dark elliptical contact shadows beneath every grounded or low-flying entity.
4. **Layer 4 — Sculpted / Articulated Lit Actors**: Beveled `.glb.gz` meshes (`loadNormalizedGlb`), pre-rendered lit 2D sprite sheets (`tools/blender.mjs`), or `>= 6–12`-part per-pixel-lit `gouache` / `gloss` articulated rigs with directional key + rim lighting.
5. **Layer 5 — Crisp Foreground VFX & Selective HDR Accents**: Slash trails, muzzle sparks, directional hit bursts, and ground telegraph sigils.

### Intentional Lighting, `lightingMood` & Tight HDR Bloom (`bloomStrength: 0` or `threshold >= 0.88`, `strength <= 0.26`)

Loose bloom (`threshold < 0.7`, `strength > 0.5`) washes actors and text into a muddy radioactive white haze. Pair `meta.artStyle` (100 styles) with Axis 15 `meta.lightingMood` (28 moods via `--lighting`: `golden-hour`, `noir-chiaroscuro`, `overcast-mist`, `neon-night`, `candlelit-warm`, `harsh-desert`, `abyssal-biolum`, `moonlit-silver`, `storm-electric`, `dawn-pastel`, `studio-flat`, `aurora-polar`, `volcanic-ember`, `underwater-caustics`, `eclipse-crimson`, `foggy-gaslamp`, `neon-rain-wet`, `sunlit-dust-motes`, `biolum-cavern-indigo`, `zen-morning-mist`, `fluorescent-mall-haze`, `torchlit-colosseum`, `savanna-golden-dust`, `jade-canopy-dapple`, `aegean-sunset-amber`, `nordic-fjord-twilight`, `club-strobe-magenta`, `custom` via `getLightingMoodRecipe`) and choose one of two clean lighting modes (`docs/MATRIX.md`):
- **Crisp Zero-Bloom (`bloomStrength: 0`)**: Ideal for all **54 zero-bloom art styles** (`pixel-8bit`, `pixel-16bit`, `isometric-pixel`, `monochrome-1bit`, `retro-gb-4shade`, `retro-ega-16`, `pico-micro-pixel`, `retro-cga-4color`, `retro-amiga-copper`, `retro-c64-palette`, `retro-dos-vga`, `hand-painted-parchment`, `watercolor-storybook`, `gouache-storybook`, `ink-cel-manga`, `comic-halftone`, `risograph-duotone`, `rubberhose-1930s`, `sumi-e-wash`, `ukiyo-woodblock`, `linocut-woodcut`, `papercraft-origami`, `paper-theater`, `cozy-pastel`, `pastel-chalk-soft`, `pastel-crayon-sketch`, `kawaii-sticker`, `tabletop-wood`, `minimalist-bauhaus`, `isometric-bauhaus`, `bauhaus-poster-bold`, `blueprint-schematic`, `steampunk-blueprint`, `chalkboard-sketch`, `botanical-herbarium`, `embroidered-textile`, `porcelain-delft`, `terracotta-fresco`, `alchemy-manuscript`, `zine-collage`, `nordic-tapestry`, `copperplate-etching`, `folk-paper-cutout`, `woodcut-grimoire`, `cel-comic-noir`, `minimal-zen-sand`, `cartographic-atlas`, `chinese-gongbi-silk`, `noir-charcoal-sketch`, `pop-art-screenprint`, `greek-terracotta-vase`, `isometric-paper-craft`, `pastel-risograph-zine`, `monochrome-manga-tone`) where sharp outlines, paper grain, halftone dots, vinyl sticker edges, or pixel boundaries must never glow. Light-paper zero-bloom styles automatically allow up to `45%` bright paper pixels in `craft-stages.mjs`.
- **Tight Selective HDR (`bloomThreshold >= 0.88`, `bloomStrength <= 0.26`)**: Ideal for `neon-cyber`, `orbital-hdr`, `synthwave-vapor`, `y2k-liquid-chrome`, `vector-wireframe`, `frosted-glass`, `cel-oceanic`, `dark-gothic`, `art-deco-gilded`, `tarot-occult`, `bioluminescent-abyss`, `steampunk-brass`, `analog-vhs`, `brutalist-concrete`, `sci-fi-industrial`, `neon-noir-rain`, `hologram-wire`, `cassette-futurism`, `solarpunk-ceramic`, `amber-phosphor-crt`, `obsidian-gold-lacquer`, `vaporwave-mallsoft`, `neon-synth-grid`, `biolum-coral-reef`, `marble-neoclassical`, `ceramic-kintsugi`, `claymation-felt-stop`, `cyber-hologram-ui`, `persian-miniature-gold`, `mayan-jade-carving`, `art-nouveau-mucha`, `chalk-pastel-twilight`, `neon-arcade-carpet`, `nordic-runestone`, and `biopunk-chitin-glow` worlds so **`<= 6%`** of viewport pixels clip near white. Keep base material albedos in the `0.08–0.78` luminance range and push only compact high-energy details (thruster cores, plasma tips, parry sparks) above `0.88`.

---

## 2. Bespoke World-Themed `mountHud` (`src/ui/hud.ts`)

Generic cookie-cutter debug pills break immersion immediately and fail both `check.mjs` and `opengames-critic`. Every `polished` and `flagship` game MUST implement `cartridge.mountHud(ctx: HudMountContext)`:

```ts
import type { BespokeHudHandle, GameMode, HudMountContext, WorldInspection } from '@engine';
import type { World } from '../sim/types.ts';

export function mountHud(ctx: HudMountContext): BespokeHudHandle<World> {
  const bar = document.createElement('div');
  bar.className = 'aegis-mfd-hud';
  bar.innerHTML = `
    <div class="aegis-crest">
      <div class="aegis-hull-label"></div>
      <div class="aegis-hull-pip-track"></div>
    </div>
    <div class="aegis-wave-banner"></div>
    <div class="aegis-controls">
      <button type="button" data-act="pause" aria-label="Pause">II</button>
      <button type="button" data-act="settings" aria-label="Settings">⚙</button>
    </div>
  `;
  // Attach scoped <style> matching the world's material fiction (cockpit MFD, brass/wood, parchment, etc.)
  // Remember pointer-events: auto ONLY on interactive buttons!
  ctx.hudRoot.appendChild(bar);
  bar.querySelector('[data-act="pause"]')?.addEventListener('click', () => ctx.openPause());
  bar.querySelector('[data-act="settings"]')?.addEventListener('click', () => ctx.openSettings());

  return {
    update(world: World, insp: WorldInspection, mode: GameMode): void {
      bar.style.display = mode === 'playing' ? 'flex' : 'none';
      // Update segmented meters, combo multipliers, and localized wave callouts via ctx.t(...)
      void world;
      void insp;
    },
    dispose(): void {
      bar.remove();
    },
  };
}
```

### Bespoke HUD Craft Rules

- **Diegetic Theme Alignment (`meta.artStyle`)**: Derive typography, radii, and surface tones from `getArtStyleRecipe(meta.artStyle)` (`docs/MATRIX.md`) — e.g., angled holographic MFD brackets for `orbital-hdr`, illuminated ink-and-vellum banners for `hand-painted-parchment`, walnut-and-brass bezels for `tabletop-wood`, crisp monochrome frames for `ink-cel-manga` / `noir-monochrome`, or chamfered cybernetic telemetry bars for `neon-cyber`.
- **Typography & Localization Headroom**: Minimum **`14–16 px`** logical font size at `1280×720`, CJK-safe font fallback stack, `30%` horizontal width headroom for localized strings (`ctx.t`), and an unobstructed center combat window.

---

## 3. Fair `>= 0.5s` Threat Telegraphs, Snappy Controls & 80/125 Hitboxes

### Mandatory `>= 0.5s` (`>= 30` Ticks at 60 Hz) Enemy Telegraphs

Players should never take unavoidable instant-hitscan or spawn-on-player damage:
- Give every enemy dash, melee cleave, sniper laser, mortar blast, and boss attack an explicit `windupTicks >= 30` (`0.5–0.9s`) state in `src/sim/` before transitioning into active damage frames.
- Render unmistakable visual + audio cues during `windupTicks`: a narrowing laser sightline, filling ground danger ring, rearing weapon animation with glowing core, and a pitched warning synth (`audio.sfx('alarm', { pitch: 1.2, volume: 0.45, rateLimitMs: 350 })`).

### Input Buffering, Coyote Grace & Snappy Movement Curves

```ts
const JUMP_BUFFER_TICKS = 6; // 100 ms at 60 Hz
const COYOTE_TICKS = 6;

if (player.grounded) {
  player.coyoteTicks = COYOTE_TICKS;
} else if (player.coyoteTicks > 0) {
  player.coyoteTicks -= 1;
}

if (input.pressed('jump', JUMP_BUFFER_TICKS) && player.coyoteTicks > 0) {
  player.vy = -JUMP_VELOCITY;
  player.grounded = false;
  player.coyoteTicks = 0;
  ctx.emit({ type: 'jump', entityId: player.id, x: player.x, y: player.y });
}

// Variable jump apex: cut upward velocity when button is released early
if (input.released('jump') && player.vy < -JUMP_VELOCITY * 0.4) {
  player.vy *= 0.5;
}
```

### Hitbox Favoritism (The 80 / 125 Rule)

- **Player hurtbox**: **`0.75–0.85x`** of rendered hero silhouette so close grazes feel thrilling rather than cheap.
- **Enemy hurtbox**: **`1.05–1.15x`** of rendered enemy silhouette so player attacks connect crisply.
- **Pickups & coins**: **`1.25x`** collection radius plus short-range magnetic attraction toward the hero.

---

## 4. Synchronized Camera & Entity Juice (`JuiceInterface`)

| Gameplay Moment | `hitstop(ms)` | `shake(trauma)` | `flash(id, hex, ms)` | `squash(id, sx, sy, ms)` | `screenFlash(hex, alpha, ms)` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Jump / Dash Launch | `0` | `0.05` | — | `(0.76, 1.28, 110)` | — |
| Land from Fall | `0` | `0.08` | — | `(1.24, 0.78, 95)` | — |
| Standard Shot Hit | `0–16` | `0.12` | `(id, 0xffffff, 70)` | `(1.18, 0.84, 85)` | — |
| Elite / Swarm Kill | `28–40` | `0.28` | `(id, 0xffffff, 90)` | `(1.32, 0.72, 120)` | — |
| Player Takes Damage | `55` | `0.50` | `(player.id, 0xff3366, 150)` | `(1.28, 0.74, 140)` | `(0xff2255, 0.24, 150)` *(skip if `reducedMotion`)* |
| Boss Phase / Kill | `90` | `0.75` | `(boss.id, 0xffffff, 220)` | `(1.42, 0.68, 200)` | `(0xffffff, 0.30, 200)` *(skip if `reducedMotion`)* |

---

## 5. Axes 17–32 Feel, Economy, Narrative, Accessibility, Scale, Mix & UI Density

OpenGames wires Axes 17–32 directly into game feel, economy, narrative pacing, camera framing, accessibility, combat choreography, AI pacing, particle budgets, session arcs, power curves, world scale, bus mixing, and HUD chrome density (`docs/MATRIX.md`):

- **Pacing & Tempo (`meta.pacing` / `--pacing`, 12 profiles)**: Use `resolveTelegraphSec(baseSec, meta.pacing)` so brisk/frantic profiles (`brisk-arcade`, `frantic-bullethell`, `micro-burst-5sec`, `escalating-crescendo`, `turn-timed-blitz`) stay razor-sharp while **never violating the `>= 0.50s` telegraph floor**, and calm profiles (`zen-meditative`, `contemplative-turn`, `slow-burn-tension`) breathe naturally. Pair `JuiceOptions.hitstopScale` and `MusicState.bpmScale` with the pacing recipe so impact freeze and musical cadence lock together.
- **Control Scheme & Accessibility (`meta.controlScheme` / `--controls`, 13 schemes)**: Match physical ergonomics to the game (`one-hand-tap`, `pointer-drag-drop`, `twin-stick-aim`, `keyboard-precision`, `mouse-only-tactical`, `typing-keyboard`, `touch-gesture-swipe`, `gamepad-first`, `radial-wheel-menu`, `voice-or-macro-hotkeys`, or **`accessibility-one-switch`** single-switch scanning). Feed `inputBufferSec` into `createActionBuffer({ defaultWindowSec })` and honor `touchLayoutHint` / `oneHanded` / `autoAimAssist` so touch, keyboard, mouse, and single-switch players feel equally empowered.
- **Color Palette & Accessibility Mood (`meta.colorPaletteMood` / `--palette`, 15 moods)**: Layer semantic accessibility over any of the 100 art styles using `applyColorPaletteMood2D` (`@engine/2d`) and `applyColorPaletteMoodTokens` (`@engine`):
  - **`style-native`**: Exact zero-op passthrough preserving the art recipe's native palette.
  - **`colorblind-okabe-ito` & `colorblind-deuteranopia-safe`**: Remap friendly, hostile, pickup, and UI accent roles onto CVD-safe palettes (7-hue Okabe-Ito `#E69F00`..`#CC79A7` or blue-amber-magenta deuteranopia-safe contrast).
  - **`high-contrast-accessible`**: Maximizes WCAG figure-ground luminance separation (`#FFFFFF` / `#000000` / `#FFD600` / `#00E5FF` / `#FF3B30` / `#00E676`) for low-vision clarity.
- **Fail-State & Recovery Economy (`meta.failStateStyle` / `--fail-state`, 12 styles)**: Calibrate defeat stakes intentionally — `undo-turn-rewind` and `no-fail-cozy` pair with `createHistoryStack` for stress-free puzzle/cozy flow; `checkpoint-retry` gives zero-latency platformer restarts; `extraction-lose-loot`, `permadeath-run`, `lives-arcade`, `time-over-score`, `bankruptcy-debt-bailout`, `narrative-branch-consequence`, and `ironman-hardcore` communicate clear stakes and Game Over recovery hints.
- **Combat Style (`meta.combatStyle` / `--combat`, 11 styles)**: Calibrate conflict feel via `getRuntimeCombatStyle` (`telegraphFloorSec >= 0.50`, `hitstopMs`, `usesProjectiles`, `usesMeleeArc`, `nonViolent`) — e.g. crisp `55 ms` parry hitstop for `melee-combo-parry`, zero-violence tactile confirmations for `non-violent-puzzle`, or `visionConeCheck2D` ambush tells for `stealth-takedown`.
- **AI Behavior (`meta.aiBehavior` / `--ai`, 11 behaviors)**: Pair enemy/NPC intelligence with `steering.ts` (`flocking2D`, `visionConeCheck2D`, `patrolRoute2D`) and `director.ts` (`createWaveDirector`) via `getRuntimeAiBehavior` (`usesSteering`, `usesPathfinding`, `usesVisionCone`, `usesDirector`, `reactionCadenceSec`).
- **VFX Density (`meta.vfxDensity` / `--vfx`, 8 densities)**: Scale `ParticleSystem2D`, `Canvas2DFx`, `BurstParticles3D`, and screen flashes via `getRuntimeVfxDensity` (`particleScale`, `flashScale`, `trailScale`, `maxParticlesHint`, and `densityScale`), keeping `minimal-clean` boards readable and `reduced-accessibility` safe for motion/flash sensitivity.
- **Session Length (`meta.sessionLength` / `--session`, 8 arcs)**: Match escalation rate and checkpoint rhythm via `getRuntimeSessionLength` (`targetDurationSec`, `escalationMultiplier`, `checkpointCadenceSec`) feeding `createWaveDirector` so `micro-2min`, `coffee-break-5min`, `arcade-10min`, and `roguelike-25min` runs hit satisfying peaks without stalling.
- **Economy Model (`meta.economyModel` / `--economy`, 10 models)**: Wire resource progression cleanly via `getRuntimeEconomyModel` (`usesCurrency`, `usesInventory`, `usesMarket`, `currencyLabel`, `economyNote`) across `none-pure-skill`, `score-multiplier-chain` (`createScoreTracker`), `single-gold-shop`, `multi-resource-gather` (`createInventory`), `energy-action-points`, `ammo-scarcity-survival`, `deck-mana-curve`, `market-supply-demand` (`createMarketEconomy`), `gacha-loot-drops`, and `custom` without dark-pattern timers or paywalls.
- **Narrative Delivery (`meta.narrativeDelivery` / `--narrative`, 9 deliveries)**: Deliver story beats non-intrusively via `getRuntimeNarrativeDelivery` (`usesDialogue`, `usesSpeechBubbles`, `usesCodex`, `usesBranching`, `deliveryNote`) across `none-pure-arcade`, `environmental-props`, `bark-floating-bubbles`, `visual-novel-portraits`, `codex-lore-entries`, `radio-codec-comms`, `branching-choice-tree`, `procedural-chronicle-log` (`createQuestTracker` + `createDialogueRunner`), and `custom`.
- **Physics Feel (`meta.physicsFeel` / `--feel`, 9 feels)**: Tune movement responsiveness orthogonally from `meta.physicsModel` via `getRuntimePhysicsFeel` (`accelScale`, `frictionScale`, `gravityScale`, `turnRateScale`, `coyoteBonusSec`) across `snappy-instant`, `weighty-momentum`, `floaty-low-gravity`, `drifty-ice-arc`, `tank-heavy-turn`, `elastic-bouncy`, `grid-step-crisp`, `tactile-board-snap`, and `custom`.
- **Camera Juice (`meta.cameraJuice` / `--cam-juice`, 8 profiles)**: Scale camera tracking, dolly zooms, and impact shake via `getRuntimeCameraJuice` (`shakeScale`, `zoomPunchScale`, `lookaheadScale`, `reducedMotionDefault`) across `locked-static`, `gentle-follow`, `dynamic-lookahead`, `cinematic-dolly-zoom`, `punched-impact-shake`, `tactical-pan-zoom`, `motion-safe-reduced` (zero screen shake), and `custom`.
- **Progression Curve (`meta.progressionCurve` / `--prog-curve`, 9 curves)**: Shape power growth across waves and runs via `getRuntimeProgressionCurve` (`powerScalePerWave`, `allowsPowerSpike`, `usesSidegrades`, `usesRiskCurse`) across `flat-skill-pure`, `linear-steady`, `exponential-power-fantasy`, `horizontal-sidegrades`, `rock-paper-scissors-counter`, `diminishing-mastery`, `risk-curse-tradeoff`, `seasonal-prestige-reset`, and `custom`.
- **World Scale (`meta.worldScale` / `--world-scale`, 8 scales)**: Tune playfield breadth, camera panning, and navigation HUDs via `getRuntimeWorldScale` (`viewportScreensSpan`, `usesCameraPan`, `usesMinimap`, `usesStreamingChunks`) across `single-screen-board`, `compact-arena`, `multi-room-dungeon`, `scrolling-corridor`, `open-zone-region`, `planetary-archipelago`, `cosmic-star-sector`, and `custom` — pairing `usesMinimap` realms with `drawMinimap2D` / `drawRadarSweep2D` (`@engine/2d`) and `createFogOfWar2D`.
- **Sound Mix (`meta.soundMix` / `--sound-mix`, 8 mixes)**: Calibrate SFX vs. music bus gain at boot via `getRuntimeSoundMix` (`sfxVolume`, `musicVolume`, `musicEnabled`, automatically wired by `defineGame`) across `balanced-studio`, `punchy-sfx-forward`, `music-driven-groove`, `atmospheric-reverb-bed`, `asmr-tactile-quiet`, `retro-mono-crunch`, **`streamer-safe-no-music`** (music bus muted for DMCA-free streams), and `custom`.
- **UI Density (`meta.uiDensity` / `--ui-density`, 8 densities)**: Scale bespoke HUD footprint, font scale, and touch target minimums via `getRuntimeUiDensity` (`hudScale`, `fontScale`, `minTouchPx`, `compactBadges`) and `applyUiDensityTokens` (`--og-hud-scale`, `--og-font-scale`, `--og-touch-min`) across `zero-chrome-diegetic`, `minimal-corner-chips`, `balanced-arcade-bar`, `tactical-multi-panel`, `spreadsheet-strategy-rich`, `mobile-thumb-large`, **`accessibility-large-text`** (`1.28x` font scale, `56px` hit targets), and `custom`.

---

## 6. Hostile vs. Hero Color & Silhouette Hierarchy

Pair every `VisualPresetId` with unmistakable shape AND hue separation so `busy-play-1280x720.png` reads in `< 0.5s`:
- **Hero & Friendly Projectiles**: Sleek forward-swept silhouette, cool/royal primary hue + crisp rim light (`#00f5ff` in `neon-cyber`, `#2563eb` in `sunny-stylized`, `#39ff14` in `retro-crt`, `#14b8a6` in `tactical-clean`, `#7dd3fc` in `orbital-hdr`).
- **Enemies, Hostile Shots & Lethal Hazards**: Angular/horned/spiked silhouettes in a dedicated high-alert warm crimson/coral/vermilion family (`#ff2a85`, `#dc2626`, `#ff5722`, `#f43f5e`, `#fb7185`)—never reuse hostile hues for scenery props or pickups!
- **Pickups & Objectives**: Rotating faceted crests/beacons in solar gold/amber/sky (`#ffe600`, `#f59e0b`, `#fff176`, `#38bdf8`, `#facc15`).

---

## 7. Layered WebAudio Choreography (`onAudio`)

Avoid silent mixes, clipping, or monotonous single-pitch beep spam. Layer all 22 `SfxPresetId` synths (arcade + tactile foley: `cardFlip`, `woodTap`, `diceRoll`, `footstep`, `splash`, `swordClash`, `chime`, `pageTurn`), all **25 `MusicTimbreId` adaptive music timbres** (`synth`, `lofi-keys`, `acoustic-pluck`, `dark-drone`, `industrial`, `jazz-brush`, `harpsichord`, `tribal-drums`, `fm-16bit`, `synth-arp`, `cathedral-organ`, `electric-piano`, `space-pad`, `bowed-strings`, `muted-twang`, `glitch-bitcrush`, `sonar-pulse`, `koto-shamisen`, `brass-fanfare`, `steel-drum`, `sub-bass-dub`, `marimba-wood`, `sitar-drone`, `accordion-folk`, `choir-pad`) with `bpmScale` tempo pacing (honoring `meta.soundMix` bus balances such as `streamer-safe-no-music`), and `audio.playTone(freqHz, opts)` / `audio.playChord(freqsHz, opts)` for melodic combos, puzzle scales, or custom procedural music:

```ts
import type { AudioDirectorInterface } from '@engine';
import type { GameEvent, World } from './sim/types.ts';

export function handleAudio(
  events: readonly GameEvent[],
  audio: AudioDirectorInterface,
  world: World
): void {
  for (const ev of events) {
    const pan = 'x' in ev ? Math.max(-0.85, Math.min(0.85, ev.x / 520)) : 0;

    switch (ev.type) {
      case 'shoot':
        audio.sfx('shoot', { pitch: 0.94 + (world.combo % 6) * 0.025, volume: 0.58, pan, rateLimitMs: 45 });
        break;
      case 'telegraphStart':
        audio.sfx('alarm', { pitch: 1.18, volume: 0.45, pan, rateLimitMs: 320 });
        break;
      case 'enemyHit':
        audio.sfx('hit', { pitch: 0.92 + Math.min(0.28, world.combo * 0.03), volume: 0.62, pan, rateLimitMs: 35 });
        break;
      case 'enemyKill':
        audio.sfx('explosion', { pitch: ev.isElite ? 0.78 : 1.04, volume: 0.72, pan, rateLimitMs: 55 });
        break;
      case 'pickup':
        audio.sfx('coin', { pitch: Math.min(1.55, 1.0 + world.streak * 0.05), volume: 0.65, pan });
        break;
      case 'dash':
        audio.sfx('dash', { pan, rateLimitMs: 70 });
        break;
      case 'victory':
        audio.sfx('victory');
        break;
      case 'gameover':
        audio.sfx('gameover');
        break;
    }
  }

  const pressure = Math.min(1, world.enemies.length / 18 + (world.bossActive ? 0.45 : 0));
  audio.setMusic({
    mood: 'synthwave-pulse',
    bpm: world.bossActive ? 136 : 122,
    intensity: 0.32 + pressure * 0.68,
    active: world.outcome === 'playing',
  });
}
```
