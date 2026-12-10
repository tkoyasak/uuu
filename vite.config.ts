import { precompile } from "@ark/aot/unplugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import stylex from "@stylexjs/unplugin/vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solid from "@solidjs/vite-plugin";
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
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "@stylexjs", specifier: "@stylexjs/eslint-plugin" },
      { name: "@ark/aot", specifier: "./lint/ark-aot.js" },
    ],
    rules: {
      // The shared config assumes React; its rules misread Solid's JSX (class, kebab-case SVG attributes).
      ...Object.fromEntries(
        Object.keys(cloudflareLint.rules ?? {})
          .filter((rule) => rule.startsWith("react/"))
          .map((rule) => [rule, "off"]),
      ),

      "vite-plus/prefer-vite-plus-imports": "error",

      "@ark/aot/precompilable": "error",
      "@ark/aot/warnings": "warn",

      "@stylexjs/valid-styles": "error",
      "@stylexjs/sort-keys": "error",
      "@stylexjs/valid-shorthands": "error",
      "@stylexjs/enforce-extension": "error",
      "@stylexjs/no-unused": "error",
      "@stylexjs/no-legacy-contextual-styles": "error",
      "@stylexjs/no-lookahead-selectors": "error",
      "@stylexjs/no-nonstandard-styles": "error",
      "@stylexjs/no-conflicting-props": "error",
    },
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
