/** A calendar month, written `YYYY-MM`. */
export type Month = string;

const pad = (value: number) => String(value).padStart(2, "0");

function parseMonth(month: Month) {
  const [year = 0, m = 0] = month.split("-").map(Number);
  return [year, m] as const;
}

const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** The month an entry date (`YYYY-MM-DD`) falls in. */
export function monthOf(date: string): Month {
  return date.slice(0, 7);
}

/** The month `delta` months after `month` (negative goes back). */
export function shiftMonth(month: Month, delta: number): Month {
  const [year, m] = parseMonth(month);
  const shifted = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}`;
}

/** First and last day of `month`, inclusive. */
export function monthRange(month: Month) {
  const [year, m] = parseMonth(month);
  return { from: `${month}-01`, to: `${month}-${pad(daysIn(year, m))}` };
}

/**
 * The month as weeks of seven cells, Sunday first. Each cell is an entry date,
 * or `null` for the leading and trailing cells that belong to other months.
 */
export function monthGrid(month: Month): Array<Array<string | null>> {
  const [year, m] = parseMonth(month);
  const leading = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const cells: Array<string | null> = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysIn(year, m); day++) {
    cells.push(`${month}-${pad(day)}`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return Array.from({ length: cells.length / 7 }, (_, week) =>
    cells.slice(week * 7, week * 7 + 7),
  );
}

/** `2026-12` → `2026年12月`. */
export function formatMonth(month: Month): string {
  const [year, m] = parseMonth(month);
  return `${year}年${m}月`;
}

export const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;
