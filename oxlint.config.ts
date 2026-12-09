import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, "src/routeTree.gen.ts", ".cloudflare/**"],
  overrides: [
    {
      // TanStack Router redirects by throwing `redirect()`, which is not an Error.
      files: ["src/server/**", "src/routes/**"],
      rules: { "typescript/only-throw-error": "off" },
    },
  ],
});
