# uuu

Personal, single-user diary web app (TanStack Start + React + Base UI + Cloudflare D1).

## Project docs

Read the relevant doc in `docs/agents/` before touching the code.

- [overview](docs/agents/overview.md) — purpose, scope, what the first version leaves out
- [architecture](docs/agents/architecture.md) — stack, tooling, deploy
- [auth](docs/agents/auth.md) — Cloudflare Access, the only auth; keeping it the only entrance
- [content-model](docs/agents/content-model.md) — entries, dates, save rules
- [ui](docs/agents/ui.md) — routes, entry page, draft, calendar popup
- [glossary](docs/agents/glossary.md) — domain terms

## Rules

- Use pnpm; tool versions come from `mise.toml`.
- Generated, don't edit: `src/routeTree.gen.ts` (committed), `worker-configuration.d.ts` (ignored; `wrangler types`).
- Schema changes: edit `db/schema.ts`, then `pnpm db:generate`; never hand-write or reorder files in `db/migrations/`.
- Import `src/lib/entries.ts` (D1) only from `src/server/`.
