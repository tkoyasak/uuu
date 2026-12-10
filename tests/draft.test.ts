import { describe, expect, it } from "vite-plus/test";
import { parseDraft, shouldOfferRestore } from "../src/features/editor/draft";

describe("parseDraft", () => {
  it("reads a stored draft", () => {
    expect(parseDraft('{"body":"a","savedAt":"2026-12-08T00:00:00.000Z"}')).toEqual({
      body: "a",
      savedAt: "2026-12-08T00:00:00.000Z",
    });
  });

  it("drops missing or corrupt drafts", () => {
    expect(parseDraft(null)).toBeNull();
    expect(parseDraft("{")).toBeNull();
    expect(parseDraft('{"body":1}')).toBeNull();
  });

  it("drops a draft whose savedAt isn't an ISO timestamp, since restore compares it as text", () => {
    expect(parseDraft('{"body":"a","savedAt":"yesterday"}')).toBeNull();
  });
});

describe("shouldOfferRestore", () => {
  const saved = { body: "saved", updatedAt: "2026-12-08T10:00:00.000Z" };

  it("offers a draft typed after the last save", () => {
    expect(shouldOfferRestore({ body: "newer", savedAt: "2026-12-08T11:00:00.000Z" }, saved)).toBe(
      true,
    );
  });

  it("ignores a draft older than the last save (e.g. saved later from another device)", () => {
    expect(shouldOfferRestore({ body: "older", savedAt: "2026-12-08T09:00:00.000Z" }, saved)).toBe(
      false,
    );
  });

  it("ignores a draft identical to what the server has", () => {
    expect(shouldOfferRestore({ body: "saved", savedAt: "2026-12-08T11:00:00.000Z" }, saved)).toBe(
      false,
    );
  });

  it("offers a non-empty draft when the date has no entry yet", () => {
    expect(shouldOfferRestore({ body: "x", savedAt: "2026-12-08T11:00:00.000Z" }, null)).toBe(true);
    expect(shouldOfferRestore({ body: "", savedAt: "2026-12-08T11:00:00.000Z" }, null)).toBe(false);
  });

  it("does nothing without a draft", () => {
    expect(shouldOfferRestore(null, saved)).toBe(false);
  });
});
