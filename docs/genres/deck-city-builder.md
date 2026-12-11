# Genre Playbook — Deckbuilding City & Settlement Builder (`genreProfile: 'physics-builder'` or `'tactical-strategy'`)

Opt-in craft guide for card-driven settlement builders, district-synergy puzzles, and tax/wave survival towns.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id city-base-builder --art isometric-diorama --play deck-grid-placement --camera isometric --mode canvas2d`
- **Core Engine Primitives**: `@engine` (`createDeck`, `draftWeightedUnique`, `createInventory`, `floodFill2D`, `createWaveDirector`, `createHistoryStack`, `createFsm`, `createScoreTracker`, `createJuice`, `createAudioDirector`), `@engine/2d` (`createStageCanvas2D`, `createStage2D`, `Tilemap2D`, `bakeProceduralSurface`, `bakeTerrainTexture2D`, `drawCard2D`, `drawIsoTile2D`, `drawHex2D`), `@engine/3d` (`createStage3D`, `createInstancedGlbBatch`, `bakeProceduralPbrMaterial`, `TacticalOverlay3D`)
- **Inputs & Undo**: Support drag-or-click card placement onto valid tiles, right-click cancel (`input.secondaryPressed`), and single-turn blueprint undo/redo via `createHistoryStack`.

## Simulation Architecture
- **Card Draw Hand (`createDeck`)**: Draw a 4–6 card building/edict hand each turn from the player deck via `createDeck`, spend action energy to place structures, and offer 3-card drafts (`draftWeightedUnique`) after clearing milestones.
- **Adjacency Resource Synergy (`createInventory` & `floodFill2D`)**: Compute connected road/canal/district clusters via `floodFill2D` and 4/8-neighbor bonuses (mills near farms, markets near plazas), crediting wood, grain, stone, and coin atomically in `createInventory`.
- **Wave & Tax Deadlines (`createWaveDirector`)**: Pace escalating royal tax quotas or siege waves with `createWaveDirector` (`telegraph` `>= 0.50s` warning banner -> `active` collection/raid -> `breather` draft) and `createScoreTracker` prosperity grading.
- **Blueprint Undo (`createHistoryStack`)**: Snapshot pre-commit tile/hand/inventory state with `createHistoryStack` so misclicks or synergy experiments rewind cleanly before ending the turn.

## Visual & Feel Checklist
- **Focal Scale & Layered Table**: Render isometric/hex district tiles and buildings at **`>= 36–56 px`** (`focalSubjectSizePx >= 36`) over `>= 3` depth layers (`bakeProceduralSurface` tabletop/map backdrop -> `drawIsoTile2D`/`drawHex2D` terrain & district trims -> articulated building roofs + `drawCard2D` fanned hand).
- **Synergy Previews & Bespoke `mountHud`**: Highlight valid tiles and live `+yield` adjacency links on card hover before drop; mount a world-themed `src/ui/hud.ts` ledger displaying `createInventory` stockpiles, tax/wave countdown, and deck/discard counts.
- **Tactile Audio**: Layer staggered `'cardFlip'` draws, `'woodTap'` tile snaps, ascending `'chime'` synergy pops, and `'alarm'` tax-deadline warnings via `onAudio`.

## Bot & Sim Contract
- In `botInput`, evaluate playable hand cards against open tiles deterministically: `ctx.skill >= 0.8` places highest-adjacency synergy clusters (`floodFill2D` + tax-priority builds) and drafts synergistic cards, while `ctx.skill <= 0.3` places on the first valid tile, proving strong prosperity/survival separation in `node tools/sim.mjs <slug> --bot --agency --json`.
