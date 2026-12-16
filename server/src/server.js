import { createApp } from './app.js';
import { openDb } from './db.js';
import { seedIfEmpty } from './seed.js';

/**
 * Entry point.
 *
 * Opens the real database file, seeds it if empty, and starts listening.
 * The port comes from the environment because Render assigns its own; the
 * 3001 is only the local default.
 */

const PORT = process.env.PORT || 3001;
const db = openDb('athens.db');

seedIfEmpty(db);

createApp(db).listen(PORT, () => {
  console.log(`Athens Garden API on http://localhost:${PORT}`);
});