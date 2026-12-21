# 0003: Flyway migrations and seed data

- Status: Accepted

## Context

The schema must be reproducible on every machine and in CI. Developers and reviewers need realistic demo data
that does not go stale.

## Decision

- Flyway owns the schema. Migrations live in `backend/src/main/resources/db/migration/` and are named
  `V<n>__<description>.sql`.
- An applied migration is never edited. Every change is a new migration with the next version number.
- Demo data lives in `db/seed/` (`V2__seed.sql` for parts, stock and demand, `V4__seed_supersessions.sql` for supersessions). It is generated in SQL (`generate_series`), is deterministic, and uses
  dates relative to `current_date` so it is always fresh after a reset.
- The application loads both locations. Integration tests load only `db/migration` and create their own data.
- `./scripts/reset-db.sh` drops and recreates the schema so the seed is reapplied with current dates.

## Consequences

- New migrations must use version 5 or higher; versions are global across both locations (1 and 3 are schema, 2 and 4 are seed).
- Tests are independent of the demo data and of the current date.
- Seed dates shift every day, so screenshots and exact numbers change over time.
