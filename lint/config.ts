import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import type { OxlintConfig } from "vite-plus/lint";

export const lintConfig: OxlintConfig = {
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
};
