// Spaced-repetition scheduler (simplified SM-2).
// Every function here is pure: `now` is always an argument, and inputs are never mutated.

export const GRADES = ['again', 'hard', 'good', 'easy'];

// Declare DEFAULT_EASE = 2.5 and MIN_EASE = 1.3 as constants.
// Use them everywhere below instead of typing the numbers again.
const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;

// TODO: Return a new card object with 4 fields:
//   ease = DEFAULT_EASE, interval = 0, reps = 0,
//   dueDate = now as text (now.toISOString()).
export function newCard(now) {
    return {
        ease: DEFAULT_EASE,
        interval: 0,
        reps: 0,
        dueDate: (now.toISOString()),
    };
}

/*
Due date = now + N days. 
We do the math in ms so it stays plain arithmetic.
*/ 
export function dueDate(now, intervalDays) {
    const ms = now.getTime(); //variable for th ems in now
    const msIntervalDays = intervalDays * 24 * 60 * 60 * 1000
    const msTotal = ms + msIntervalDays;
    return new Date(msTotal).toISOString();
}


// TODO: Update a card after the user answers with `grade`. Return a NEW card.
// 1. If grade is not in GRADES, throw an Error.
// 2. Copy the card. Do not change the card you received.
// 3. Compute base: reps 0 -> 1, reps 1 -> 6, otherwise round(interval * ease).
// 4. If grade is 'again': reps = 0, interval = 1, ease goes down 0.2 (not below MIN_EASE).
// 5. If grade is 'hard': interval = round(base * 1.2), ease goes down 0.15 (not below MIN_EASE).
// 6. If grade is 'good': interval = base, ease stays the same.
// 7. If grade is 'easy': interval = round(base * 1.3), ease goes up 0.15.
// 8. For hard, good and easy: reps goes up 1.
// 9. Set dueDate using the new interval and now.
export function nextReview(card, grade, now) {
    if (!GRADES.includes(grade)) {
      throw new Error(`Unknown grade: ${grade}`);
    }
  
    // The first two successful reviews use fixed steps (1 and 6 days).
    // After that, the interval grows by the ease factor.
    let base;
    if (card.reps === 0) base = 1;
    else if (card.reps === 1) base = 6;
    else base = Math.round(card.interval * card.ease);
  
    let ease = card.ease;
    let interval;
    let reps;
  
    if (grade === 'again') {
      reps = 0;
      interval = 1;
      ease = Math.max(MIN_EASE, card.ease - 0.2);
    } else if (grade === 'hard') {
      reps = card.reps + 1;
      interval = Math.round(base * 1.2);
      ease = Math.max(MIN_EASE, card.ease - 0.15);
    } else if (grade === 'good') {
      reps = card.reps + 1;
      interval = base;
    } else {
      // 'easy'
      reps = card.reps + 1;
      interval = Math.round(base * 1.3);
      ease = card.ease + 0.15;
    }
  
    // Return a new object. The spread copies the old card, and the
    // explicit fields overwrite only what changed.
    return {
      ...card,
      ease,
      interval,
      reps,
      dueDate: dueDate(now, interval),
    };
  }