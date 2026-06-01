CREATE TABLE IF NOT EXISTS guests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id         UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  email           VARCHAR(255),
  phone           VARCHAR(30),
  check_in        TIMESTAMPTZ NOT NULL,
  check_out       TIMESTAMPTZ NOT NULL,
  checked_out_at  TIMESTAMPTZ,           -- NULL = currently staying
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guests_room_id        ON guests(room_id);
CREATE INDEX IF NOT EXISTS idx_guests_checked_out_at ON guests(checked_out_at);
