import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isEntryDate, isOpenableDate, todayIn } from "../lib/date";
import { getEntry, listEntryDates, saveEntry } from "../lib/entries";

const entryDate = z.string().refine(isEntryDate, "Expected YYYY-MM-DD");

/** Redirect to today's entry page; "today" is always the server's ({@link todayIn}). */
export const redirectToToday = createServerFn().handler(() => {
  throw redirect({ to: "/$date", params: { date: todayIn() } });
});

/** The entry page's data. Malformed or future dates redirect to today. */
export const loadEntryPage = createServerFn()
  .validator(z.string())
  .handler(async ({ data: date }) => {
    const today = todayIn();
    if (!isOpenableDate(date, today)) {
      throw redirect({ to: "/$date", params: { date: today } });
    }
    return { date, today, entry: await getEntry(date) };
  });

export const saveEntryBody = createServerFn({ method: "POST" })
  .validator(z.object({ date: z.string(), body: z.string().max(200_000) }))
  .handler(async ({ data }) => {
    if (!isOpenableDate(data.date, todayIn())) {
      throw new Error("この日付には保存できません");
    }
    await saveEntry(data.date, data.body);
  });

/** Dates with an entry in a range, for the calendar's dots. */
export const fetchEntryDates = createServerFn()
  .validator(z.object({ from: entryDate, to: entryDate }))
  .handler(({ data }) => listEntryDates(data.from, data.to));
