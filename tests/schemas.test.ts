import { describe, expect, it } from "vite-plus/test";
import { entryDatesInput, saveEntryInput } from "../src/lib/schemas";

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
