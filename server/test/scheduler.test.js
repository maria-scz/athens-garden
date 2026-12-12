import test from 'node:test';
import assert from 'node:assert/strict';
import { newCard, dueDate, nextReview } from '../src/logic/scheduler.js';

// Fixed clock: the tests never read the real time.
const NOW = new Date('2026-12-11T12:00:00Z');

test('newCard starts with ease 2.5, interval 0 and reps 0', () => {
    const card = newCard(NOW);
    assert.deepEqual(card, {
        ease: 2.5,
        interval: 0,
        reps: 0,
        dueDate: (NOW.toISOString()),
    });
});

test('dueDate adds the interval in days to now', () => {
    assert.equal(dueDate(NOW, 3), '2026-12-14T12:00:00.000Z' );
});

test('Again resets reps to 0 and interval to 1 day', () => {
    const card = nextReview({ ease: 2.5, interval: 6, reps: 2, dueDate: NOW.toISOString() }, 'again', NOW);
    assert.equal(card.reps, 0);
    assert.equal(card.interval, 1);
  });

test('Again lowers ease by 0.2 but never below 1.3', () => {
    const low = nextReview({ ease: 1.3, interval: 6, reps: 2, dueDate: NOW.toISOString() }, 'again', NOW);
    assert.equal(low.ease, 1.3);

    const normal = nextReview({ ease: 2.5, interval: 6, reps: 2, dueDate: NOW.toISOString() }, 'again', NOW);
    assert.equal(normal.ease, 2.3);
});

test('first Good gives interval 1 and reps 1', () => {
    const card = nextReview({ ease: 2.5, interval: 0, reps: 0, dueDate: NOW.toISOString() }, 'good', NOW);
    assert.equal(card.interval, 1);
    assert.equal(card.reps, 1);
});

test('second Good gives interval 6', () => {
  assert.fail('TODO');
});

test('Good multiplies interval by ease from the third review on', () => {
  assert.fail('TODO');
});

test('Hard gives a shorter interval than Good and lowers ease by 0.15', () => {
  assert.fail('TODO');
});

test('Easy gives a longer interval than Good and raises ease by 0.15', () => {
  assert.fail('TODO');
});

test('the worked example: Good, Good, Good, Hard, Again', () => {
  // Expected values are in the table of the theory explanation.
  assert.fail('TODO');
});

test('nextReview does not mutate the input card', () => {
  assert.fail('TODO');
});

test('nextReview rejects an unknown grade', () => {
  assert.fail('TODO');
});