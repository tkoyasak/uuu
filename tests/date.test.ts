import { describe, expect, it } from "vite-plus/test";
import { formatEntryDate, isEntryDate, isOpenableDate, todayIn } from "../src/libraries/date";

describe("todayIn", () => {
  it("uses Asia/Tokyo, so 15:00 UTC is already the next day", () => {
    expect(todayIn(new Date("2026-12-08T14:59:59Z"))).toBe("2026-12-08");
    expect(todayIn(new Date("2026-12-08T15:00:00Z"))).toBe("2026-12-09");
  });
});

describe("isEntryDate", () => {
  it("accepts real days as YYYY-MM-DD", () => {
    expect(isEntryDate("2026-12-08")).toBe(true);
    expect(isEntryDate("2024-02-29")).toBe(true);
  });

  it("rejects impossible days and other formats", () => {
    for (const value of [
      "2026-02-29",
      "2026-13-01",
      "2026-12-32",
      "2026-1-08",
      "20261208",
      "",
      "abc",
      "/2026-12-08",
    ]) {
      expect(isEntryDate(value), value).toBe(false);
    }
  });
});

describe("isOpenableDate", () => {
  it("allows today and the past but never the future (a diary, not a planner)", () => {
    expect(isOpenableDate("2026-12-08", "2026-12-08")).toBe(true);
    expect(isOpenableDate("2020-01-01", "2026-12-08")).toBe(true);
    expect(isOpenableDate("2026-12-09", "2026-12-08")).toBe(false);
  });

  it("rejects invalid dates", () => {
    expect(isOpenableDate("2026-02-30", "2026-12-08")).toBe(false);
  });
});

describe("formatEntryDate", () => {
  it("formats as the date plus the English weekday of that calendar day", () => {
    expect(formatEntryDate("2026-12-08")).toBe("2026-12-08 Tue");
  });
});
