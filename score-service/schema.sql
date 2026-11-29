CREATE TABLE IF NOT EXISTS runners(id TEXT PRIMARY KEY, name TEXT NOT NULL, run TEXT, stage INTEGER, started INTEGER, marked INTEGER, best INTEGER, achieved INTEGER, paused_at INTEGER, paused_ms INTEGER NOT NULL DEFAULT 0, active_ms INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS ranked ON runners(best,achieved,id);
