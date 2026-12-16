import express from 'express';
import cors from 'cors';
import { newCard, nextReview } from './logic/scheduler.js';
import { currentStreak } from './logic/streak.js';

/**
 * Builds the Express app around an open database.
 *
 * The database is injected rather than imported, so tests run against
 * ':memory:' while production uses a file, and each test starts from an empty
 * schema with nothing to clean up between runs.
 *
 * @param {import('better-sqlite3').Database} db
 * @returns {import('express').Express}
 */
export function createApp(db) {
    const app = express();
    app.use(cors());
    app.use(express.json());

    /**
     * POST /cards — create a card from { front, back }.
     * Both are required: a card with no text would render blank in the review
     * flow, so it is rejected before it reaches the database.
     * @returns 201 the new card · 400 missing front or back
     */
    app.post('/cards', (req, res) => {
        // ?? {} because a request with no body at all leaves req.body undefined,
        // and destructuring that throws a 500 instead of returning our 400.
        const { front, back } = req.body ?? {};

        if (!front || !back) {
            return res.status(400).json({ error: 'Front and back are required.' });
        }

        const card = newCard(new Date());

        const result = db.prepare(
            'INSERT INTO cards (front, back, ease, interval, reps, due_date) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(front, back, card.ease, card.interval, card.reps, card.dueDate);

        res.status(201).json({
            id: result.lastInsertRowid,
            front,
            back,
            ...card
        });
    });

    /**
     * POST /cards/:id/review — grade a card and reschedule it.
     * Runs nextReview, writes the new schedule, and records the review so the
     * streak can be counted from it.
     * @returns 200 the updated card · 400 unknown grade · 404 no such card
     */
    app.post('/cards/:id/review', (req, res) => {
        const row = db.prepare('SELECT * FROM cards WHERE id = ?').get(req.params.id);
        if (!row) return res.status(404).json({ error: 'card not found' });

        // The database stores due_date; the scheduler works with dueDate.
        const card = { ease: row.ease, interval: row.interval, reps: row.reps, dueDate: row.due_date };
        const now = new Date();
        let updated;

        // nextReview throws on an unknown grade. Catching it here is what keeps
        // the scheduler free of any knowledge of HTTP.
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

    /**
     * GET /streak — the current streak and the total number of reviews.
     * The streak measures consistency; the total measures how much has been
     * studied overall, and is what the olive tree grows from.
     * @returns 200 { streak, total }
     */
    app.get('/streak', (req, res) => {
        const rows = db.prepare('SELECT DISTINCT reviewed_on FROM reviews').all();
        const dates = rows.map((row) => row.reviewed_on);
        const today = new Date().toISOString().slice(0, 10);

        const reviews = db.prepare('SELECT COUNT(*) AS total FROM reviews').get();

        res.json({ streak: currentStreak(dates, today), total: reviews.total });
    });

    /**
     * GET /cards/due — cards whose due date has passed, most overdue first.
     * @returns 200 array of cards
     */
    app.get('/cards/due', (req, res) => {
        const now = new Date().toISOString();

        // Comparing ISO strings works because in that format alphabetical order
        // and chronological order are the same, so SQLite needs no date type.
        const rows = db.prepare(
            'SELECT * FROM cards WHERE due_date <= ? ORDER BY due_date ASC'
        ).all(now);

        res.json(rows);
    });

    return app;
}