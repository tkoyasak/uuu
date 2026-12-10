import { describe, expect, it } from "vite-plus/test";
import { entryDatesInput, planSave, saveEntryInput } from "../src/features/entries/entries";

describe("entryDatesInput", () => {
  it("accepts a range of real days", () => {
    expect(entryDatesInput.allows({ from: "2026-12-01", to: "2026-12-31" })).toBe(true);
  });

  it("rejects impossible days, so the calendar query never reaches D1 with them", () => {
    expect(entryDatesInput.allows({ from: "2026-02-30", to: "2026-12-31" })).toBe(false);
    expect(entryDatesInput.allows({ from: "2026-12-01" })).toBe(false);
  });
});

describe("saveEntryInput", () => {
  it("caps the body at 200,000 characters", () => {
    expect(saveEntryInput.allows({ date: "2026-12-08", body: "a".repeat(200_000) })).toBe(true);
    expect(saveEntryInput.allows({ date: "2026-12-08", body: "a".repeat(200_001) })).toBe(false);
  });

  it("rejects a malformed date before the handler runs", () => {
    expect(saveEntryInput.allows({ date: "2026-12-8", body: "a" })).toBe(false);
  });
});

describe("planSave", () => {
  it("deletes the entry when the body is blank, so there is no separate delete button", () => {
    expect(planSave("")).toEqual({ kind: "delete" });
    expect(planSave("  \n\t ")).toEqual({ kind: "delete" });
  });

  it("stores the body verbatim, including surrounding whitespace", () => {
    expect(planSave("  今日は晴れ\n")).toEqual({ kind: "upsert", body: "  今日は晴れ\n" });
  });
});
