# Parts Planner

A small dealer parts planning service: browse parts, their stock and their demand history.
Backend in Kotlin and Spring Boot, frontend in React, TypeScript and MobX, PostgreSQL, all runnable with Docker Compose.

- Domain and glossary: [docs/context.md](docs/context.md)
- Database diagram, columns and how to run SQL without a local psql: [docs/database.md](docs/database.md)
- Architecture decisions: [docs/adr/](docs/adr/)
- Guidance for AI agents and contributors: [AGENTS.md](AGENTS.md)
- Open tasks: [docs/tasks/](docs/tasks/)

## What is in the app

| Page | Shows | Backend endpoint |
|---|---|---|
| Parts (`/parts`) | Searchable, filterable, paged list of parts with on hand and on order | `GET /rest-api/parts`, `GET /rest-api/categories` |
| Part (`/parts/:id`) | One part: on hand, on order, on-order ETA, daily demand of the last 30 days | `GET /rest-api/parts/{id}` |
| At risk (`/parts/at-risk`) | Parts projected to run out within the horizon (7-90 days, default 14), most urgent first, with the numbers behind the projection | `GET /rest-api/parts/at-risk` |
| Supersessions (`/supersessions`) | Which parts replace which, as stored: start date, type and old:new ratio, grouped into trees | `GET /rest-api/supersessions` |

On hand is the stock in the warehouse now (negative means a backorder); on order is stock ordered from the supplier that
has not arrived yet. The terms are in [docs/context.md](docs/context.md), the tables in [docs/database.md](docs/database.md).
The demo database holds 76 invented parts, 90 days of demand history and a few supersessions. Use
`./scripts/psql.sh` to query it without a local psql client.

## Prerequisites

- **Docker 24+ with Compose v2** (`docker compose version`). This is all you need to run everything in Docker.
- Only when running outside Docker (dev mode, tests):
  - **JDK 17**
  - **Node.js 24 LTS** (Node 22.15+ works) and **Yarn classic 1.22** (`npm install -g yarn`)

A ready-made dev container (`.devcontainer/`, also used by GitHub Codespaces) has all of this installed.

## Run everything in Docker

```bash
./scripts/up.sh        # builds images if needed, starts postgres, backend, frontend and waits until healthy
```

- App: http://localhost:3000 (opens the parts list; the Supersessions page shows which parts replace which)
- API: http://localhost:8080/rest-api/parts
- API docs: http://localhost:8080/swagger-ui.html
- Health: http://localhost:8080/actuator/health

Stop with `./scripts/down.sh`. Configuration comes from `.env` if present, otherwise from the local-only defaults
in `.env.example` (copy it to `.env` to change ports or credentials).

## Run in dev mode

Database in Docker, backend and frontend on the host with hot reload:

```bash
./scripts/up.sh --db-only            # PostgreSQL on 127.0.0.1:5432
cd backend && ./gradlew bootRun      # backend on :8080
cd frontend && yarn install --frozen-lockfile && yarn dev:server   # frontend on :3000, proxies /rest-api to :8080
```

## Tests and quality gates

| What | Command |
|---|---|
| Backend: detekt, unit and integration tests (needs Docker for Testcontainers) | `./scripts/test-backend.sh` |
| Frontend: ESLint, Stylelint, type check, Jest | `./scripts/test-frontend.sh` |
| End-to-end (Playwright, starts the Docker stack if it is not running) | `./scripts/e2e.sh` |
| All gates, including the production frontend build | `./scripts/check.sh` |

Inside the modules:

```bash
cd backend && ./gradlew detekt test          # JaCoCo XML: build/reports/jacoco/test/jacocoTestReport.xml
cd frontend && yarn eslint && yarn stylelint && yarn build:types && yarn test && yarn prd:build
cd e2e && yarn test                          # expects the app on http://localhost:3000
```

## Reset the database

```bash
./scripts/reset-db.sh
```

Drops and recreates the schema and restarts the backend so Flyway applies the migrations and the demo seed again.
Seed dates are relative to today, so a reset always gives a fresh 90-day history.

## Scripts

| Script | Purpose |
|---|---|
| `scripts/up.sh [--db-only]` | Start the stack (or only the database) and wait until healthy |
| `scripts/down.sh` | Stop the stack (data volume is kept) |
| `scripts/reset-db.sh` | Recreate the database with fresh seed data |
| `scripts/psql.sh [-c "sql" \| -f file]` | Open psql inside the database container; no local psql needed |
| `scripts/test-backend.sh` | detekt and backend tests |
| `scripts/test-frontend.sh` | Frontend lint, type check and tests |
| `scripts/e2e.sh` | Playwright tests against the running stack |
| `scripts/check.sh` | Every quality gate; run before declaring work done |

## Dependencies

- Backend: versions pinned in `backend/build.gradle`, locked in `backend/gradle.lockfile`.
  Update with `cd backend && ./gradlew dependencies --write-locks`.
- Frontend and e2e: `yarn.lock` committed; install with `yarn install --frozen-lockfile`.
