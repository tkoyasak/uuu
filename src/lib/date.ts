import { type } from "arktype";

/** Entry dates and "today" use this zone regardless of the device's. */
export const TIME_ZONE = "Asia/Tokyo";

const todayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's entry date (`YYYY-MM-DD`) in {@link TIME_ZONE}. */
export function todayIn(now: Date = new Date()): string {
  return todayFormat.format(now);
}

/** An entry date: a real calendar day written as `YYYY-MM-DD`. */
export const EntryDate = type(/^\d{4}-\d{2}-\d{2}$/).narrow((value, ctx) => {
  const [year = 0, month = 0, day = 0] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    (date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day) ||
    ctx.mustBe("a real calendar day")
  );
});

/** Whether `value` is a real calendar day written as `YYYY-MM-DD`. */
export function isEntryDate(value: string): boolean {
  return EntryDate.allows(value);
}

/** Whether `value` is an entry date that may be opened or saved: valid and not after `today`. */
export function isOpenableDate(value: string, today: string): boolean {
  return isEntryDate(value) && value <= today;
}

const displayFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "UTC",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
});

/** `2026-12-08` → `2026年12月8日(火)`. */
export function formatEntryDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return displayFormat.format(new Date(Date.UTC(year, month - 1, day)));
}
