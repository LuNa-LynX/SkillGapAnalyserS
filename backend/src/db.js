import fs from "fs";
import path from "path";
import Database from "better-sqlite3";

export function openDb(dbFile) {
  const dir = path.dirname(dbFile);
  fs.mkdirSync(dir, { recursive: true });
  const db = new Database(dbFile);
  db.pragma("journal_mode = WAL");
  migrate(db);
  return db;
}

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS days (
      day TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      screen_time_minutes INTEGER DEFAULT NULL,
      persona TEXT DEFAULT NULL,
      documentary_mode TEXT DEFAULT NULL,
      documentary_text TEXT DEFAULT NULL,
      challenge_text TEXT DEFAULT NULL,
      challenge_metric TEXT DEFAULT NULL,
      challenge_done INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      ts TEXT NOT NULL,
      type TEXT NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_day ON events(day);

    CREATE TABLE IF NOT EXISTS streaks (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      streak_count INTEGER NOT NULL DEFAULT 0,
      shield_available INTEGER NOT NULL DEFAULT 1,
      shield_week_key TEXT DEFAULT NULL,
      last_completed_day TEXT DEFAULT NULL
    );

    INSERT OR IGNORE INTO streaks (id, streak_count, shield_available, shield_week_key, last_completed_day)
    VALUES (1, 0, 1, NULL, NULL);
  `);
}