-- Blog analytics: one row per tracked event.
-- The app also runs this automatically (CREATE ... IF NOT EXISTS) on first
-- use, so running it by hand is optional.

CREATE TABLE IF NOT EXISTS article_events (
  id               BIGSERIAL PRIMARY KEY,
  article_id       TEXT        NOT NULL,
  event_type       TEXT        NOT NULL CHECK (event_type IN ('click', 'view', 'read')),
  duration_seconds INTEGER,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS article_events_article_created_idx
  ON article_events (article_id, created_at DESC);

CREATE INDEX IF NOT EXISTS article_events_created_idx
  ON article_events (created_at DESC);
