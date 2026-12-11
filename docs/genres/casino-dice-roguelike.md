# Genre Playbook — Casino Dice & Score-Engine Roguelike (`genreProfile: 'pointer-puzzle'`)

Opt-in craft guide for Balatro-style dice roguelikes, chips × mult relic engines, reroll hold-and-score tables, and blind-escalation runs.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id casino-dice-roguelike --art art-deco-gilded --mode canvas2d` (also `--art tarot-occult | neon-noir-rain | tabletop-wood`)
- **Core Engine Primitives**: `@engine` (`createScoreTracker`, `createLootTable`, `LootPityRule`, `createDeck`, `draftWeightedUnique`, `createInventory`, `createFsm`, `createHistoryStack`, `createTweenManager`, `EASINGS`, `easeOutBack`, `springStep`, `createRegistry`, `createSaveStore`, `createMetaSaveStore`, `createJuice`, `resolveTelegraphSec`, `evaluateSynergies`, `createAudioDirector` with `audio.sfx` / `audio.playTone` / `audio.playChord`), `@engine/2d` (`createStageCanvas2D`, `bakeProceduralSurface`, `drawNineSlice`, `drawRoundRect2D`, `drawCard2D`, `drawSpeechBubble2D`, `createCanvas2DFx`), `@engine/3d` (`createStage3D`, `bakeProceduralPbrMaterial`)
- **Inputs & Screens**: Set `touchLayout: 'tap-only'` and `inputs: ['mouse', 'touch', 'keyboard']` (click/tap die lock & card buy, `Space` roll, `Enter` score hand, `secondaryPressed` inspect); mount custom shop/blind transitions via `cartridge.mountScreen`.

## Score Engine, Shop Drafts & Blind Escalation
- **Deterministic Chips × Mult Engine (`evaluateSynergies`)**: Roll dice solely via `ctx.rng.int(1, sides)` and evaluate dice/relic `SynergyItem` tags against `SynergyRule` thresholds via `evaluateSynergies` (`baseChips`, `baseMult`, `addMult`, `mult`, `stackMode`, deterministic priority order → `totalChips`, `totalMult`, `totalScore`), with live score preview before commit and blind par/ranks in `createScoreTracker`.
- **Weighted Shop Offers (`createLootTable`)**: Generate non-repeating 3–4 item relic & dice-mod shops via `createLootTable.rollUniqueDraft` (`rarityWeights`, `maxDrops`, `LootPityRule` guarantees), draw consumable modifiers with `createDeck` / `draftWeightedUnique`, and settle gold, rerolls, and relic slots atomically in `createInventory`.
- **Round FSM & Boss Blind Telegraphs (`createFsm`)**: Drive `roll -> hold -> score -> shop -> nextBlind` phases in `createFsm`, escalate blind targets across antes, and announce boss-blind rule modifiers for **`>= 0.50s`** (`resolveTelegraphSec`) before locking the opening roll.

## Visual & Feel Checklist
- **Tactile Baize Table & Animated Cards (`>= 3` layers, `focalSubjectSizePx >= 36`)**: Layer `bakeProceduralSurface('woven-felt' | 'wood' | 'parchment' | 'marble')` tabletops with `drawNineSlice` brass trays, crisp die pips + distinct silhouette/emblem badges (colorblind-safe!), and `drawCard2D` relics/modifiers animated by `createTweenManager` (`easeOutBack` / `springStep` hover lift & flip); keep `bloomStrength: 0` (or `<= 0.20` for neon-noir).
- **Cascading Tally Juice & Audio Choreography**: Step `evaluateSynergies` `active` triggers sequentially with `createCanvas2DFx` bursts/floating `+chips`/`×mult` popups, `createJuice` micro-shake/hitstop on blind clears, `audio.sfx('diceRoll' | 'cardFlip' | 'woodTap' | 'coin' | 'chime' | 'powerup' | 'victory')`, and pitch-ascending `audio.playTone` / `audio.playChord` chimes per chain step.
- **Bespoke `mountHud`**: Render a world-themed scoreboard bezel displaying live `Chips × Mult` preview, blind target bar, hands/rerolls remaining, gold purse, and active relic shelf (`>= 14 px` text).

## Bot & Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `evaluateSynergies`, `createScoreTracker`, `createLootTable`, `createDeck`, `createInventory`, `createFsm`, `createHistoryStack`) with zero `Math.random()`, DOM, or renderer imports; persist `deck-relic-collection` unlocks in `src/persistence.ts` via `createMetaSaveStore`, and prevent softlocks when gold or rerolls hit zero.
- Scale `botInput` with `ctx.skill`: `0.9` locks optimal dice for high-mult `evaluateSynergies` combos, plays modifier cards before scoring, and drafts synergistic shop relics, while `0.25` locks low pairs or skips shop upgrades (`node tools/sim.mjs <slug> --steps 1800 --bot --agency --json` and `film-3min.png` verify skill gradient and multi-blind growth).
