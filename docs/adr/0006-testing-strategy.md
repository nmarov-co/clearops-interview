# 0006: Testing strategy

- Status: Accepted

## Context

Tests must be fast enough to run on every change and realistic enough to catch SQL and wiring errors.

## Decision

- **Backend unit tests**: services with MockK (`mockk`, `every`, `verify`), no Spring context.
- **Backend integration tests**: controllers through MockMvc against PostgreSQL in Testcontainers. They extend
  `AbstractRestTest`, which shares one container per test run, and create data with `TestDataGenerator`.
  `@MockkBean` (springmockk) replaces beans when needed.
- **Frontend unit tests**: Jest + React Testing Library + jest-dom. HTTP is mocked with jest-mock-axios.
  Components are rendered with `wrapComponentInContext`.
- **End-to-end**: Playwright against the running stack (`./scripts/e2e.sh`), a small number of journey tests.
- Quality gates: detekt (with the ktlint wrapper), JaCoCo XML coverage, ESLint, Stylelint, TypeScript type check.
- `./scripts/check.sh` runs all gates; it must pass before work is considered done.

## Consequences

- Integration tests need a running Docker daemon.
- Contract (Pact) tests are out of scope for this service.
