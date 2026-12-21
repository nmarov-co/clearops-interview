# 0012: Supersession resolution

- Status: Accepted

## Context

Parts are replaced by newer parts over time. Stock, demand and orders of a replaced part belong to its successor, so
features that look at stock or demand need to know the successor of every part. The number of supersessions per
dealer is small (hundreds to a few thousand rows).

## Decision

- Supersessions are stored as rows (`supersession` table) with a start date, a type and a quantity ratio.
- `SupersessionResolver` is a pure class that turns the list of supersessions and a date into a map from each
  superseded part to its final successor and the cumulative quantity multiplier. The rules are in `docs/context.md`.
- `SupersessionService` loads all supersessions and resolves them for today (application clock) on every call.
  Features use the service and do not follow chains themselves.
- `GET /rest-api/supersessions` returns the stored links with both SKUs, ordered by old SKU, start date and id. It does not
  filter by start date and does not use the resolver, so planners see the data as it is, including future links and loops.
  The frontend groups the links into trees on the Supersessions page.
- No caching for now. Revisit if the table grows by orders of magnitude or if resolution shows up in profiles.

## Consequences

- One place owns the supersession rules, and it is unit-testable without a database.
- Every call reads the whole table. This is fine for the expected size and keeps results always current.
