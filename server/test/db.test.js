import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { type } from 'node:os';

test('openDb creates the cards table', () => {
    const db = openDb(':memory:');
    // consult if the table 'cards' exists
    const table = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table' AND name = ?
    `).get('cards');

    assert.equal(table?.name, 'cards');

    db.close();
});