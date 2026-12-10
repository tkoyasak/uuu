import { and, asc, eq, gte, lte } from "drizzle-orm";
import { entries } from "../../../db/schema";
import { isOpenableDate } from "../../libraries/date";
import { db } from "../../server/db.server";
import { planSave } from "./entries";
import type { SavedEntry } from "./entries";

export interface EntryPage {
  date: string;
  today: string;
  entry: SavedEntry | null;
}

/** The entry page for `date`, or `null` when it can't be opened (malformed or after `today`). */
export async function openEntryPage(date: string, today: string): Promise<EntryPage | null> {
  if (!isOpenableDate(date, today)) {
    return null;
  }
  const [row] = await db
    .select({ body: entries.body, updatedAt: entries.updatedAt })
    .from(entries)
    .where(eq(entries.date, date));
  return { date, today, entry: row ?? null };
}

/** Upserts the entry, or deletes it when the body is blank. Dates after `today` are refused. */
export async function saveEntry(
  input: { date: string; body: string },
  today: string,
  now: Date,
): Promise<void> {
  if (!isOpenableDate(input.date, today)) {
    throw new Error("この日付には保存できません");
  }
  const plan = planSave(input.body);
  if (plan.kind === "delete") {
    await db.delete(entries).where(eq(entries.date, input.date));
    return;
  }
  const at = now.toISOString();
  await db
    .insert(entries)
    .values({ date: input.date, body: plan.body, createdAt: at, updatedAt: at })
    .onConflictDoUpdate({ target: entries.date, set: { body: plan.body, updatedAt: at } });
}

/** Dates with an entry between `from` and `to`, inclusive. */
export async function listEntryDates(range: { from: string; to: string }): Promise<Array<string>> {
  const rows = await db
    .select({ date: entries.date })
    .from(entries)
    .where(and(gte(entries.date, range.from), lte(entries.date, range.to)))
    .orderBy(asc(entries.date));
  return rows.map((row) => row.date);
}
