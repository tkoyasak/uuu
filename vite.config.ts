import { precompile } from "@ark/aot/unplugin";
import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart(),
    // After the router plugin (it splits route modules) and before react() (it rewrites them).
    // prune: false — src/lib/entries.ts imports cloudflare:workers, which turns pruning off anyway.
    precompile.vite({ prune: false }),
    viteReact(),
  ],
});
