CREATE TABLE IF NOT EXISTS rooms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number VARCHAR(10) NOT NULL UNIQUE,
  floor       INTEGER NOT NULL,
  type        VARCHAR(50) NOT NULL DEFAULT 'standard', -- standard | deluxe | suite
  status      VARCHAR(20) NOT NULL DEFAULT 'vacant'
                CHECK (status IN ('vacant', 'occupied', 'ordering', 'query')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_floor  ON rooms(floor);
