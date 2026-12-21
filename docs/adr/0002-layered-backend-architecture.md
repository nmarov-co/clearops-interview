# 0002: Layered backend architecture

- Status: Accepted

## Context

The backend is a small CRUD-and-query service. It needs a structure that is easy to navigate and to test.

## Decision

Use three layers per feature package (for example `part/`):

- **Controller**: HTTP mapping, request validation, response envelopes. No business rules.
- **Service**: business rules and orchestration, transaction boundaries. Returns DTOs.
- **Repository**: data access through Spring Data JPA; custom queries in `*RepositoryImpl` classes.

Cross-cutting code lives in `common/` (response envelopes, error handling, auditing) and `config/`.
Dependencies point downwards only. Constructor injection only.

## Consequences

- Services are unit-testable with MockK without a Spring context.
- Controllers are tested through MockMvc against a real database (ADR 0006).
- Features are grouped by package, so a new feature gets its own package or extends an existing one.
