import { DatabaseSync } from 'node:sqlite';
import path from 'path';

const DB_PATH = path.join(__dirname, '../../chores.db');

const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    name    TEXT    NOT NULL,
    color   TEXT    NOT NULL DEFAULT '#4F46E5',
    role    TEXT
  );

  CREATE TABLE IF NOT EXISTS chores (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT,
    assignee_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
    rrule       TEXT,
    start_date  TEXT    NOT NULL,
    end_date    TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chore_overrides (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    chore_id        INTEGER NOT NULL REFERENCES chores(id) ON DELETE CASCADE,
    original_date   TEXT    NOT NULL,
    new_date        TEXT,
    new_title       TEXT,
    new_assignee_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
    is_deleted      INTEGER NOT NULL DEFAULT 0,
    is_completed    INTEGER NOT NULL DEFAULT 0,
    completed_at    TEXT,
    UNIQUE(chore_id, original_date)
  );
`);

export default db;
