import { readFileSync } from "node:fs";
import { parse } from "jsonc-parser";
import { expect, it } from "vitest";

// Cloudflare Access on uuu.tkoyasak.dev is the only auth (docs/agents/auth.md).
// Any other URL that reaches the Worker serves the diary without login.
it("keeps the Access-protected Custom Domain the only way to reach the Worker", () => {
  const config = parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  expect(config).toMatchObject({ workers_dev: false, preview_urls: false });
  expect(config.routes).toEqual([{ pattern: "uuu.tkoyasak.dev", custom_domain: true }]);
  expect(config).not.toHaveProperty("env");
});
