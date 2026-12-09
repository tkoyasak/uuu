import { precompile } from "@ark/aot/unplugin";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: the tests cover pure logic and must not boot the Workers runtime.
export default defineConfig({
  plugins: [precompile.vite()],
  test: { include: ["tests/**/*.test.ts"] },
});
