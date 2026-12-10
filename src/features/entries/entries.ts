import { type } from "arktype";
import { EntryDate } from "../../libraries/date";

// Kept apart from entries.functions.ts: @ark/aot can't precompile definitions in modules TanStack Start rewrites.

/** What the server has for an entry date, or `null` when there is no entry. */
export interface SavedEntry {
  body: string;
  updatedAt: string;
}

export const entryPageInput = type("string");

export const saveEntryInput = type({ date: EntryDate, body: "string <= 200000" });

export const entryDatesInput = type({ from: EntryDate, to: EntryDate });

export type SavePlan = { kind: "delete" } | { kind: "upsert"; body: string };

/** Saving a blank body deletes the entry; anything else is stored verbatim. */
export function planSave(body: string): SavePlan {
  return body.trim() === "" ? { kind: "delete" } : { kind: "upsert", body };
}
