# Domain context

Parts Planner supports the parts department of an equipment dealer. Dealers sell and service machines and keep
a stock of spare parts (filters, belts, bearings, seals, lighting) so that repairs are not delayed. Ordering
too little means waiting customers; ordering too much ties up cash and shelf space. The planner's job is to keep
that balance.

The application is a single-dealer view: all parts belong to one dealer, and there is no login.

## Glossary

| Term | Meaning |
|---|---|
| **Dealer** | A business that sells and services equipment and keeps its own parts stock. |
| **Planner** | The dealer employee who decides what to reorder and when. The main user of this application. |
| **Part** | A spare part the dealer stocks. Identified by an internal id and by its SKU. |
| **SKU** | Stock keeping unit: the unique, human-readable code of a part (for example `FLT-1001`). |
| **Category** | A coarse grouping of parts: filters, belts, bearings, seals, lighting. |
| **On-hand** | Units physically in stock right now. It can be negative when the dealer has promised more units than it holds (a backorder). |
| **On-order** | Units already ordered from the supplier but not yet received. |
| **On-order ETA** | The expected arrival date of the on-order quantity. Empty when no order is open or the supplier gave no date. |
| **Demand** | Units of a part that left the stock on a given day (sold or used in a repair). Stored per part and day; a day without demand has no row. |
| **Stockout** | The situation in which a part is needed but none is available. |
| **Supersession** | A record saying that a part (the *old* part) is replaced by another part (the *new* part) from a *start date* on. Quantities give the ratio: *old quantity* units of the old part are replaced by *new quantity* units of the new part, so 2 old : 1 new means one old unit corresponds to half a new unit. |
| **Supersession type** | `REPLACEMENT`: the new part takes over; stock, demand and open orders of the old part belong to the new part. `INFORMATIONAL`: a link for information only, it never changes anything. |
| **Successor** | The part that currently replaces a superseded part, at the end of its chain of replacements. |

### Supersession rules

- A supersession applies from its start date. Before that date it is ignored.
- A part can be replaced more than once over time. The replacement with the latest start date (that has started) applies.
- Replacements can form chains (A is replaced by B, B by C). The last part of the chain is the successor and the
  quantity ratios multiply along the chain.
- Loops (A replaced by B and B replaced by A) are data errors. They must not break anything; parts in a loop are
  treated as not superseded.

## Data model

A diagram, column descriptions and example queries are in [database.md](database.md).

```
part (id, sku, name, category, audit fields)
 ├── stock_level (part_id, on_hand, on_order, on_order_eta, updated_at)   one row per part
 ├── daily_demand (part_id, day, quantity)                               zero or one row per part and day
 └── supersession (old_part_id, new_part_id, start_date, type,           zero or more rows per part
                   old_quantity, new_quantity)
```

The local database is seeded with synthetic demo data: 76 invented parts, 90 days of demand history that
ends yesterday, and a few supersessions between parts. All dates are relative to the current date, so the data
never goes stale. Names and SKUs are fictional.
