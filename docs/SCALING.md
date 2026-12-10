# OpenGames Studio Scaling Guide — Multi-World Content, Blender/PBR Assets & Parallel Subagents

**Multi-Wave Studio Scaling** builds rich 2D & 3D assets first (Wave 1) and scales Stage 1 demos into full multi-world, multi-boss releases (`target: production`, Stages 2 → 4) with headless Blender `.glb.gz` & lit sprite pipelines, procedural PBR textures, `<script type="application/octet-stream">` progressive streaming, versioned saves, and isolated `node tools/branch.mjs` parallel subagent worktrees—while keeping headless Node simulation `< 200 ms`.

---

## 1. Studio Architecture Under `<= 900` Lines per Focused Domain Module

Focused domain modules (`actors`, `terrain`, `shaders`, `levels`, `hud`, `audio`) may scale up to **`900` lines** per `.ts` file so articulated multi-part rigs, shader passes, and multi-phase boss fights never have to be artificially fragmented:

```text
games/<slug>/
  DESIGN.md
  game.json              # quality, target, stage, build.data, dev.tour
  blender/               # Reusable Blender Python generators importing tools/blender/og_blender_kit.py
  assets/
    sprites/             # Pre-rendered multi-angle lit .png / .webp sprite sheets & atlases
    models/              # Sculpted/beveled normalized .glb.gz 3D PBR meshes
    textures/            # Procedural PBR albedo/normal/roughness/AO & terrain maps (tools/art.mjs)
    audio/               # Optional .ogg / .wav / .mp3 stems or boss stingers
  src/
    main.ts              # startGame(cartridge)
    cartridge.ts         # Cartridge assembly (meta, actions, gallery, mountHud, visualMetrics)
    audio.ts             # Layered procedural + custom WebAudio choreography
    persistence.ts       # Versioned createSaveStore(...) outside src/sim/
    ui/
      hud.ts             # Bespoke world-themed DOM/SVG HUD (cartridge.mountHud)
    content/             # Pure deterministic ContentRegistry modules
      levels/
        sunkenDocks.ts   # World 1 waves, terrain geometry, hazards
        magmaFoundry.ts  # World 2 mechanics & environmental shifts
        aegisBoss.ts     # World 3 multi-phase boss encounter
      enemies.ts         # Enemy archetypes & >=0.5s telegraph specs
    sim/
      types.ts           # Canonical World, Entity, SceneId, UpgradeId, GameEvent contracts
      world.ts           # createWorld, stepWorld, inspect orchestrator
      systems/
        kinematics.ts    # Movement, collisions, arena bounds
        combat.ts        # Weapons, upgrades, telegraph timers, hitboxes
        ai.ts            # Enemy steering & boss phase state machines
      bot.ts             # Multi-scene, multi-skill bot playtester (ctx.skill)
    render/
      renderer.ts        # 5-layer Stage2D / Stage3D coordinator + ?scene=gallery pedestal layout
      actors.ts          # loadNormalizedGlb / lit sprite sheets / >=6-12-part gouache/gloss rigs
      terrain.ts         # Sky vista, parallax scenery, bakeTerrain / bakeProceduralPbrMaterial
      vfx.ts             # Contact shadows, telegraph rings, particles, tight HDR bloom accents
```

---

## 2. Headless Blender, Procedural PBR & Pedestal Gallery Pipeline

### 3D `.glb.gz` & Pre-Rendered 2D Lit Sprites (`node tools/blender.mjs`)

For `polished` and `flagship` builds, never ship raw SDF circles/boxes or primitive Three.js `Box`/`Sphere`/`Cone` actor mashups:
1. Write deterministic Python asset scripts importing **`tools/blender/og_blender_kit.py`**—using beveled hard-surface / organic sculpting helpers, subdivision & boolean modifiers, Principled BSDF metallic/roughness/emissive materials, multi-part hierarchies, turntable 2D sprite-sheet cameras, and automatic **4-view proof renders** (front, three-quarter, side, top).
2. Execute headless Blender export & 4-view verification:
   ```bash
   node tools/blender.mjs probe --json
   node tools/blender.mjs run games/<slug>/blender/build-assets.py --json
   node tools/blender.mjs sheet games/<slug>/assets/models/hero.glb --out games/<slug>/.shots/hero-4view.png --json
   ```
3. Open the generated 4-view render sheet with `Read` to verify beveled silhouettes, clean surface normals, and material contrast before wiring actors into gameplay.

### Procedural PBR Textures & Terrain Bakes (`node tools/art.mjs`, `bakeTerrain`, `bakeProceduralPbrMaterial`)

- **`node tools/art.mjs <status|bake-backdrop|image> ... --json`**: Bakes `1600×900` offline WebGL2 atmospheric sky/nebula/parchment/canopy backdrops (`bake-backdrop --preset <id> --out <file.png>`) or calls an optional OpenAI-compatible image provider (`image --prompt "... no text, no watermark" --out <file.png>`) with strict anti-copycat prompt hygiene.
- **`Stage2D` `bakeTerrain`**: Bakes rich multi-octave noise, stone/turf/metal splat textures, and surface shading directly on the GPU for crisp 2D playfields.
- **`Stage3D` `bakeProceduralPbrMaterial`**: Synthesizes Three.js PBR material maps (`map`, `normalMap`, `roughnessMap`, `aoMap`, `emissiveMap`) so 3D arenas, props, and hulls exhibit authentic metallic/matte specular response under tight HDR lighting.
- **`node tools/asset-norm.mjs <slug> ... --json`**: Validates triangle budgets, texture dimensions, pivot centering, and `.glb.gz` compression on any external or Blender-produced asset.

### Mandatory Wave 1 Pedestal Proof (`?scene=gallery` & `node tools/gallery.mjs`)

Declare every hero, enemy, boss, prop, terrain tile, and VFX in `cartridge.gallery` (`GalleryEntrySpec[]`). When `ctx.scene === 'gallery'`, arrange every asset on labeled studio pedestals under key/fill/rim lighting, run:

```bash
node tools/gallery.mjs <slug> --json
```

and **open `games/<slug>/.shots/gallery.png` with `Read` BEFORE assembling gameplay**. Immediately rework any flat, untextured, or poorly proportioned asset.

---

## 3. Progressive `<script type="application/octet-stream">` Asset Streaming

### Golden Rule: Keep `src/sim/` and `src/content/` 100% Asset-Free

Never import `Image`, `AudioContext`, `fetch`, `THREE`, or GLB loaders inside `src/sim/` or `src/content/`. Declare binary `.glb.gz`, `.png`/`.webp`, and `.ogg` assets under `build.data` in `games/<slug>/game.json` so `node tools/build.mjs` embeds gzipped `<script type="application/octet-stream">` streams directly into single-file HTML builds.

### Streaming in `Stage3D` (`loadNormalizedGlb`) & `Stage2D` (`loadImageAsset`)

`loadNormalizedGlb`, `loadImageAsset`, `loadBinaryAsset`, `loadTextAsset`, and `loadJsonAsset` (`@engine` / `@engine/3d`) transparently decode from HTTP URLs in dev mode and inline `<script type="application/octet-stream">` blocks in standalone `file://` bundles:

```ts
import { bakeProceduralPbrMaterial, loadNormalizedGlb, type NormalizedGlbAsset, THREE } from '@engine/3d';

export interface ModelBank {
  readonly assets: Map<string, NormalizedGlbAsset>;
  readonly deckMaterial: THREE.MeshStandardMaterial;
}

export function createModelBank(): ModelBank {
  const assets = new Map<string, NormalizedGlbAsset>();
  const deckMaterial = bakeProceduralPbrMaterial('brushed-alloy', {
    colorHex: 0x1e293b,
    accentHex: 0x38bdf8,
    repeat: 6,
    resolution: 256,
  });

  for (const [key, url] of Object.entries({
    hero: './assets/models/vanguard.glb.gz',
    lancer: './assets/models/siege-lancer.glb.gz',
  })) {
    void loadNormalizedGlb(url, { targetSize: 2.4, castShadow: true }).then((asset) => {
      assets.set(key, asset);
    });
  }
  return { assets, deckMaterial };
}
```

---

## 4. Typed `ContentRegistry` Multi-World Campaigns & 3-Minute Arcs

Register biomes, enemy archetypes, weapons, and bosses with `createRegistry` (`@engine`) in `src/content/`, and route `ctx.scene` inside `createWorld(ctx)` so any world, boss arena, or `'gallery'` scene boots directly via `?scene=<id>`, `window.__GAME__.setScene('<id>')`, `tools/sim.mjs --scene <id>`, or `tools/tour.mjs`:

```ts
import { createRegistry } from '@engine';
import type { SimInitContext } from '@engine';
import type { LevelConfig, SceneId, World } from '../sim/types.ts';
import { aegisBossLevel } from './levels/aegisBoss.ts';
import { magmaFoundryLevel } from './levels/magmaFoundry.ts';
import { sunkenDocksLevel } from './levels/sunkenDocks.ts';

export const levelRegistry = createRegistry<LevelConfig>('level')
  .register(sunkenDocksLevel)
  .register(magmaFoundryLevel)
  .register(aegisBossLevel);

export function createWorld(ctx: SimInitContext): World {
  if (ctx.scene === 'gallery') {
    return sunkenDocksLevel.buildGalleryWorld(ctx);
  }
  const sceneId: SceneId = ctx.scene && levelRegistry.has(ctx.scene) ? (ctx.scene as SceneId) : 'sunken-docks';
  return levelRegistry.get(sceneId).buildInitialWorld(ctx);
}
```

Ensure normal gameplay exhibits a **clear 3-minute dramatic arc** (`film-3min.png` verified by `review.mjs` and `opengames-critic`): introduce new enemy archetypes, hazard mechanics, lighting/biome transitions, and miniboss/boss phases across `0s → 180s`.

---

## 5. Versioned Save Persistence (`createSaveStore`) & Parallel Subagents (`branch.mjs`)

- **Versioned `SaveStore`**: Place `createSaveStore({ gameId, version, defaults, migrate })` in `src/persistence.ts` (outside `src/sim/`). Never branch deterministic simulation from hidden `localStorage` state unless passed explicitly via `SimInitContext.params`.
- **Contract-First Parallel Worktrees (`node tools/branch.mjs`)**:
  1. Freeze shared types in `DESIGN.md`, `src/sim/types.ts`, and `cartridge.gallery` on main.
  2. Create isolated `.opengames/` git worktrees:
     ```bash
     node tools/branch.mjs create <slug>-wave1-art --json
     node tools/branch.mjs create <slug>-wave2-sim --json
     node tools/branch.mjs create <slug>-wave3-hud-audio --json
     ```
  3. Assign disjoint file ownership per subagent and require each worker to pass `audit.mjs` + `sim.mjs` before merging via `node tools/branch.mjs merge <name> --json` and `node tools/branch.mjs clean --json`.
