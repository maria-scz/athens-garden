import test from 'node:test';
import assert from 'node:assert/strict';
import { currentStreak, daysBetween } from '../src/logic/streak.js';

// Dates are fixed strings, so the tests never read the real clock.

test('no reviews gives a streak of 0', () => {
    assert.equal(currentStreak([], '2026-12-12'), 0);
});

test('a review only today gives a streak of 1', () => {
    assert.equal(currentStreak(['2026-12-12'], '2026-12-12'), 1);
});

test('reviews on consecutive days count together', () => {
    assert.equal(currentStreak(['2026-12-11', '2026-12-12'], '2026-12-12'), 2);
});

test('today not reviewed yet does not break the streak', () => {
    assert.equal(currentStreak(['2026-12-10', '2026-12-11'], '2026-12-12'), 2);
});

test('several reviews on the same day count once', () => {
    assert.equal(currentStreak(['2026-12-12', '2026-12-12', '2026-12-12'], '2026-12-12'), 1);
});

test('a gap of two missed days breaks the streak', () => {
    assert.equal(currentStreak(['2026-12-12', '2026-12-11', '2026-12-08', '2026-12-07'], '2026-12-12'), 2);
});

test('one missed day is covered by the grace day', () => {
    assert.equal(currentStreak(['2026-12-06', '2026-12-05', '2026-12-03', '2026-12-02', '2026-12-01'], '2026-12-06'), 5);
});

test('daysBetween counts the days between two dates', () => {
    assert.equal(daysBetween('2026-12-06', '2026-12-04'), 2);
});

test('a second missed day within 7 days breaks the streak', () => {
    assert.equal(currentStreak(['2026-12-12', '2026-12-11', '2026-12-09'], '2026-12-12'), 3);
  });