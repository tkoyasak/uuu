import { precompile } from "@ark/aot/unplugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import stylex from "@stylexjs/unplugin/vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig, lazyPlugins } from "vite-plus";
import { lintConfig } from "./lint/config";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["src/routeTree.gen.ts", "db/migrations/**"],
  },
  lint: lintConfig,
  resolve: { tsconfigPaths: true },
  // @ui-sdk/solid must share the app's copy of the core, or its components throw in dev.
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  environments: {
    ssr: {
      optimizeDeps: { include: ["@solidjs/web"] },
    },
  },
  // oxlint-disable-next-line typescript/no-unsafe-return -- @stylexjs/unplugin types every plugin as any.
  plugins: lazyPlugins(() => [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    stylex(),
    solid({ ssr: true }),
    precompile.vite({ prune: false }),
  ]),
});
