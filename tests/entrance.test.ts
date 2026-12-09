import { expect, it } from "vite-plus/test";
import config from "../cloudflare.config";

// Cloudflare Access on uuu.tkoyasak.dev is the only auth (docs/agents/auth.md).
// Any other URL that reaches the Worker serves the diary without login.
it("keeps the Access-protected Custom Domain the only way to reach the Worker", () => {
  expect(config.worker).toMatchObject({ workersDev: false, previewUrls: false });
  expect(config.worker.domains).toEqual(["uuu.tkoyasak.dev"]);
  expect(config.worker).not.toHaveProperty("routes");
});
