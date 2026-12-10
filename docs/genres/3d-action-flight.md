# Genre Playbook — 3D Action, Chase & Flight (`genreProfile: 'avatar-action'`)

Opt-in craft guide for 3D third-person action, vehicular/chase runners, space/flight combat, and arena shooters.

## Recommended Stack
- **Scaffold**: `--genre-id flight-space-sim | fps-tps-shooter | rail-shooter | mech-vehicular-combat --art orbital-hdr | sci-fi-industrial` (`Stage3D` + `applyArtStyle3D`)
- **Engine Primitives**: `createStage3D`, `loadNormalizedGlb`, `createInstancedGlbBatch`, `createAnimationController3D`, `buildProceduralEnvMap3D`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`, `QualityGovernor`, `createActionBuffer`, `raycastAABB3D`
- **Mouse-Look Option**: Set `meta.pointerLock: true` for FPS/TPS/flight mouse-look (`input.pointerDeltaX/Y` + `input.pointerLocked`).

## Visual Craft & Performance
- **Zero Primitives**: Author sculpted/beveled `.glb.gz` models with `node tools/blender.mjs` (`tools/blender/og_blender_kit.py`), verified via 4-view proof sheets and `?scene=gallery` pedestals.
- **Grounding & Depth**: Always pair actors with ground contact shadows, procedural PMREM reflections (`buildProceduralEnvMap3D`), atmospheric fog, and parallax horizon landmarks.
- **Tight HDR or Clean Matte**: Keep bloom selective (`threshold >= 0.88`, `strength <= 0.26`) or disable completely (`bloomStrength: 0`, bypassing `EffectComposer` automatically for crisp native AA).
- **Instancing**: Use `createInstancedGlbBatch` for swarms, asteroids, foliage, and projectiles to hold steady 60 FPS under `QualityGovernor`.

## Feel & Telegraphs
- **Spring Camera + FOV Kick**: Damped chase camera (`springStep`) with subtle FOV widening (`+4–8°`) on boost/dash and crisp reticle lock-on via `TacticalOverlay3D`.
- **Fair 3D Telegraphs**: Show `>= 0.5s` ground danger decals or charging laser lines + `alarm` cue before enemy volleys.
