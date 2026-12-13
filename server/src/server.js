import { createApp } from './app.js';
import { openDb } from './db.js';
import { seedIfEmpty } from './seed.js';

const PORT = process.env.PORT || 3001;
const db = openDb('athens.db');

seedIfEmpty(db);

createApp(db).listen(PORT, () => {
  console.log(`Athens Garden API on http://localhost:${PORT}`);
});