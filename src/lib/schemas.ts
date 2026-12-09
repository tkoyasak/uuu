import { type } from "arktype";
import { isEntryDate } from "./date";

// Kept apart from src/server/: @ark/aot can't precompile definitions in modules TanStack Start rewrites.

const entryDate = type("string").narrow(
  (value, ctx) => isEntryDate(value) || ctx.mustBe("a date as YYYY-MM-DD"),
);

export const entryPageInput = type("string");

export const saveEntryInput = type({ date: "string", body: "string <= 200000" });

export const entryDatesInput = type({ from: entryDate, to: entryDate });
