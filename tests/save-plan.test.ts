import { expect, it } from "vite-plus/test";
import { planSave } from "../src/lib/save-plan";

it("deletes the entry when the body is blank, so there is no separate delete button", () => {
  expect(planSave("")).toEqual({ kind: "delete" });
  expect(planSave("  \n\t ")).toEqual({ kind: "delete" });
});

it("stores the body verbatim, including surrounding whitespace", () => {
  expect(planSave("  今日は晴れ\n")).toEqual({ kind: "upsert", body: "  今日は晴れ\n" });
});
