import Database from 'better-sqlite3';

/**
 * Opens the database and creates the schema if it is not there yet.
 *
 * The path is a parameter so tests can pass ':memory:' and get a clean
 * database per test, while the server passes a file.
 *
 * Dates are stored as ISO text: alphabetical order matches chronological
 * order, so SQLite can compare and sort them without a date type.
 *
 * @param {string} path a file path, or ':memory:'
 * @returns {import('better-sqlite3').Database}
 */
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