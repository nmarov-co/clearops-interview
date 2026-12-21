-- Synthetic demo data for supersessions. All names and SKUs are invented.
-- Deterministic and relative to current_date, like V2. Adds 16 parts in 7 small families and links them.
-- Demand of a superseded part ends around its start date; the successor's demand starts after it.

CREATE TEMPORARY TABLE seed_profile (
    seq             INTEGER      NOT NULL,
    sku             VARCHAR(32)  NOT NULL,
    name            VARCHAR(200) NOT NULL,
    category        VARCHAR(50)  NOT NULL,
    base_qty        INTEGER      NOT NULL,
    every_nth_day   INTEGER      NOT NULL,
    first_day_ago   INTEGER      NOT NULL,
    last_day_ago    INTEGER      NOT NULL,
    on_hand         INTEGER      NOT NULL,
    on_order        INTEGER      NOT NULL,
    eta_in_days     INTEGER
);

INSERT INTO seed_profile VALUES
    (61, 'FLT-2101', 'Fuel filter cartridge, legacy'      , 'filters' , 4, 1, 12, 90,   5,  10, 5),
    (62, 'FLT-2102', 'Fuel filter cartridge'              , 'filters' , 4, 1, 1, 11,  25,   0, NULL),
    (63, 'FLT-2201', 'Hydraulic filter kit, 2018 design'  , 'filters' , 2, 1, 61, 90,   8,   0, NULL),
    (64, 'FLT-2202', 'Hydraulic filter kit, 2021 design'  , 'filters' , 1, 1, 16, 60,   4,   0, NULL),
    (65, 'FLT-2203', 'Hydraulic filter kit'               , 'filters' , 3, 1,  1, 15,   5,   0, NULL),
    (66, 'SEL-2301', 'Shaft seal pair 45x62, legacy'      , 'seals'   , 4, 1, 11, 90,  60,   0, NULL),
    (67, 'SEL-2302', 'Shaft seal 45x62 sealed unit'       , 'seals'   , 2, 1,  1, 10,   5,   0, NULL),
    (68, 'BLT-2401', 'Drive belt 10x900 type A'           , 'belts'   , 2, 1,  1, 90,   4,   0, NULL),
    (69, 'BLT-2402', 'Drive belt 10x900 type B'           , 'belts'   , 2, 1,  1, 90,   4,   0, NULL),
    (70, 'BLT-2501', 'Fan belt, legacy'                   , 'belts'   , 3, 1, 21, 90,  12,   0, NULL),
    (71, 'BLT-2502', 'Fan belt, variant A'                , 'belts'   , 1, 1,  1, 20,  30,   0, NULL),
    (72, 'BLT-2503', 'Fan belt, variant B'                , 'belts'   , 2, 1,  1, 20,   8,   0, NULL),
    (73, 'LGT-2601', 'LED work lamp, legacy'              , 'lighting', 2, 1,  1, 90,  18,   0, NULL),
    (74, 'LGT-2602', 'LED work lamp, new model'           , 'lighting', 0, 1,  1, 90,  40,   0, NULL),
    (75, 'BRG-2701', 'Taper roller bearing 30205, standard', 'bearings', 2, 1,  1, 90,   6,   0, NULL),
    (76, 'BRG-2702', 'Taper roller bearing 30205, premium', 'bearings', 1, 1,  1, 90,  60,   0, NULL);

INSERT INTO part (sku, name, category, created_by, updated_by)
SELECT sku, name, category, 'seed', 'seed'
FROM seed_profile
ORDER BY seq;

INSERT INTO stock_level (part_id, on_hand, on_order, on_order_eta, updated_at)
SELECT p.id, s.on_hand, s.on_order, current_date + s.eta_in_days, now()
FROM seed_profile s
JOIN part p ON p.sku = s.sku;

INSERT INTO daily_demand (part_id, day, quantity)
SELECT p.id, current_date - g.days_ago, greatest(1, s.base_qty + ((g.days_ago * 7 + s.seq) % 3) - 1)
FROM seed_profile s
JOIN part p ON p.sku = s.sku
CROSS JOIN generate_series(1, 90) AS g(days_ago)
WHERE s.base_qty > 0
  AND g.days_ago % s.every_nth_day = 0
  AND g.days_ago BETWEEN s.first_day_ago AND s.last_day_ago;

DROP TABLE seed_profile;

CREATE TEMPORARY TABLE seed_supersession (
    old_sku       VARCHAR(32) NOT NULL,
    new_sku       VARCHAR(32) NOT NULL,
    start_in_days INTEGER     NOT NULL,
    type          VARCHAR(30) NOT NULL,
    old_quantity  INTEGER     NOT NULL,
    new_quantity  INTEGER     NOT NULL
);

INSERT INTO seed_supersession VALUES
    -- Simple replacement, one for one
    ('FLT-2101', 'FLT-2102', -11, 'REPLACEMENT',   1, 1),
    -- Chain of two replacements: 1 old unit becomes 2, then 1 of those becomes 3
    ('FLT-2201', 'FLT-2202', -60, 'REPLACEMENT',   1, 2),
    ('FLT-2202', 'FLT-2203', -15, 'REPLACEMENT',   1, 3),
    -- Two old units are replaced by one new unit
    ('SEL-2301', 'SEL-2302', -10, 'REPLACEMENT',   2, 1),
    -- Data error: two parts replace each other
    ('BLT-2401', 'BLT-2402', -120, 'REPLACEMENT',  1, 1),
    ('BLT-2402', 'BLT-2401', -30, 'REPLACEMENT',   1, 1),
    -- A part replaced twice over time
    ('BLT-2501', 'BLT-2502', -150, 'REPLACEMENT',  1, 1),
    ('BLT-2501', 'BLT-2503', -20, 'REPLACEMENT',   1, 1),
    -- Replacement that starts in the future
    ('LGT-2601', 'LGT-2602', 5, 'REPLACEMENT',     1, 1),
    -- Link for information only
    ('BRG-2701', 'BRG-2702', -100, 'INFORMATIONAL', 1, 1);

INSERT INTO supersession (old_part_id, new_part_id, start_date, type, old_quantity, new_quantity, created_by, updated_by)
SELECT o.id, n.id, current_date + s.start_in_days, s.type, s.old_quantity, s.new_quantity, 'seed', 'seed'
FROM seed_supersession s
JOIN part o ON o.sku = s.old_sku
JOIN part n ON n.sku = s.new_sku;

DROP TABLE seed_supersession;
