import { expect, it } from "vite-plus/test";
import config from "../void.config";

// Cloudflare Access on uuu.tkoyasak.dev is the only auth (docs/agents/auth.md).
// Any other URL that reaches the Worker serves the diary without login.
it("keeps the Access-protected Custom Domain the only way to reach the Worker", () => {
  expect(config.cloudflare).toMatchObject({ workers_dev: false, preview_urls: false });
  expect(config.cloudflare?.routes).toEqual([{ pattern: "uuu.tkoyasak.dev", custom_domain: true }]);
});
