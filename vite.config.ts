import { precompile } from "@ark/aot/unplugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["src/routeTree.gen.ts", "db/migrations/**"],
  },
  lint: {
    extends: [cloudflareLint],
    env: cloudflareLint.env,
    ignorePatterns: [...cloudflareLint.ignorePatterns, "src/routeTree.gen.ts", ".cloudflare/**"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    overrides: [
      {
        // TanStack Router redirects by throwing `redirect()`, which is not an Error.
        files: ["src/server/**", "src/routes/**"],
        rules: { "typescript/only-throw-error": "off" },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  resolve: { tsconfigPaths: true },
  plugins: lazyPlugins(() => [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    precompile.vite({ prune: false }),
    viteReact(),
  ]),
});
