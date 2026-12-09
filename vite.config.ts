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
    // prune: false — pruning can't follow the cloudflare:workers import or validators handed to
    // createServerFn().validator, so it only warns; building whole costs ~8 KB of the server bundle.
    precompile.vite({ prune: false }),
    viteReact(),
  ],
});
