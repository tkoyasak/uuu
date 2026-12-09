import { type } from "arktype";
import { EntryDate } from "./date";

// Kept apart from src/server/: @ark/aot can't precompile definitions in modules TanStack Start rewrites.

export const entryPageInput = type("string");

export const saveEntryInput = type({ date: EntryDate, body: "string <= 200000" });

export const entryDatesInput = type({ from: EntryDate, to: EntryDate });
