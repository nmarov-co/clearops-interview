# 0001: Monorepo layout

- Status: Accepted

## Context

The service consists of a backend, a web frontend, end-to-end tests and local tooling. They change together:
a new feature usually touches all of them in one change.

## Decision

Keep everything in one repository with top-level folders `backend/`, `frontend/`, `e2e/`, `scripts/` and `docs/`.
Each module has its own build tool and lockfile. Root-level scripts in `scripts/` are the entry points for
running, testing and checking the whole system. `AGENTS.md` at the root is the single source of truth for AI agents,
with module-specific files in `backend/AGENTS.md` and `frontend/AGENTS.md`.

## Consequences

- One change, one review, one CI run covers a feature end to end.
- Modules stay independently buildable; there is no shared build tool across languages.
- Scripts must be run from the repository root.
