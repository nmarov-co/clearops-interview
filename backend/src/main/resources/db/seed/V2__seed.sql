-- Synthetic demo data. All names and SKUs are invented.
-- Deterministic: no random values. Dates are relative to current_date, so a reset always yields
-- 90 days of demand history ending yesterday.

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
    ( 1, 'FLT-1007', 'Oil filter element'          , 'filters' , 2, 1,  1, 90,  240,   0, NULL),
    ( 2, 'FLT-1014', 'Air filter primary'          , 'filters' , 5, 1,  1, 90,   12,   0, NULL),
    ( 3, 'FLT-1021', 'Air filter safety'           , 'filters' , 3, 1,  1, 90,   42,   0, NULL),
    ( 4, 'FLT-1028', 'Fuel filter cartridge'       , 'filters' , 0, 1,  1, 90,   18,   0, NULL),
    ( 5, 'FLT-1035', 'Fuel water separator'        , 'filters' , 4, 3,  1, 90,   25,   0, NULL),
    ( 6, 'FLT-1042', 'Hydraulic return filter'     , 'filters' , 3, 1,  1, 90,  180,   0, NULL),
    ( 7, 'FLT-1049', 'Hydraulic suction strainer'  , 'filters' , 4, 1,  1, 90,    6,  90, 5),
    ( 8, 'FLT-1056', 'Cabin air filter'            , 'filters' , 2, 1,  1, 90,   -6,   0, NULL),
    ( 9, 'FLT-1063', 'Transmission filter'         , 'filters' , 2, 1,  1, 90,  160,   0, NULL),
    (10, 'FLT-1070', 'Coolant filter'              , 'filters' , 3, 1,  1, 90,   30,  40, 30),
    (11, 'FLT-1077', 'Breather filter'             , 'filters' , 0, 1,  1, 90,    0,   0, NULL),
    (12, 'FLT-1084', 'Pilot line filter'           , 'filters' , 1, 1,  1, 90,  210,   0, NULL),
    (13, 'BLT-1091', 'V-belt 13x1000'              , 'belts'   , 1, 1,  1, 90,  300,   0, NULL),
    (14, 'BLT-1098', 'V-belt 13x1250'              , 'belts'   , 6, 1,  1, 90,   15,   0, NULL),
    (15, 'BLT-1105', 'Poly-V belt 6PK1200'         , 'belts'   , 2, 5,  1, 90,    9,   0, NULL),
    (16, 'BLT-1112', 'Poly-V belt 8PK1500'         , 'belts'   , 2, 1,  1, 90,  200,   0, NULL),
    (17, 'BLT-1119', 'Fan drive belt'              , 'belts'   , 0, 1,  1, 90,    7,   0, NULL),
    (18, 'BLT-1126', 'Alternator belt'             , 'belts'   , 1, 1, 35, 90,    3,   0, NULL),
    (19, 'BLT-1133', 'Timing belt 120T'            , 'belts'   , 3, 1,  1, 90,  -12,  20, 9),
    (20, 'BLT-1140', 'Variator belt wide'          , 'belts'   , 2, 1,  1, 90,  150,   0, NULL),
    (21, 'BLT-1147', 'Header drive belt'           , 'belts'   , 2, 1,  1, 90,   26,   0, NULL),
    (22, 'BLT-1154', 'Feeder belt short'           , 'belts'   , 5, 1,  1, 90,   20,   0, NULL),
    (23, 'BLT-1161', 'Banded belt 3HB'             , 'belts'   , 2, 1,  1, 90,  220,   0, NULL),
    (24, 'BLT-1168', 'Cogged belt AX45'            , 'belts'   , 1, 2,  1, 90,   40,   0, NULL),
    (25, 'BRG-1175', 'Ball bearing 6204'           , 'bearings', 2, 1,  1, 90,  260,   0, NULL),
    (26, 'BRG-1182', 'Ball bearing 6206'           , 'bearings', 4, 1,  1, 90,    8,   0, NULL),
    (27, 'BRG-1189', 'Taper roller bearing 30205'  , 'bearings', 3, 4,  1, 90,   10,   0, NULL),
    (28, 'BRG-1196', 'Taper roller bearing 32208'  , 'bearings', 0, 1,  1, 90,   25,   0, NULL),
    (29, 'BRG-1203', 'Needle bearing NK20'         , 'bearings', 2, 1,  1, 90,   20,  10, 6),
    (30, 'BRG-1210', 'Pillow block UCP205'         , 'bearings', 2, 1,  1, 90,  190,   0, NULL),
    (31, 'BRG-1217', 'Flange bearing UCF206'       , 'bearings', 5, 1,  1, 28,   30,   0, NULL),
    (32, 'BRG-1224', 'Spherical roller 22210'      , 'bearings', 3, 1,  1, 90,   -3,   0, NULL),
    (33, 'BRG-1231', 'Thrust bearing 51105'        , 'bearings', 1, 1,  1, 90,  175,   0, NULL),
    (34, 'BRG-1238', 'Wheel hub bearing kit'       , 'bearings', 2, 2,  1, 90,   14,   0, NULL),
    (35, 'BRG-1245', 'Idler pulley bearing'        , 'bearings', 1, 1,  1, 90,   60,   0, NULL),
    (36, 'BRG-1252', 'Track roller bearing'        , 'bearings', 3, 1,  1, 90,   10,  50, NULL),
    (37, 'SEL-1259', 'Shaft seal 35x52x7'          , 'seals'   , 2, 1,  1, 90,  230,   0, NULL),
    (38, 'SEL-1266', 'Shaft seal 45x62x8'          , 'seals'   , 7, 1,  1, 90,   25,   0, NULL),
    (39, 'SEL-1273', 'O-ring kit metric'           , 'seals'   , 0, 1,  1, 90,   40,   0, NULL),
    (40, 'SEL-1280', 'Cylinder seal kit 60'        , 'seals'   , 2, 7,  1, 90,    4,   0, NULL),
    (41, 'SEL-1287', 'Cylinder seal kit 80'        , 'seals'   , 3, 1,  1, 90,   90,   0, NULL),
    (42, 'SEL-1294', 'Valve cover gasket'          , 'seals'   , 2, 1,  1, 90,  165,   0, NULL),
    (43, 'SEL-1301', 'Head gasket set'             , 'seals'   , 4, 1,  1, 90,   10,  60, 12),
    (44, 'SEL-1308', 'Hub seal 90x110'             , 'seals'   , 2, 1,  1, 90,   35,   0, NULL),
    (45, 'SEL-1315', 'Pump shaft seal'             , 'seals'   , 1, 3,  1, 90,   12,   0, NULL),
    (46, 'SEL-1322', 'Swivel joint seal kit'       , 'seals'   , 3, 1,  1, 90,  205,   0, NULL),
    (47, 'SEL-1329', 'Dust wiper 40'               , 'seals'   , 2, 1,  1, 90,   22,   0, NULL),
    (48, 'SEL-1336', 'Hydraulic cap seal'          , 'seals'   , 3, 1,  1, 90,   70,   0, NULL),
    (49, 'LGT-1343', 'LED work lamp round'         , 'lighting', 1, 1,  1, 90,  140,   0, NULL),
    (50, 'LGT-1350', 'LED work lamp square'        , 'lighting', 4, 1,  1, 90,   15,   0, NULL),
    (51, 'LGT-1357', 'Beacon amber LED'            , 'lighting', 1, 1,  1, 90,   13,   0, NULL),
    (52, 'LGT-1364', 'Halogen bulb H4'             , 'lighting', 0, 1,  1, 90,    2,   0, NULL),
    (53, 'LGT-1371', 'Halogen bulb H7'             , 'lighting', 2, 3,  1, 90,   11,   0, NULL),
    (54, 'LGT-1378', 'Tail lamp assembly'          , 'lighting', 2, 1,  1, 90,  185,   0, NULL),
    (55, 'LGT-1385', 'Indicator lamp left'         , 'lighting', 3, 1,  1, 90,   48,   0, NULL),
    (56, 'LGT-1392', 'Indicator lamp right'        , 'lighting', 1, 1,  1, 90,   30,   0, NULL),
    (57, 'LGT-1399', 'Light bar 600 mm'            , 'lighting', 2, 1,  1, 90,   25,   0, NULL),
    (58, 'LGT-1406', 'Cab dome lamp'               , 'lighting', 2, 1,  1, 90,   40,  15, 20),
    (59, 'LGT-1413', 'Reverse lamp LED'            , 'lighting', 1, 1,  1, 90,  120,   0, NULL),
    (60, 'LGT-1420', 'Number plate lamp'           , 'lighting', 1, 2,  1, 90,   20,   0, NULL);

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
