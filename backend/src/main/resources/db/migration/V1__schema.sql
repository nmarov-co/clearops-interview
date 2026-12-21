CREATE TABLE part (
    id          BIGSERIAL    PRIMARY KEY,
    sku         VARCHAR(32)  NOT NULL,
    name        VARCHAR(200) NOT NULL,
    category    VARCHAR(50)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    created_by  VARCHAR(100) NOT NULL,
    updated_by  VARCHAR(100) NOT NULL,
    CONSTRAINT uq_part_sku UNIQUE (sku)
);

CREATE INDEX idx_part_category ON part (category);

CREATE TABLE stock_level (
    part_id       BIGINT      PRIMARY KEY REFERENCES part (id) ON DELETE CASCADE,
    on_hand       INTEGER     NOT NULL,
    on_order      INTEGER     NOT NULL DEFAULT 0,
    on_order_eta  DATE,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_stock_level_on_order CHECK (on_order >= 0)
);

CREATE TABLE daily_demand (
    part_id   BIGINT  NOT NULL REFERENCES part (id) ON DELETE CASCADE,
    day       DATE    NOT NULL,
    quantity  INTEGER NOT NULL,
    PRIMARY KEY (part_id, day),
    CONSTRAINT ck_daily_demand_quantity CHECK (quantity > 0)
);
