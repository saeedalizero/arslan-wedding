-- Initial PostgreSQL schema for the invitation and wishes API.
CREATE TABLE IF NOT EXISTS invitations (
  uid TEXT PRIMARY KEY,
  title TEXT,
  description TEXT,
  groom_name TEXT,
  bride_name TEXT,
  parent_groom TEXT,
  parent_bride TEXT,
  wedding_date DATE,
  "time" TEXT,
  location TEXT,
  address TEXT,
  maps_url TEXT,
  maps_embed TEXT,
  og_image TEXT,
  favicon TEXT,
  audio JSONB,
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agenda (
  id BIGSERIAL PRIMARY KEY,
  invitation_uid TEXT NOT NULL REFERENCES invitations(uid) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date DATE,
  start_time TEXT,
  end_time TEXT,
  location TEXT,
  address TEXT,
  order_index INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS banks (
  id BIGSERIAL PRIMARY KEY,
  invitation_uid TEXT NOT NULL REFERENCES invitations(uid) ON DELETE CASCADE,
  bank TEXT,
  account_number TEXT,
  account_name TEXT,
  order_index INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wishes (
  id BIGSERIAL PRIMARY KEY,
  invitation_uid TEXT NOT NULL REFERENCES invitations(uid) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  message VARCHAR(500) NOT NULL,
  attendance VARCHAR(20) NOT NULL DEFAULT 'MAYBE',
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO invitations (uid, title, groom_name, wedding_date, location)
VALUES (
  'arslan-wedding',
  'Arslan Ali — Wedding Invitation',
  'Arslan Ali',
  DATE '2027-01-21',
  'Lahore, Pakistan'
)
ON CONFLICT (uid) DO NOTHING;
