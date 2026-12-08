import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";
import { voidSolid } from "@void/solid/plugin";

export default defineConfig({
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [
      ...cloudflare.ignorePatterns,
      "**/dist/**",
      "**/.void/**",
      "**/.wrangler/**",
      "**/.cloudflare/**",
    ],
    overrides: [
      {
        "files": [
          "**/*.{jsx,tsx}"
        ],
        "rules": {
          "react/immutability": "off",
          "react/no-unknown-property": "off",
          "react/purity": "off",
          "react/rules-of-hooks": "off"
        }
      }
    ],
  },
  // Solid HMR requests /@solid-refresh, which the root-level pages/[date] route captures in dev.
  plugins: [voidPlugin(), voidSolid({ solid: { hot: false } })],
});
