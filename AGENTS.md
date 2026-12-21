# AGENTS.md

Single source of truth for AI coding agents working in this repository. Module-specific rules live in
[backend/AGENTS.md](backend/AGENTS.md) and [frontend/AGENTS.md](frontend/AGENTS.md); read the one for the module you change.

## Project overview

Parts Planner is a small dealer parts planning service. A planner browses parts, their stock (on-hand, on-order),
their daily demand history, the parts expected to run out within a chosen horizon (At risk page) and which parts have
been replaced by newer ones (supersessions, shown as trees on the Supersessions page). Domain terms are defined in [docs/context.md](docs/context.md), the tables in [docs/database.md](docs/database.md). Architecture
decisions are in [docs/adr/](docs/adr/). Open work items are in [docs/tasks/](docs/tasks/).

## Stack

| Area | Technology |
|---|---|
| Backend | Kotlin 2, JDK 17, Spring Boot 3.5, Spring Data JPA, PostgreSQL 16, Flyway, springdoc OpenAPI |
| Backend build and quality | Gradle 9 (Groovy DSL, wrapper, dependency locking), detekt with the ktlint wrapper, JaCoCo |
| Backend tests | JUnit 5, MockK + springmockk, MockMvc, Testcontainers PostgreSQL |
| Frontend | React 18, TypeScript, MobX 6 + mobx-react, React Router v5 + history, Axios, Less CSS modules |
| Frontend build and quality | webpack 5 + Babel, ESLint, Stylelint, Yarn classic |
| Frontend tests | Jest, React Testing Library, jest-dom, jest-mock-axios |
| End-to-end | Playwright (TypeScript) in `e2e/` |
| Runtime | Docker Compose: postgres, backend, frontend (nginx) |

## Architecture

```
browser ── frontend (nginx :3000, or webpack-dev-server :3000 in dev mode)
              │  /rest-api/* proxied
              ▼
           backend (Spring Boot :8080)
              Controller → Service → Repository
              ▼
           PostgreSQL (:5432, schema managed by Flyway)
```

- Backend package root: `dev.sandbox.partsplanner`
  - `common/` response envelopes (`DataResponse`, `PagedResponse`), error handling, auditing base entity
  - `config/` Spring configuration
  - `part/` the parts feature: entities, repositories, services, controllers, DTOs, and `GET /rest-api/parts/at-risk`,
    which projects stock into the future and lists the parts expected to run out within the horizon (ADR 0013)
  - `supersession/` which part replaces which: `Supersession` entity, `SupersessionResolver`, `SupersessionService`,
    and `GET /rest-api/supersessions`, which lists the stored links as they are (no resolver involved)
- Frontend source root: `frontend/src/` with `common/`, `components/`, `config/`, `hooks/`, `routes/`, `stores/`, `styles/`
- Database migrations: `backend/src/main/resources/db/migration/` (schema) and `db/seed/` (demo data)

## Commands

Prefer the scripts; they run from the repository root.

| Goal | Command |
|---|---|
| Start everything in Docker | `./scripts/up.sh` |
| Start only the database (dev mode) | `./scripts/up.sh --db-only` |
| Stop everything | `./scripts/down.sh` |
| Reset the database to the seed state | `./scripts/reset-db.sh` |
| Run SQL against the local database (no local psql needed) | `./scripts/psql.sh -c "select ..."` |
| Backend tests and detekt | `./scripts/test-backend.sh` |
| Frontend lint, types and tests | `./scripts/test-frontend.sh` |
| End-to-end tests (starts the stack if needed) | `./scripts/e2e.sh` |
| Every quality gate | `./scripts/check.sh` |
| Backend dev server | `cd backend && ./gradlew bootRun` |
| Frontend dev server | `cd frontend && yarn dev:server` |

API docs while the backend runs: http://localhost:8080/swagger-ui.html

## Backend guidelines (summary, details in backend/AGENTS.md)

- Idiomatic Kotlin: `val` over `var`, no `!!`, constructor injection only, `-Xjsr305=strict` is on.
- Layering: Controller → Service → Repository. Controllers hold no business logic; repositories hold no business rules.
- REST endpoints live under `/rest-api/`. Single items return `DataResponse<T>`, collections return `PagedResponse<T>`.
  Errors use the shared `ErrorResponse` produced by `GlobalExceptionHandler`.
- Entities carry audit fields `createdAt`, `updatedAt`, `createdBy`, `updatedBy`.
- SQL uses bind parameters only, never string concatenation of values (ADR 0004).
- Never edit an applied Flyway migration; add a new `V<n>__<description>.sql` instead.

## Frontend guidelines (summary, details in frontend/AGENTS.md)

- Class-based MobX stores in `src/stores/`, one interface per store, singletons exported from `src/stores/index.ts`,
  consumed through `StoreContext` with `useContext`.
- Function components typed `React.FC`, `displayName` set, exported as `observer(Component)` (or `memo` when no store is read).
- Callbacks passed as props use `useCallback` with JSDoc and an explicit return type; object props use `useMemo`.
- Every file starts with a JSDoc block. No `any`. All user-visible text goes through `t` or `tt`.
- Styles are Less CSS modules; shared constants come from `src/styles/all.less`.
- Interactive elements carry stable `data-testid` attributes. Changing them breaks e2e tests.
- Formatting: tabs (size 4), single quotes, semicolons, no trailing commas, print width about 120.

## Testing guidelines

- Every behavior change comes with tests at the right level: service unit tests (MockK) for rules,
  controller tests (MockMvc + Testcontainers) for the HTTP contract, Jest tests for stores and components,
  Playwright for user journeys that cross the stack.
- Backend integration tests extend `AbstractRestTest` and create their own data with `TestDataGenerator`.
  They do not rely on the demo seed data.
- Frontend tests use `wrapComponentInContext`, `mockAxios`, `waitFor` and `runInAction` (see frontend/AGENTS.md).

## Agent rules

1. Do not introduce new frameworks or libraries when the existing stack covers the need. If a new dependency is
   unavoidable, explain why and lock it (`./gradlew dependencies --write-locks`, `yarn.lock`).
2. Follow the existing structure and naming. Look at a neighboring file before creating a new one.
3. Update or add tests whenever behavior changes.
4. Never edit an applied Flyway migration.
5. Work in small steps and verify each one. Run `./scripts/check.sh` before declaring work done and report its result honestly.
6. Never commit secrets, tokens or credentials. Never read `.env` files. Use only synthetic data.
7. Stay inside this repository. Do not modify files outside it or global tool configuration.
8. Keep docs in sync: update README, this file, ADRs or `docs/context.md` when you change behavior or conventions.
