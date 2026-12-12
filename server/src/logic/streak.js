// Streak: consecutive days with at least one review.
// Pure: dates come in as 'YYYY-MM-DD' strings, so there is no clock and no database here.

const DAY_MS = 24 * 60 * 60 * 1000;
const GRACE_WINDOW_DAYS = 7;

function previousDay(date) {
    // Parse as UTC, so the local timezone cannot shift the day.
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
}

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

export function daysBetween(laterDate, earlierDate) {
    const later = new Date(`${laterDate}T00:00:00Z`).getTime();
    const earlier = new Date(`${earlierDate}T00:00:00Z`).getTime();
    return Math.round((later - earlier) / DAY_MS);
}