# STORY-001: Planners see parts at risk of stockout

## User story

As a dealer parts planner, I want to see which parts are likely to run out in the next days, so that I can order them
before the dealer has to turn customers away.

## Context

Planners find out too late that a part is about to run out. Parts get replaced by newer parts over time (supersessions, see
the glossary and the rules in [docs/context.md](../context.md)): the stock, demand and open orders of a replaced part belong
to its successor. Ask the product owner what the product should do. State every assumption you make.

## Acceptance criteria

Work through these in order. Each one is useful on its own, so stop where your time runs out and say what is left.

1. **API.** An endpoint returns the parts at risk of stockout in the next 14 days, most urgent first. The planner can change
   the number of days (the horizon). Look at every part on its own.
2. **Page.** A page reachable from the existing navigation shows the list, lets the planner change the horizon, and has
   loading, error and empty states. It follows [frontend/AGENTS.md](../../frontend/AGENTS.md).
3. **Replaced parts.** The result respects supersessions. Decide with the product owner how replaced parts appear in the list
   and what the planner needs to see. The repository already contains code that works with supersessions: you can build on
   it or change it. Say what you relied on and how you checked that it is right.

## Definition of Done

- New behavior is covered by tests at the right level (see [AGENTS.md](../../AGENTS.md)).
- The result runs on the demo data without an error, and you can say which results you checked by hand.
- `./scripts/check.sh` passes.
- Documentation is updated.
- CI runs all test suites, including e2e.
