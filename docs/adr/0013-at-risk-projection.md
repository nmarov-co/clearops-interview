# 0013: At-risk parts projection

- Status: Accepted

## Context

Planners need to know which parts are expected to run out within a horizon they choose, so they can order before the
dealer has to turn customers away. Stock, on-order and demand live in separate tables, and a replaced part's quantities
belong to its successor (ADR 0012). The projection has to be a simple, explainable rule, not a forecast.

## Decision

- `GET /rest-api/parts/at-risk` lists the parts projected to run out within the requested horizon, most urgent first,
  wrapped in the `PagedResponse` envelope (ADR 0005). The horizon is the `days` parameter: default 14, allowed range
  1-90, validated on the controller.
- Demand is estimated from the last 30 days before today; a day without a demand row counts as zero. The average daily
  demand is that total divided by 30. The window is fixed, not configurable per request.
- The projection walks the horizon day by day: on-order units arrive on their ETA and count as stock from that day,
  before that day's demand. On-order units without an arrival date are shown but never delay the projection, so they
  never reduce urgency. A part whose stock is at or below zero today is at risk with 0 days remaining.
- Supersession rules apply (ADR 0012): the on hand, on order and demand of a replaced part are multiplied by the
  replacement ratio and rolled into its successor, and only the successor appears in the result. A replaced part is
  never listed on its own, so a group's quantities are never split across two rows.
- Quantities are exposed as decimals and never rounded, because supersession ratios can merge fractional units.
- The earliest dated arrival across a part's supersession group is its on-order ETA; it is null when no on-order units
  are dated.
- Results are ordered by days remaining, then SKU. The paging sort is ignored because the order is fixed by urgency.
- The At-risk page (`/parts/at-risk`) offers the horizon as a selector (7, 14, 30, 60, 90 days) and the store always
  requests the first page with the maximum size, so the list never paginates silently.

## Consequences

- One place owns the projection rules (`AtRiskService`), and it is unit-testable without a database.
- Planners see the successor's totals, so a replaced part's stock is never missed and the old SKU does not clutter the
  list.
- The whole parts, stock and demand tables are read per call. This is fine for the expected size and keeps results
  always current; revisit if the tables grow by orders of magnitude.