# Genre Playbook — Stealth & Survival Horror (`genreProfile: 'avatar-action'`)

Opt-in craft guide for top-down stealth infiltration, tactical espionage, and atmospheric survival horror.

## Recommended Stack
- **Scaffold**: `--genre-id horror-stealth --art dark-gothic | noir-monochrome --setting horror-eldritch --audio dark-ambient`
- **Engine Primitives**: `Tilemap2D` (DDA raycast line-of-sight), `findPathGrid`, `createFsm`, `createJuice`, `sfx('footstep' | 'alarm' | 'hit')`

## Visibility, Tension & Fair Detection
- **Readable Vision Cones & Light Pools**: Render enemy sightlines as translucent feathered cones clipped cleanly against walls (`Tilemap2D.raycast`), shifting color across `patrol` (cool/muted) → `suspicious` (amber, **`>= 0.6s`** fill meter!) → `alert` (crimson + `alarm` cue).
- **Sound Propagation Rings**: Draw subtle expanding rings when sprinting, knocking props, or throwing distractions so players understand *why* a guard investigates.
- **No Unfair Blind Instant-Kills**: Even in low-light horror, keep hero silhouette (`>= 48 px`), exits, cover, and enemy silhouettes readable via rim lighting, lantern glow, and `dominantBucketPct <= 82%` atmospheric detail.
- **Escape & Reset States**: Give alerted pursuers clear `search` → `cooldown` FSM states (`createFsm`) so breaking line of sight and hiding rewards clever play.

## Bot & Verification Tips
- Give `botInput` A\* pathing (`findPathGrid`) with high traversal cost inside enemy vision cones so the bot genuinely sneaks around guards toward objectives and collectibles.
