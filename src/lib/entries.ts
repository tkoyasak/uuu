import { env } from "cloudflare:workers";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { entries } from "../../db/schema";
import type { SavedEntry } from "./draft";
import { planSave } from "./save-plan";

// Server-only: reached through the server functions in src/server/entries.ts.
const db = drizzle(env.DB);

export async function getEntry(date: string): Promise<SavedEntry | null> {
  const [row] = await db
    .select({ body: entries.body, updatedAt: entries.updatedAt })
    .from(entries)
    .where(eq(entries.date, date));
  return row ?? null;
}

/** Upserts the entry, or deletes it when the body is blank. */
export async function saveEntry(date: string, body: string, now: Date = new Date()): Promise<void> {
  const plan = planSave(body);
  if (plan.kind === "delete") {
    await db.delete(entries).where(eq(entries.date, date));
    return;
  }
  const at = now.toISOString();
  await db
    .insert(entries)
    .values({ date, body: plan.body, createdAt: at, updatedAt: at })
    .onConflictDoUpdate({ target: entries.date, set: { body: plan.body, updatedAt: at } });
}

/** Dates with an entry between `from` and `to`, inclusive. */
export async function listEntryDates(from: string, to: string): Promise<Array<string>> {
  const rows = await db
    .select({ date: entries.date })
    .from(entries)
    .where(and(gte(entries.date, from), lte(entries.date, to)))
    .orderBy(asc(entries.date));
  return rows.map((row) => row.date);
}
