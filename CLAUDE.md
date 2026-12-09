@AGENTS.md

Claude Code imports the universal OpenGames studio rules above automatically on session start.
Load task-specific skills from `.claude/skills/opengames-*/SKILL.md` (`opengames-kickoff`, `opengames-engine`, `opengames-feel`, `opengames-scale`, `opengames-publish`, and the mandatory fresh blind critic `opengames-critic`) plus deep references from `docs/*.md`.
