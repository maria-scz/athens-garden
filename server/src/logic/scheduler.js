// Spaced-repetition scheduler (simplified SM-2).
// Every function here is pure: `now` is always an argument, and inputs are never mutated.

export const GRADES = ['again', 'hard', 'good', 'easy'];

// TODO: constants DEFAULT_EASE (2.5), MIN_EASE (1.3).
// Why here: the README and the tests should refer to the same numbers.

// TODO: newCard(now) -> { ease, interval, reps, dueDate }
// A new card is due right away, so dueDate should be `now` as an ISO string.
export function newCard(now) {
}

// TODO: dueDate(now, intervalDays) -> ISO string
// Hint: intervals are in days. How many milliseconds is one day?
export function dueDate(now, intervalDays) {
}

// TODO: nextReview(card, grade, now) -> a NEW card object
// Steps: 1) reject unknown grades  2) compute the base interval
//        3) apply the grade rules  4) compute dueDate
// Do not mutate `card`. Return a new object instead.
export function nextReview(card, grade, now) {
}