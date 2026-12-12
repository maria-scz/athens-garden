import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';

test('POST /cards creates a card with the starting values', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();

    const response = await fetch(`http://localhost:${port}/cards`, { method: 'POST' });
    const body = await response.json();
    assert.equal(response.status, 201);
    assert.equal(body.ease, 2.5);

    server.close();
    db.close();
});

test('POST /cards/:id/review updates the card and logs the review', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://localhost:${server.address().port}`;
  
    const created = await (await fetch(`${base}/cards`, { method: 'POST' })).json();
    const response = await fetch(`${base}/cards/${created.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade: 'good' }),
    });
    const body = await response.json();
  
    assert.equal(response.status, 200);
    assert.equal(body.interval, 1);
    assert.equal(body.reps, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM reviews').get().n, 1);
  
    server.close();
    db.close();
});

test('GET /streak counts the days with reviews', async () => {
    const db = openDb(':memory:');
    const server = createApp(db).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://localhost:${server.address().port}`;
  
    const created = await (await fetch(`${base}/cards`, { method: 'POST' })).json();
    await fetch(`${base}/cards/${created.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade: 'good' }),
    });
    const body = await (await fetch(`${base}/streak`)).json();
  
    assert.equal(body.streak, 1);
  
    server.close();
    db.close();
});