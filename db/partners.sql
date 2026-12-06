-- Partners shown in the "Συνεργασίες" logo slider.
-- The app also runs this automatically (CREATE ... IF NOT EXISTS) the first
-- time the admin opens the Partners tab, so running it by hand is optional.

CREATE TABLE IF NOT EXISTS partners (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT    NOT NULL,
  logo_url    TEXT    NOT NULL,
  website_url TEXT,
  position    INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
