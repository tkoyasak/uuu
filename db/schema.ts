import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const entries = sqliteTable("entries", {
  /** Entry date, `YYYY-MM-DD` in Asia/Tokyo. One entry per date. */
  date: text("date").primaryKey(),
  /** Markdown by convention, stored verbatim. */
  body: text("body").notNull(),
  /** ISO timestamps, set by the app. */
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
