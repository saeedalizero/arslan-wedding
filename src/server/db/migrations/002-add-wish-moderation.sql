-- Existing wishes remain visible. Newly submitted wishes are inserted as hidden.
ALTER TABLE wishes
  ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE wishes
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_wishes_invitation_visibility_created
  ON wishes (invitation_uid, is_visible, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wishes_invitation_read_created
  ON wishes (invitation_uid, is_read, created_at DESC);
