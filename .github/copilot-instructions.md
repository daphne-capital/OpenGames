# OpenGames GitHub Copilot Studio Instructions

Follow **`AGENTS.md`** at the repository root as the single source of truth, plus progressive workflows in **`.agents/skills/opengames-*/SKILL.md`** (`kickoff`, `engine`, `feel`, `scale`, `publish`, `critic`) and **`docs/MATRIX.md`** / **`docs/API.md`**.

- **Kickoff**: If `game` + `style` + `gameplay` are already provided, skip redundant questions, default omitted minor slots (`polished`, `demo`, `en`), and start building. Otherwise ask up to 5 multiple-choice questions in one batch. For `target: production`, continue automatically from Stage 1 Demo through Stage 4 packaging.
- **Anti-Rubbish Bar (`polished` & `flagship`)**: Zero primitive placeholder art; inspect `node tools/gallery.mjs <slug> --json` before gameplay; bespoke `mountHud`; pure deterministic `src/sim/` (`<= 900` LOC/file); pass `node tools/review.mjs <slug> --json` + fresh read-only `opengames-critic` sign-off.
