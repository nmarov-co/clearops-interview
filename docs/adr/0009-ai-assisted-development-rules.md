# 0009: AI-assisted development rules

- Status: Accepted

## Context

Most changes in this repository are made with an AI coding agent. Agents are fast but can produce plausible,
wrong code, and they act on whatever context they are given.

## Decision

- `AGENTS.md` is the single source of truth for agent guidance; `CLAUDE.md` imports it, and a Kiro steering file
  points to it.
- Work in small steps. Each step ends with a verification (a test, a script, a request against the running app).
- Do not trust generated output without verifying it: read the diff, run `./scripts/check.sh`, and check behavior.
- Never put secrets, tokens or real customer, dealer or part data into the repository, prompts or test fixtures.
- `.claude/settings.json` denies reading `.env` files and destructive commands.
- Humans own decisions about requirements; agents ask or state assumptions instead of guessing silently.

## Consequences

- Changes are easier to review because they are small and verified.
- Agent permissions are conservative; users can loosen them locally in `.claude/settings.local.json` (not committed).
