# Genre Playbook — Arcade Racing & Driving (`genreProfile: 'avatar-action'`)

Opt-in craft guide for top-down drift racers, 3D chase/arcade driving, and vehicular time-trials.

## Recommended Stack
- **Scaffold**: `--genre-id racing-driving --play vehicle-steering --physics vehicle-drift --camera third-person-chase` (`Stage3D` or top-down `Stage2D`)
- **Engine Primitives**: `createStage3D`, `loadNormalizedGlb`, `createTrailRibbon3D`, `Heightfield3D`, `springStep`, `createJuice`

## Driving Feel & Camera Juice
- **Responsive Drift Model**: Blend forward velocity with lateral grip damping (`grip = 0.88–0.94` normal, `0.68–0.78` drifting) so cornering slides predictably without uncontrollable spinouts.
- **Speed Sensation**: Pair tire skid/boost `createTrailRibbon3D` ribbons, subtle FOV kick (`+4–7°`) on turbo boost, camera spring lag (`springStep`), and rhythmic roadside landmark cadence (gates, curbs, gantries).
- **Readable Track Telegraphing**: Place high-contrast apex chevrons, checkered gates, and color-coded corner warning signs **`>= 1.0s`** ahead of sharp turns.
- **Audio Pitch Mapping**: Modulate looping engine/thruster pitch smoothly with normalized speed (`0.75× → 1.45×`) and layer `dash` / `powerup` cues on boost pads and lap splits.

## Progression & Bots
- Escalate across laps/sectors with faster rival AI cars, tighter chicanes, split shortcut ramps, and boost-pad chains so `film-3min.png` shows clear track & speed progression.
- Have `botInput` follow track spline waypoints with lookahead curvature braking (`skill=0.9` hits apexes cleanly and boosts straights; `skill=0.25` wanders wide).
