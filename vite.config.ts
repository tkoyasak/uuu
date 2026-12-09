import { precompile } from "@ark/aot/unplugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import stylex from "@stylexjs/unplugin/vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import viteSolid from "@solidjs/vite-plugin";
import { defineConfig, lazyPlugins } from "vite-plus";
import type { Plugin } from "vite-plus";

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
    rules: {
      // The shared config assumes React; its rules misread Solid's JSX (class, kebab-case SVG attributes).
      ...Object.fromEntries(
        Object.keys(cloudflareLint.rules ?? {})
          .filter((rule) => rule.startsWith("react/"))
          .map((rule) => [rule, "off"]),
      ),
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        // TanStack Router redirects by throwing `redirect()`, which is not an Error.
        files: ["src/server/**", "src/routes/**"],
        rules: { "typescript/only-throw-error": "off" },
      },
      {
        files: ["vite.config.ts"],
        rules: { "typescript/no-unsafe-type-assertion": "off" },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  resolve: { tsconfigPaths: true },
  // @ui-sdk/solid must share the app's copy of the core, or its components throw in dev.
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  environments: {
    ssr: {
      optimizeDeps: { include: ["@solidjs/web"] },
    },
  },
  plugins: lazyPlugins(() => [
    stylex({
      cssInjectionTarget: (fileName: string) => /(^|\/)global-[\w-]+\.css$/.test(fileName),
    }) as Plugin,
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    precompile.vite({ prune: false }),
    viteSolid({ ssr: true }),
  ]),
});
