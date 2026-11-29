// Date helpers for time-sensitive tests.
// Every date is built from the runner clock at test time; a test never hard-codes a date.
// The browser time zone is pinned in playwright.config.ts, so "now" means the same thing
// to the test, the browser and the app.

const DAY_MS = 24 * 60 * 60 * 1000;

/** Add whole days to a date. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** True on Saturday or Sunday (booking rules allow weekdays only). */
export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

/** The next date that is not a weekend, starting from the day after `from`. */
export function nextWeekday(from: Date): Date {
  let candidate = addDays(from, 1);
  while (isWeekend(candidate)) candidate = addDays(candidate, 1);
  return candidate;
}

/**
 * Dates for the late-cancel rule, built from now():
 * - within24h: a weekday slot that starts less than 24 hours from now.
 * - beyond24h: a weekday slot that starts more than 24 hours from now.
 */
export function cancellationWindowDates(now: Date = new Date()): { within24h: Date; beyond24h: Date } {
  let within24h = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  if (isWeekend(within24h)) within24h = nextWeekday(now);
  const beyond24h = nextWeekday(nextWeekday(now));
  return { within24h, beyond24h };
}

/**
 * Midnight rollover guard: tests that read "today" from the clock are skipped
 * between 23:50 and 00:10, when the date can change mid-run.
 */
export function isInMidnightRolloverWindow(now: Date = new Date()): boolean {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= 23 * 60 + 50 || minutes < 10;
}

/** Format as HH:MM (24 h), the way time-of-day labels are compared. */
export function formatTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Format as YYYY-MM-DD in the pinned time zone, for logs and test data names. */
export function formatDate(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
