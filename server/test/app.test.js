import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';

test('POST /cards creates a card with text', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    const res = await fetch(`http://localhost:${port}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ front: 'ἀρετή', back: 'virtue' }),
    });
    const card = await res.json();

    assert.equal(res.status, 201);
    assert.equal(card.front, 'ἀρετή');
    assert.equal(card.back, 'virtue');
    assert.equal(card.ease, 2.5);

    server.close();
    db.close();
});

test('POST /cards without text responds 400', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    const res = await fetch(`http://localhost:${port}/cards`, { method: 'POST' });

    assert.equal(res.status, 400);

    server.close();
    db.close();
});

test('GET /cards/due returns a card that was just created', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    await fetch(`http://localhost:${port}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ front: 'λόγος', back: 'word, reason' }),
    });

    const res = await fetch(`http://localhost:${port}/cards/due`);
    const cards = await res.json();

    assert.equal(cards.length, 1);
    assert.equal(cards[0].front, 'λόγος');

    server.close();
    db.close();
});

test('POST /cards/:id/review updates the card and records the review', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    const created = await fetch(`http://localhost:${port}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ front: 'σοφία', back: 'wisdom' }),
    });
    const card = await created.json();

    const res = await fetch(`http://localhost:${port}/cards/${card.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade: 'good' }),
    });
    const updated = await res.json();

    assert.equal(res.status, 200);
    assert.equal(updated.interval, 1);
    assert.equal(updated.reps, 1);

    const reviews = db.prepare('SELECT COUNT(*) AS total FROM reviews').get();
    assert.equal(reviews.total, 1);

    server.close();
    db.close();
});

test('GET /streak counts the days and the total reviews', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    const created = await fetch(`http://localhost:${port}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ front: 'μνήμη', back: 'memory' }),
    });
    const card = await created.json();

    await fetch(`http://localhost:${port}/cards/${card.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade: 'good' }),
    });

    const res = await fetch(`http://localhost:${port}/streak`);
    const body = await res.json();

    assert.equal(body.streak, 1);
    assert.equal(body.total, 1);

    server.close();
    db.close();
});