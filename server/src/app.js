import express from 'express';
import cors from 'cors';
import { newCard, nextReview } from './logic/scheduler.js';
import { currentStreak } from './logic/streak.js';

// Builds the Express app around an open database. The db is passed in so tests
// can use ':memory:' while the real server uses the file.
export function createApp(db) {
    const app = express();
    app.use(cors());
    app.use(express.json());

    app.post('/cards', (req, res) => {
        // read front and back from req.body
        const { front, back } = req.body ?? {};

        // if either one is missing, return a 400 with res.status(400).json({ error: '...' })
        // A card with no text would render blank in the UI, so reject it before touching the database.
        if (!front || !back) {
            return res.status(400).json({ error: 'Front and back are required.' });
        }

        const card = newCard(new Date());

        // add front and back to the column list, and two more ? placeholders
        const result = db.prepare(
            'INSERT INTO cards (front, back, ease, interval, reps, due_date) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(front, back, card.ease, card.interval, card.reps, card.dueDate);

        // include front and back in the JSON you send back
        res.status(201).json({
            id: result.lastInsertRowid,
            front,
            back,
            ...card
        });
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
    
        // TODO: count all the rows in reviews with SELECT COUNT(*) AS total
        const reviews = db.prepare('SELECT COUNT(*) AS total FROM reviews').get();
    
        // TODO: include that number as `total` in the object you pass to res.json
        res.json({ streak: currentStreak(dates, today), total: reviews.total });
    });

    app.get('/cards/due', (req, res) => {
        // build the current moment as an ISO string
        const now = new Date().toISOString();

        // SELECT all columns from cards where due_date is less than or equal to that moment
        // TODO: order the results so the most overdue card comes first
        const rows = db.prepare(
            'SELECT * FROM cards WHERE due_date <= ? ORDER BY due_date ASC'
        ).all(now);

        // respond with the rows as JSON
        res.json(rows);
    });

    return app;
}