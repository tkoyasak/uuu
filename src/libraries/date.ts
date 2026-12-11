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
export const EntryDate = type("string.date.iso.date");

/** Whether `value` is a real calendar day written as `YYYY-MM-DD`. */
export function isEntryDate(value: string): boolean {
  return EntryDate.allows(value);
}

/** Whether `value` is an entry date that may be opened or saved: valid and not after `today`. */
export function isOpenableDate(value: string, today: string): boolean {
  return isEntryDate(value) && value <= today;
}

const weekdayFormat = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" });

/** `2026-12-08` → `2026-12-08 Tue`. */
export function formatEntryDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return `${value} ${weekdayFormat.format(new Date(Date.UTC(year, month - 1, day)))}`;
}
