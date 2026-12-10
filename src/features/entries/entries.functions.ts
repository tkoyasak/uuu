import { redirect } from "@tanstack/solid-router";
import { createServerFn } from "@tanstack/solid-start";
import { todayIn } from "../../libraries/date";
import { entryDatesInput, entryPageInput, saveEntryInput } from "./entries";
import { listEntryDates, openEntryPage, saveEntry } from "./entries.server";

/** Redirect to today's entry page; "today" is always the server's ({@link todayIn}). */
export const redirectToToday = createServerFn().handler(() => {
  throw redirect({ to: "/$date", params: { date: todayIn() } });
});

/** The entry page's data. Malformed or future dates redirect to today. */
export const loadEntryPage = createServerFn()
  .validator(entryPageInput)
  .handler(async ({ data: date }) => {
    const today = todayIn();
    const page = await openEntryPage(date, today);
    if (page === null) {
      throw redirect({ to: "/$date", params: { date: today } });
    }
    return page;
  });

export const saveEntryBody = createServerFn({ method: "POST" })
  .validator(saveEntryInput)
  .handler(({ data }) => saveEntry(data, todayIn(), new Date()));

/** Dates with an entry in a range, for the calendar's dots. */
export const fetchEntryDates = createServerFn()
  .validator(entryDatesInput)
  .handler(({ data }) => listEntryDates(data));
