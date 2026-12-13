import Database from 'better-sqlite3';

// Opens a SQLite database file, or an in-memory one when path is ':memory:'.
// The in-memory option is for tests: every test starts with an empty database.
export function openDb(path) {
  const db = new Database(path);
  // create reviews
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY,
      card_id INTEGER,
      grade TEXT,
      reviewed_on TEXT
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY,
      front TEXT,
      back TEXT,
      ease REAL,
      interval INTEGER,
      reps INTEGER,
      due_date TEXT
    );
  `);
  return db;
}