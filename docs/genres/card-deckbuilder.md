# Genre Playbook — Card & Deckbuilder (`genreProfile: 'pointer-puzzle'` or `'tactical-strategy'`)

Opt-in craft guide for roguelike deckbuilders, card battlers, solitaire, and drafting games.

## Recommended Stack
- **Scaffold**: `--genre-id card-deckbuilder | casino-dice-roguelike --art hand-painted-parchment | art-deco-gilded`
- **Engine Primitives**: `createDeck`, `draftWeightedUnique`, `createFsm`, `createTurnQueue`, `createHistoryStack`, `createTweenManager`, `bakeProceduralSurface`, `drawNineSlice`, `sfx('cardFlip' | 'pageTurn' | 'woodTap' | 'swordClash')`
- **Unboxed Screens**: Use `cartridge.mountScreen(ctx)` for relic/card reward drafts and run summaries!

## Card UX & Readability Rules
- **Hand Fan & Hover Zoom**: Fan cards gently at the bottom edge; on hover or keyboard focus, lift and scale the focused card cleanly (`1.2×`) with zero text clipping (`>= 14 px` body text, bold cost badge in top-left).
- **Drag-to-Play + Click-to-Play**: Support both click-select-target and drag-release (`input.pointerDown`, `input.pointerReleased`, `input.dragStartX/Y`) plus right-click cancel (`input.secondaryPressed`).
- **Clear Intent Telegraphs**: Display enemy next-turn intent icons (attack damage, block, debuff) above every enemy **before** the player spends energy.

## Pacing & Progression
- **3-Minute Arc**: Escalate through combat → 3-card weighted draft (`draftWeightedUnique`) → stronger enemy / elite intent patterns so `film-3min.png` shows deck growth and varied encounters.
- **Audio Choreography**: Layer `cardFlip` on draw (staggered by `45 ms` with rising pitch), `woodTap` on hover/select, `swordClash`/`chime` on resolution, and custom `playChord` ambient harmony.

## Bot & Verification Tips
- Teach `botInput` to prioritize lethal/block/synergy at `skill=0.9` vs first-playable card at `skill=0.25`, and end turn when energy is spent.
