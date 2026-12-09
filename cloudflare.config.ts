import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "38035c548aec8b9f948bc536e211c678",
  worker: {
    name: "uuu",
    compatibilityDate: "2026-02-24",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Cloudflare Access on this hostname is the only auth: no other URL may reach the Worker (docs/agents/auth.md).
    workersDev: false,
    previewUrls: false,
    domains: ["uuu.tkoyasak.dev"],
    env: {
      // Migrations: db/migrations, applied by the db:migrate scripts in package.json.
      DB: bindings.d1({ name: "uuu-db", id: "3dee64e6-1158-459c-ab9a-c9b899cd8a8d" }),
    },
  },
});
