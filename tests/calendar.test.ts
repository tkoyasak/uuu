import { describe, expect, it } from "vitest";
import { formatMonth, monthGrid, monthOf, monthRange, shiftMonth } from "../src/lib/calendar";

describe("shiftMonth", () => {
  it("crosses year boundaries both ways", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-05", 0)).toBe("2026-05");
  });
});

describe("monthRange", () => {
  it("ends on the month's real last day, leap years included", () => {
    expect(monthRange("2024-02")).toEqual({ from: "2024-02-01", to: "2024-02-29" });
    expect(monthRange("2026-02")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(monthRange("2026-12")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });
});

describe("monthGrid", () => {
  it("starts weeks on Sunday and pads other months' days with null", () => {
    // 2026-12-01 is a Tuesday.
    const grid = monthGrid("2026-12");
    expect(grid[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(grid.at(-1)).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null]);
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid.flat().filter((cell) => cell !== null)).toHaveLength(31);
  });

  it("needs only four weeks for a February that starts on Sunday", () => {
    expect(monthGrid("2026-02")).toHaveLength(4);
  });
});

it("formats and extracts months", () => {
  expect(monthOf("2026-12-08")).toBe("2026-12");
  expect(formatMonth("2026-03")).toBe("2026年3月");
});
