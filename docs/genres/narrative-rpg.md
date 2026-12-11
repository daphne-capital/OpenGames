# Genre Playbook — Narrative, Adventure & RPG (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for story-driven adventures, visual novels, cozy sims, and top-down RPGs.

## Recommended Stack
- **Scaffold**: `--genre-id visual-novel-narrative | topdown-rpg-roguelike | mystery-detective | turn-based-jrpg --art watercolor-storybook | pixel-16bit | noir-monochrome`
- **Engine Primitives**: `createDialogueRunner`, `createInventory`, `createFsm`, `createTurnQueue`, `createDeck`, `createTweenManager`, `createMetaSaveStore`, `bakeProceduralSurface` (`parchment`, `linen`, `wood`), `audio.playTone` / `audio.playChord`, `audio.sfx('pageTurn' | 'chime' | 'footstep')`
- **Unboxed UI**: Use `cartridge.mountHud` for journal/inventory/status bars and `cartridge.mountScreen` for chapter titles, save-slot continue, and epilogues.

## Pacing, Typography & Atmosphere
- **Legible Dialogue Framing**: Minimum `16 px` body typography (`>= 14 px` labels) inside high-contrast illustrated frames (`drawNineSlice` or bespoke DOM panels) with CJK-safe font stacks and `30%` localization headroom (`--i18n`).
- **Focal Subjects (`>= 36 px` portraits/characters)**: Give characters expressive portrait/sprite states (neutral, surprised, determined) and subtle bob/fade transitions over layered illustrated environments (`>= 3` layers).
- **Consequence Feedback**: Every dialogue choice or quest action should visibly update relationship/resource meters, unlock new scene beats, and emit a tactile `pageTurn` or `chime` cue.

## Persistence & Verification
- **Checkpoints**: Save story flags, inventory, and chapter progress via versioned `createSaveStore` in `src/persistence.ts` (outside `src/sim/`).
- **Bot & Progression**: Implement `botInput` to advance dialogue and make deterministic branch choices across scenes so `stepped-play` and `film-3min.png` verify multiple chapters/locations cleanly.
