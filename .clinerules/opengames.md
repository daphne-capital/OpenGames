# OpenGames Cline Studio Rules

Follow **`AGENTS.md`** at the repository root as the single source of truth, plus progressive workflows in **`.agents/skills/opengames-*/SKILL.md`** (`kickoff`, `engine`, `feel`, `scale`, `publish`, `critic`) and **`docs/MATRIX.md`** / **`docs/API.md`**.

- **Kickoff**: When `game` + `style` + `gameplay` are already provided, skip questions, apply defaults (`polished`, `demo`, `en`), and build immediately. Only use `ask_followup_question` in one batch for major unresolved axes. For `target: production`, continue automatically through Stage 4 packaging.
- **Anti-Rubbish Bar (`polished` & `flagship`)**: Zero primitive placeholder art; inspect `node tools/gallery.mjs <slug> --json` before gameplay; bespoke `mountHud`; pure deterministic `src/sim/` (`<= 900` LOC/file); pass `node tools/review.mjs <slug> --json` + fresh read-only `opengames-critic` sign-off.
