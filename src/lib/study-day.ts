/**
 * Study days are counted in Bangladesh time (Asia/Dhaka, UTC+6, no daylight saving),
 * not server UTC, so an action at 11 pm in Sylhet counts for that same day.
 * A day is kept as "YYYY-MM-DD" in code and as a DATE column in the database.
 */
export const STUDY_TIME_ZONE = "Asia/Dhaka";

const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: STUDY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" of the Dhaka calendar day that contains this moment. */
export function dhakaDayKey(at: Date = new Date()): string {
  return dayKeyFormat.format(at); // en-CA formats as YYYY-MM-DD
}

/** A day key as the Date Prisma writes to a DATE column (midnight UTC of that calendar day). */
export function dayKeyToDate(key: string): Date {
  return new Date(`${key}T00:00:00Z`);
}

/** A DATE column value back to its day key. */
export function dateToDayKey(day: Date): string {
  return day.toISOString().slice(0, 10);
}

/** The day key `n` days after (or before, when negative) the given key. */
export function addDays(key: string, n: number): string {
  return dateToDayKey(new Date(dayKeyToDate(key).getTime() + n * DAY_MS));
}

/** Day of the week for a key: 0 = Sunday … 6 = Saturday. */
export function weekdayOf(key: string): number {
  return dayKeyToDate(key).getUTCDay();
}

/**
 * Current and longest run of consecutive days with activity.
 * The current streak still counts when today has no activity yet but yesterday had,
 * so a student does not see "0" every morning before they study.
 */
export function computeStreaks(dayKeys: Iterable<string>, today: string = dhakaDayKey()) {
  const days = Array.from(new Set(dayKeys)).sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of days) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }

  const set = new Set(days);
  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { currentStreak: current, longestStreak: longest };
}
