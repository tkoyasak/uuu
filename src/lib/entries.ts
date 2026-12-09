import { env } from "cloudflare:workers";
import deleteEntry from "../../db/queries/delete_entry.sql";
import selectEntry from "../../db/queries/get_entry.sql";
import selectEntryDates from "../../db/queries/list_entry_dates.sql";
import upsertEntry from "../../db/queries/upsert_entry.sql";
import type { SavedEntry } from "./draft";
import { planSave } from "./save-plan";

// Server-only: reached through the server functions in src/server/entries.ts.

export function getEntry(date: string): Promise<SavedEntry | null> {
  return selectEntry.run(env.DB, { date });
}

/** Upserts the entry, or deletes it when the body is blank. */
export async function saveEntry(date: string, body: string, now: Date = new Date()): Promise<void> {
  const plan = planSave(body);
  if (plan.kind === "delete") {
    await deleteEntry.run(env.DB, { date });
    return;
  }
  await upsertEntry.run(env.DB, { date, body: plan.body, at: now.toISOString() });
}

/** Dates with an entry between `from` and `to`, inclusive. */
export async function listEntryDates(from: string, to: string): Promise<Array<string>> {
  const rows = await selectEntryDates.run(env.DB, { from, to });
  return rows.map((row) => row.date);
}
