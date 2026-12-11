# Genre Playbook — Shopkeeper, Merchant & Trade Sim (`genreProfile: 'narrative-rpg'`)

Opt-in craft guide for cozy storefronts, potion/relic merchants, caravan traders, and haggling sims.

## Recommended Stack
- **Scaffold**: `node tools/new-game.mjs <slug> --title "<Title>" --genre-id shopkeeper-merchant --art gouache-storybook`
- **Core Engine Primitives**: `createDialogueRunner`, `createInventory`, `createRegistry`, `createFsm`, `createSaveStore`, `createJuice`, `createAudioDirector` (`audio.sfx('coin' | 'pageTurn' | 'woodTap' | 'chime')`), `createStageCanvas2D`, `bakeProceduralSurface` (`wood`, `parchment`, `linen`), `drawSpeechBubble2D`, `drawNineSlice`
- **Inputs & UI**: Set `touchLayout: 'tap-only'` with `cartridge.mountHud` for coin purse, reputation tier, and day counter, plus `cartridge.mountScreen` for daily ledger summaries.

## Visual & Feel Checklist
- **Buy/Sell Price Spread**: Drive wholesale restock vs. retail prices (`>= 1.25x` spread) via market demand shifts, item rarity, and shop reputation tier multipliers.
- **Customer Haggling (`createDialogueRunner`)**: Track patience, mood flags, and counter-offer branches via `createDialogueRunner`; render `drawSpeechBubble2D` prompts (`>= 16 px` text) and `>= 0.50s` patience telegraphs before walk-out.
- **Shelf Inventory (`createInventory`)**: Manage stock, restock spending, and crafting/bundling recipes atomically with `createInventory`; display wares (`>= 36 px`) on `wood`/`parchment` shelves across `>= 3` depth layers (`bloomStrength: 0`).
- **Daily Ledger & Reputation Tiers**: Settle gross sales, restock costs, and net profit in a daily ledger; unlock wealthier patrons and rare stock per reputation tier, persisted in `src/persistence.ts` via `createSaveStore`.
- **Tactile Audio & Juice**: Trigger `audio.sfx('coin')` on closed sales, `audio.sfx('woodTap')` on shelf stocking, `audio.sfx('pageTurn')` on ledger close, and floating `+gold` pops via `createJuice`.

## Bot / Sim Contract
- Keep `src/sim/` pure (`ctx.rng`, `createInventory`, `createDialogueRunner`, `createFsm`) with zero `Math.random()` or DOM imports so `sim.mjs` runs deterministically.
- In `botInput`, scale `ctx.skill`: `0.9` stocks high-margin wares and counter-offers near max willingness-to-pay, while `0.25` accepts lowball bids or under-stocks (`expert.avgScore >> idle.avgScore` in `--agency`).
- Advance across multiple customer waves and day-end ledgers so `stepped-play` and `film-3min.png` verify shelf turnover, haggling outcomes, and reputation tier growth.
