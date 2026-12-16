/**
 * The daily streak, with one forgiven miss per week.
 *
 * Dates are 'YYYY-MM-DD' strings throughout. In that format string comparison
 * and date comparison agree, and there is no timezone to get wrong as long as
 * everything is parsed as UTC.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const GRACE_WINDOW_DAYS = 7;

/**
 * The day before the given one.
 * @param {string} date 'YYYY-MM-DD'
 * @returns {string} 'YYYY-MM-DD'
 */
function previousDay(date) {
    // Parse as UTC, so the local timezone cannot shift the day.
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
}

/**
 * How many consecutive days the learner has reviewed, counting back from today.
 *
 * One missed day is forgiven per seven-day window; a second miss inside that
 * window ends the streak. The intent is to reward consistency without
 * punishing a single busy day, which is the point where most streak counters
 * stop motivating anyone.
 *
 * If today has no reviews yet, counting starts at yesterday, so the streak
 * does not look broken every morning before the learner has had a chance.
 *
 * @param {string[]} reviewDates days with at least one review, any order, duplicates fine
 * @param {string} today 'YYYY-MM-DD'
 * @returns {number}
 *
 * Time: O(d) where d is the streak length — one Set lookup per day walked back.
 * Space: O(n) for the Set of review dates.
 */
export function currentStreak(reviewDates, today) {
    const daySet = new Set(reviewDates);
    let counter = 0;
    let lastGraceDay = null;
    let day = daySet.has(today) ? today : previousDay(today);
  
    while (true) {
      if (daySet.has(day)) {
        counter++;
      } else {
        const graceAvailable =
          lastGraceDay === null ||
          daysBetween(lastGraceDay, day) >= GRACE_WINDOW_DAYS;
        if (!graceAvailable) break;
        lastGraceDay = day;
      }
      day = previousDay(day);
    }
  
    return counter;
}

/**
 * Whole days between two dates, later minus earlier.
 *
 * @param {string} laterDate 'YYYY-MM-DD'
 * @param {string} earlierDate 'YYYY-MM-DD'
 * @returns {number}
 */
export function daysBetween(laterDate, earlierDate) {
    const later = new Date(`${laterDate}T00:00:00Z`).getTime();
    const earlier = new Date(`${earlierDate}T00:00:00Z`).getTime();
    return Math.round((later - earlier) / DAY_MS);
}