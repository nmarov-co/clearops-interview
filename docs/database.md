# Database

PostgreSQL 16, schema managed by Flyway (`backend/src/main/resources/db/migration/`), demo data in
`backend/src/main/resources/db/seed/`. Four tables, all keyed by the part.

```mermaid
erDiagram
    part ||--o| stock_level : "one row per part"
    part ||--o{ daily_demand : "one row per part and day with demand"
    part ||--o{ supersession : "old_part_id: replaced by"
    part ||--o{ supersession : "new_part_id: replaces"

    part {
        bigint id PK
        varchar sku UK "human-readable code, e.g. FLT-1014"
        varchar name
        varchar category "filters, belts, bearings, seals, lighting"
    }
    stock_level {
        bigint part_id PK, FK
        int on_hand "units in the warehouse now; can be negative"
        int on_order "units ordered, not yet received; 0 or more"
        date on_order_eta "expected arrival of on_order; NULL = unknown"
        timestamptz updated_at
    }
    daily_demand {
        bigint part_id PK, FK
        date day PK
        int quantity "units that left the stock that day; always above 0"
    }
    supersession {
        bigint id PK
        bigint old_part_id FK
        bigint new_part_id FK
        date start_date "applies from this day on"
        varchar type "REPLACEMENT or INFORMATIONAL"
        int old_quantity "old_quantity old units ..."
        int new_quantity "... are replaced by new_quantity new units"
    }
```

Every table also has audit columns (`created_at`, `updated_at`, and on `part` and `supersession` `created_by`, `updated_by`).
`flyway_schema_history` belongs to Flyway; ignore it.

## What the columns mean

| Column | Meaning |
|---|---|
| `stock_level.on_hand` | Units physically in stock right now. **Negative** when the dealer has promised more units than it holds (a backorder): customers are waiting for units that have not arrived yet. |
| `stock_level.on_order` | Units already ordered from the supplier but not received yet. They are not in the warehouse, so they are not part of `on_hand`. |
| `stock_level.on_order_eta` | When the supplier expects to deliver `on_order`. `NULL` when nothing is on order or the supplier gave no date. A date in the past means the delivery is due or late. |
| `daily_demand` | One row per part and day on which units were sold or used. **A day without a row means no demand that day.** The history ends yesterday. |
| `supersession` | A link from an old part to a new part from `start_date` on. 2 old : 1 new means one old unit corresponds to half a new unit. `INFORMATIONAL` links never change stock, demand or orders. |

The rules for supersessions (start dates, chains, loops) are in [context.md](context.md).

Seed dates are relative to the day the database was created. `./scripts/reset-db.sh` recreates the data with fresh dates.

## Where to see the data without SQL

- Parts page: SKU, name, category, on hand, on order. Click a SKU to open the part.
- Part page: on hand, on order, on-order ETA, and the daily demand of the last 30 days.
- Supersessions page: all stored links as trees, with start date, type and ratio.
- API: http://localhost:8080/swagger-ui.html

## Run SQL without a local psql client

`psql` is inside the PostgreSQL container, so you only need Docker and the stack from `./scripts/up.sh`:

```bash
./scripts/psql.sh                                         # interactive session, quit with \q
./scripts/psql.sh -c "select sku, on_hand, on_order, on_order_eta from stock_level join part on part.id = part_id limit 5"
./scripts/psql.sh -f my-query.sql                         # run a SQL file
```

Inside the interactive session: `\dt` lists tables, `\d stock_level` describes one, `\x` toggles vertical output.

You can also connect a GUI client (DBeaver, IntelliJ, VS Code extensions) to `127.0.0.1:5432`. The database, user and
password are the local-only values in `docker-compose.yml` (or in your `.env`).

Look, do not change: the application owns the schema. To get the seed data back, run `./scripts/reset-db.sh`.

## Example queries

```sql
-- Stock of one part, by SKU
select p.sku, s.on_hand, s.on_order, s.on_order_eta
from part p left join stock_level s on s.part_id = p.id
where p.sku = 'FLT-1014';

-- Demand days of one part, newest first
select d.day, d.quantity
from daily_demand d join part p on p.id = d.part_id
where p.sku = 'FLT-1014'
order by d.day desc;

-- All supersession links with SKUs
select o.sku as old_sku, n.sku as new_sku, s.start_date, s.type, s.old_quantity, s.new_quantity
from supersession s
join part o on o.id = s.old_part_id
join part n on n.id = s.new_part_id
order by o.sku, s.start_date;
```
