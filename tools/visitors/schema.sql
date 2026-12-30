-- One bounded aggregate. No visit history, identifiers or timestamps.
CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total INTEGER NOT NULL DEFAULT 0,
  counts TEXT NOT NULL DEFAULT '{}',
  updated TEXT,
  today INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO visits (id) VALUES (1);
