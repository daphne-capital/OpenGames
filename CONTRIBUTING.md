# Contributing to OpenGames

Thanks for helping. OpenGames is MIT licensed, and every contribution is released under the same licence.

## Ways to help

- **Show your game.** Add it to "Made With OpenGames" in the README: one line with the name, a play link and your repository.
- **Report a bug.** Open an issue with the game slug, the command you ran, what you expected and what happened. Include the browser and OS for rendering bugs.
- **Fix or improve the engine.** Look for issues labelled `good first issue` or `help wanted`, or open an issue first for anything large.
- **Improve the docs.** Typos, unclear steps and missing examples in `README.md`, `AGENTS.md` or `docs/` are all welcome.

## Before you open a pull request

1. `npm install`
2. Run the checks for what you touched: `node tools/test-all.mjs`, and for a game `node tools/audit.mjs <slug> --json`.
3. Keep each pull request to one change, with a short title that says what it does.
4. Strict TypeScript: no `any`, no `@ts-ignore`.

## Assets

Art, models, music and sounds belong in [OpenAssets](https://github.com/daphne-capital/OpenAssets) (CC0 1.0), not in this repository.
Only add assets you made yourself or that are CC0.
