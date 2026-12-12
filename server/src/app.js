import express from 'express';
import { newCard, nextReview } from './logic/scheduler.js';
import { currentStreak } from './logic/streak.js';

// Builds the Express app around an open database. The db is passed in so tests
// can use ':memory:' while the real server uses the file.
export function createApp(db) {
    const app = express();
    app.use(express.json());

    app.post('/cards', (req, res) => {
        const card = newCard(new Date());
        const result = db
            .prepare('INSERT INTO cards (ease, interval, reps, due_date) VALUES (?, ?, ?, ?)')
            .run(card.ease, card.interval, card.reps, card.dueDate);
        res.status(201).json({ id: result.lastInsertRowid, ...card });
    });


    app.post('/cards/:id/review', (req, res) => {
        const row = db.prepare('SELECT * FROM cards WHERE id = ?').get(req.params.id);
        if (!row) return res.status(404).json({ error: 'card not found' });

        const card = { ease: row.ease, interval: row.interval, reps: row.reps, dueDate: row.due_date };
        const now = new Date();
        let updated;
        try {
            updated = nextReview(card, req.body.grade, now);
        } catch (err) {
            return res.status(400).json({ error: err.message });
        }

        db.prepare('UPDATE cards SET ease = ?, interval = ?, reps = ?, due_date = ? WHERE id = ?')
            .run(updated.ease, updated.interval, updated.reps, updated.dueDate, row.id);
        db.prepare('INSERT INTO reviews (card_id, grade, reviewed_on) VALUES (?, ?, ?)')
            .run(row.id, req.body.grade, now.toISOString().slice(0, 10));

        res.json(updated);
    });

    app.get('/streak', (req, res) => {
        const rows = db.prepare('SELECT DISTINCT reviewed_on FROM reviews').all();
        const dates = rows.map((row) => row.reviewed_on);
        const today = new Date().toISOString().slice(0, 10);
        res.json({ streak: currentStreak(dates, today) });
    });

    return app;
}