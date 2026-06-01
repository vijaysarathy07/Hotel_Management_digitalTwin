CREATE TABLE IF NOT EXISTS queries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id      UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  guest_id     UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  type         VARCHAR(50) NOT NULL
                 CHECK (type IN ('housekeeping', 'maintenance', 'food', 'ac', 'other')),
  description  TEXT NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'open'
                 CHECK (status IN ('open', 'in-progress', 'resolved')),
  assigned_to  VARCHAR(255),
  resolved_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_queries_room_id ON queries(room_id);
CREATE INDEX IF NOT EXISTS idx_queries_status  ON queries(status);
