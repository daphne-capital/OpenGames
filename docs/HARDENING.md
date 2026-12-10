# OpenGames Studio Hardening Guide — 100-Seed Balance, VisualMetrics, i18n, Accessibility & 60 FPS

**Stage 3 Hardening** turns an asset-rich cartridge into a balanced, numerically rock-solid, localized, 60/120 Hz studio release ready for the 20-stage `review.mjs` gate and fresh blind `opengames-critic` inspection.

---

## 1. 100-Seed Deterministic Balance Sweeps (`tools/sim.mjs --sweep 100`)

Single-seed playtests hide rare spawn overlaps, untelegraphed pincer traps, or division-by-zero edge cases. Run a 100-seed 3-minute (`10,800` ticks at 60 Hz, or `3,600` ticks per 60s biome) bot sweep in pure Node (`< 2 s` total):

```bash
node tools/sim.mjs <slug> --sweep 100 --steps 3600 --bot --json
```

### Target Health Metrics Across 100 Seeds

- **Crashes & Runtime Warnings**: **`0`** across all 100 seeds (zero `NaN` coordinates, zero stuck-player warnings, zero unbounded entity leaks).
- **Minute-1 Onboarding & 3-Minute Escalation**: 100% of seeds achieve `score > 0` within the first `300` ticks (`5 s`), advance across multiple waves/phases over `180 s` (`progression-arc`), and hold P90 score within `<= 4x` P50 score (preventing infinite-farming stalls).
- **Fair Skill-Scaled Survival (`ctx.skill`)**:
  - Notice `botInput(world, out, ctx)` receives `ctx.skill` (`0..1`). Scale bot reaction delay, telegraph-dodge lookahead, and aim precision by `ctx.skill` (using `ctx.rng`—never `Math.random()`!) so novice (`0.35`) vs. expert (`0.90`) runs validate both fair onboarding and high-skill mastery:
  ```ts
  botInput(world, out, ctx) {
    const aimJitter = (1 - ctx.skill) * 0.32;
    const telegraphLookaheadTicks = Math.round(12 + ctx.skill * 24);
    const angleOffset = ctx.rng.range(-aimJitter, aimJitter);
    steerDodgeTelegraphsAndEngage(world, out, telegraphLookaheadTicks, angleOffset);
  }
  ```

---

## 2. Numerical Safety, `<= 900` LOC Purity & `VisualMetrics` Verification

`node tools/audit.mjs <slug> --json` and `window.__GAME__.visualMetrics()` enforce static and runtime craft invariants:

1. **Zero-Length Vector Guards**: Always call `normalizeSafe2D(dx, dy)` / `normalizeSafe3D(dx, dy, dz)` for steering, knockback, and projectile aim.
2. **Bounded Pools & Stable Iteration**: Cap active projectiles, decals, and enemies deterministically and iterate arrays in index order (`for (let i = 0; i < list.length; i++)`).
3. **`ctx.godMode` Compliance**: When `ctx.godMode` is `true`, clamp player HP at `>= 1` while still emitting hit/telegraph events so 3-minute `review.mjs` films and `tour.mjs` runs capture intense late-game combat without dying early.
4. **`VisualMetrics` Studio Targets (`polished` & `flagship`)**:
   - `heroScreenSizePx >= 48` (`>= 64–96` for platformers, brawlers, and character action) at `1280×720`, OR `focalSubjectSizePx >= 36` for non-avatar `genreProfile`s (`pointer-puzzle`, `tactical-strategy`, `physics-builder`, `narrative-rpg`, `custom`)
   - `rawPrimitiveActors === 0`
   - `depthLayers >= 5` (`>= 3` layered surface/material/FX planes for non-avatar `genreProfile`s)
   - `bloomStrength === 0` (clean zero-bloom opt-out for crisp pixel/ink/painterly/tabletop styles) OR tight selective HDR (`bloomThreshold >= 0.88` and `bloomStrength <= 0.26`, `<= 6%` white pixel blowout)
   - `debugGridActive === false`
   - `bespokeHudMounted === true`

---

## 3. Internationalization (`GameMeta.languages`, `GameMeta.strings` & `HudMountContext.t`)

OpenGames supports zero-dependency multi-language UI across both the engine shell and your bespoke `mountHud` (`src/ui/hud.ts`) / canvas overlays (`frame.t`):

```ts
meta: {
  id: 'solar-vanguard',
  title: 'Solar Vanguard',
  mode: '3d',
  preset: 'orbital-hdr',
  musicMood: 'synthwave-pulse',
  quality: 'flagship',
  target: 'production',
  languages: ['en', 'zh', 'es', 'ja'],
  strings: {
    en: {
      'hud.wave': 'SECTOR WAVE {wave}',
      'hud.boss': 'ALERT — AEGIS LEVIATHAN',
      'hud.hull': 'HULL INTEGRITY',
    },
    zh: {
      'hud.wave': '战区波次 {wave}',
      'hud.boss': '警报 — 神盾利维坦接近',
      'hud.hull': '舰体完整度',
    },
    es: {
      'hud.wave': 'OLEADA {wave}',
      'hud.boss': 'ALERTA — LEVIATÁN AEGIS',
      'hud.hull': 'INTEGRIDAD DEL CASCO',
    },
    ja: {
      'hud.wave': 'セクターウェーブ {wave}',
      'hud.boss': '警告 — イージス・リヴァイアサン',
      'hud.hull': '船体耐久度',
    },
  },
}
```

- Resolve every HUD and in-world banner string via `ctx.t(key, vars)` (inside `mountHud`) or `frame.t(key, vars)` (inside `render`).
- Use system-safe font stacks with CJK fallbacks (`"Inter", "Segoe UI", system-ui, "PingFang SC", "Hiragino Sans", "Microsoft YaHei", sans-serif`), keep text **`>= 14–16 px`** at `1280×720`, and reserve `30%` horizontal expansion room so `lang-xx.png` sheets pass `opengames-critic` Rubric #7 with zero clipping.

---

## 4. Accessibility, Fair Design & 4-Device Ergonomics

- **`frame.reducedMotion`**: Skip full-screen `screenFlash` strobes, dampen camera shake/tilt, and calm background parallax motion when `frame.reducedMotion` is `true`.
- **Universal 4-Device `ActionBinding`**: Bind keyboard keys, mouse or gamepad buttons/axes, and mobile `touchButton` (`{ label, slot }`) or `moveAxis` on every playable action.
- **Fair `>= 0.5s` Non-Color Telegraphs & Zero Dark Patterns**: Pair every lethal attack wind-up (`>= 0.5s`) with distinct geometric warning rings/sightlines and audio cues (never red-vs-green hue alone), and never include F2P energy timers, fake currency grind walls, or nag modals.

---

## 5. 60/120 FPS Frame-Time Budgets & `QualityGovernor`

Target rock-steady `60` or `120` FPS (`< 2 ms` per `stepWorld` tick, `< 6 ms` per `render` frame):
- Scale particle emission counts, 3D shadow map resolution, and secondary VFX detail by `frame.quality` (`'low' | 'medium' | 'high' | 'ultra'`) and `Stage3D.governor` (`QualityGovernor`).
- Pre-allocate and clone/pool `loadNormalizedGlb` hierarchies, `bakeProceduralPbrMaterial` textures, and `Stage2D` `bakeTerrain` / sprite atlases in `setupRenderer`—never allocate new WebGL textures, geometries, or shaders per frame inside `render(...)`.
- Dispose every GPU geometry, material, texture, render target, and DOM HUD listener inside `disposeRenderer` and `BespokeHudHandle.dispose`.
