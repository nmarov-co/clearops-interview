-- A supersession says that a part (old) is replaced by another part (new) from a start date on.
-- Old and new quantity give the ratio: old_quantity units of the old part are replaced by new_quantity units of the new part.
CREATE TABLE supersession (
    id            BIGSERIAL    PRIMARY KEY,
    old_part_id   BIGINT       NOT NULL REFERENCES part (id) ON DELETE CASCADE,
    new_part_id   BIGINT       NOT NULL REFERENCES part (id) ON DELETE CASCADE,
    start_date    DATE         NOT NULL,
    type          VARCHAR(30)  NOT NULL,
    old_quantity  INTEGER      NOT NULL DEFAULT 1,
    new_quantity  INTEGER      NOT NULL DEFAULT 1,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    created_by    VARCHAR(100) NOT NULL,
    updated_by    VARCHAR(100) NOT NULL,
    CONSTRAINT ck_supersession_type CHECK (type IN ('REPLACEMENT', 'INFORMATIONAL')),
    CONSTRAINT ck_supersession_quantities CHECK (old_quantity > 0 AND new_quantity > 0)
);

CREATE INDEX idx_supersession_old_part ON supersession (old_part_id);
CREATE INDEX idx_supersession_new_part ON supersession (new_part_id);
