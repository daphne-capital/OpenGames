# Genre Playbook — Crowd & Minion Swarm Commander (`genreProfile: 'tactical-strategy'`)

Opt-in craft guide for Pikmin/Overlord-style minion commanders, tactical crowd herding, and rally-beacon swarm battles.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id crowd-swarm-commander --art cel-comic-noir --play swarm-rally-beacon --mode 2d` (also `--art sunny-stylized | tactical-clean | dark-gothic --mode 3d`)
- **Core Engine Primitives**: `@engine` (`flocking2D`, `arrive2D`, `seek2D`, `flee2D`, `SpatialHash2D`, `dijkstraMap2D`, `createWaveDirector`, `createFsm`, `createStatusEffectManager`, `createJuice`, `Pool`, `resolveTelegraphSec`, `createAudioDirector`), `@engine/2d` (`createStage2D`, `createStageCanvas2D`, `SpriteBatch2D`, `ParticleSystem2D`, `CameraRig2D`, `Tilemap2D`, `bakeTerrainTexture2D`), `@engine/3d` (`createStage3D`, `createInstancedGlbBatch`, `TacticalOverlay3D`)

## Swarm Flocking, Flow-Field & Escalation
- **Rally Beacon Flocking**: Place/drag a command beacon with pointer or commander stance; query neighbors via `SpatialHash2D` and steer squads with `flocking2D` (separation + alignment + cohesion) blended with `arrive2D` toward the active beacon.
- **Flow-Field Pursuit (`dijkstraMap2D`)**: Recompute `dijkstraMap2D` over `Tilemap2D` whenever beacons or targets move so hundreds of minions and enemies follow O(1) `downhill(x, y)` vectors smoothly around walls without per-unit A* spikes.
- **Escalating Hazard Waves (`createWaveDirector`)**: Drive 3-minute wave surges, flanker squads, and boss breaches via `createWaveDirector`, pairing `>= 0.50s` (`resolveTelegraphSec`) ground hazard telegraphs with `flee2D` scatter/recall windows and `onAudio` cues (`sfx('alarm' | 'chime' | 'swordClash' | 'explosion')`).
- **Unit Roles & Attrition**: Differentiate vanguard, ranged, and carrier/sapper minions in `Pool` with `createStatusEffectManager` buffs/burns and rescue/convert pickups so swarm size dynamically ebbs and flows.

## Visual & Feel Checklist
- **Crisp Unit Silhouettes & Focal Scale**: Render the commander **`>= 48 px`** and minions **`>= 28–36 px`** (`focalSubjectSizePx >= 48` for commander/cluster) with bold ink/faction outlines, distinct headgear/weapon silhouettes per role (colorblind-safe!), and ground contact shadows across **`>= 5` depth layers** (`bakeTerrainTexture2D`, beacon rings, units, `ParticleSystem2D` bursts, lighting/FX).
- **Beacon & Squad Telemetry**: Draw a pulsing rally radius ring, directional flow/march chevrons, and `createJuice` hitstop/trauma on mass clashes; keep HDR bloom tight (`strength <= 0.24`, `threshold >= 0.88`, or `0` for `cel-comic-noir` / painterly styles).
- **Bespoke `mountHud`**: Build a world-themed commander bezel showing active/total swarm cap by role, rally stance/recall cooldown, wave progress, and objective health.

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `SpatialHash2D`, `flocking2D`, `dijkstraMap2D`, `createWaveDirector`, `createFsm`) with zero `Math.random()` or DOM imports.
- In `botInput`, move the rally beacon deterministically along `dijkstraMap2D` gradients (`skill=0.9` focuses high-value targets, recalls minions out of `>= 0.50s` hazard rings, and gathers stragglers; `skill=0.25` drifts idly or leaves minions in hazards) so `node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` proves a clean skill gradient.
