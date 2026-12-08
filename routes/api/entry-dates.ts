import { defineHandler } from "void";
import { z } from "zod";
import { isEntryDate } from "../../src/lib/date";
import { listEntryDates } from "../../src/lib/entries";

const entryDate = z.string().refine(isEntryDate, "Expected YYYY-MM-DD");

/** Dates with an entry in a range, for the calendar's dots. */
export const GET = defineHandler.withValidator({
  query: z.object({ from: entryDate, to: entryDate }),
})(async (_c, { query }) => {
  return { dates: await listEntryDates(query.from, query.to) };
});
