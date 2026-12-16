/**
 * The spaced-repetition scheduler: a simplified SM-2 variant.
 *
 * Every function here is pure. They take the current time as an argument
 * instead of reading the clock, and they return new objects instead of
 * modifying the ones passed in. That is what lets the tests hand them a fixed
 * date and assert on exact intervals with no mocking.
 */

/**
 * The four grades a card can be given, worst to best.
 * Exported so the API can reject anything outside this list.
 */
export const GRADES = ['again', 'hard', 'good', 'easy'];

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;

/**
 * A brand-new card: due immediately, with the default ease and no history.
 *
 * @param {Date} now
 * @returns {{ease: number, interval: number, reps: number, dueDate: string}}
 */
export function newCard(now) {
    return {
        ease: DEFAULT_EASE,
        interval: 0,
        reps: 0,
        dueDate: now.toISOString(),
    };
}

/**
 * Adds a number of days to a moment and returns it as an ISO string.
 *
 * Works in milliseconds rather than calendar arithmetic, which sidesteps
 * month lengths and leap years entirely.
 *
 * @param {Date} now
 * @param {number} intervalDays
 * @returns {string} ISO 8601 timestamp
 */
export function dueDate(now, intervalDays) {
    const ms = now.getTime();
    const msIntervalDays = intervalDays * 24 * 60 * 60 * 1000;
    const msTotal = ms + msIntervalDays;

    return new Date(msTotal).toISOString();
}

/**
 * Reschedules a card after it has been reviewed.
 *
 * - again: back to one day, reps reset, ease −0.20
 * - hard: the card's own previous interval × 1.2, ease −0.15
 * - good: 1 day, then 6, then interval × ease
 * - easy: the good interval × 1.3, ease +0.15
 *
 * Ease never drops below MIN_EASE (1.3), so a card that keeps being forgotten
 * still comes back on a sane schedule instead of every few minutes.
 *
 * Does not modify the card it is given.
 *
 * @param {{ease: number, interval: number, reps: number, dueDate: string}} card
 * @param {'again'|'hard'|'good'|'easy'} grade
 * @param {Date} now
 * @returns {{ease: number, interval: number, reps: number, dueDate: string}} a new card
 * @throws {Error} on an unknown grade
 *
 * Time: O(1).
 */
export function nextReview(card, grade, now) {
    // Fail loudly. A typo in a grade would otherwise reschedule the card
    // silently and wrongly, and nobody would notice for weeks.
    if (!GRADES.includes(grade)) {
        throw new Error(`Unknown grade: ${grade}`);
    }

    // The interval a correct answer earns at this point in the card's life.
    // The first two are fixed; after that the card's own ease takes over.
    let base;
    if (card.reps === 0) base = 1;
    else if (card.reps === 1) base = 6;
    else base = Math.round(card.interval * card.ease);

    let ease = card.ease;
    let interval;
    let reps;

    if (grade === 'again') {
        // Forgetting resets the streak of correct answers, not just the interval.
        reps = 0;
        interval = 1;
        ease = Math.max(MIN_EASE, card.ease - 0.2);
    } else if (grade === 'hard') {
        // The card's OWN previous interval, not `base`. Multiplying base made
        // Hard return a longer interval than Good — saying "that was hard"
        // pushed the card further away than saying you knew it. A test on a
        // five-review sequence caught it: 46 days where Good gave 38.
        reps = card.reps + 1;
        interval = Math.max(1, Math.round(card.interval * 1.2));
        ease = Math.max(MIN_EASE, card.ease - 0.15);
    } else if (grade === 'good') {
        reps = card.reps + 1;
        interval = base;
    } else {
        // easy: a bonus on top of what Good would have given.
        reps = card.reps + 1;
        interval = Math.round(base * 1.3);
        ease = card.ease + 0.15;
    }

    // A new object, never the one we were handed. The spread copies the card
    // and the explicit fields overwrite only what this review changed.
    return {
        ...card,
        ease,
        interval,
        reps,
        dueDate: dueDate(now, interval),
    };
}