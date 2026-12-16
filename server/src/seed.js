import { newCard } from './logic/scheduler.js';

// Render's free tier wipes the disk on every deploy, so the database starts
// empty. Seeding on boot keeps the demo usable for anyone who opens the link.
const SEED_CARDS = [
    { front: 'ἀρετή', back: 'virtue, excellence' },
    { front: 'λόγος', back: 'word, reason' },
    { front: 'μνήμη', back: 'memory' },
    { front: 'σοφία', back: 'wisdom' },
    { front: 'ψυχή', back: 'soul, life' },
    { front: 'κόσμος', back: 'order, world' },
    { front: 'ἀλήθεια', back: 'truth' },
    { front: 'φιλία', back: 'friendship' },
    { front: 'δύναμις', back: 'power, ability' },
    { front: 'τέχνη', back: 'craft, art' },
];

/**
 * Inserts ten Ancient Greek cards, but only when the table is empty.
 *
 * Render's free tier wipes the disk on every deploy, so without this the demo
 * link would open an empty app. The emptiness check is what keeps restarts
 * from duplicating the deck.
 *
 * @param {import('better-sqlite3').Database} db
 * @returns {void}
 */
export function seedIfEmpty(db) {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM cards').get();
    if (total > 0) return;

    const insert = db.prepare(
        'INSERT INTO cards (front, back, ease, interval, reps, due_date) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const now = new Date();

    for (const { front, back } of SEED_CARDS) {
        const card = newCard(now);
        insert.run(front, back, card.ease, card.interval, card.reps, card.dueDate);
    }
}