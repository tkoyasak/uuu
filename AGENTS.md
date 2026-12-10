# uuu

Personal, single-user diary web app (TanStack Start + Solid 2 + ui-sdk + Cloudflare D1).

## Project docs

Read the relevant doc in `docs/agents/` before touching the code.

- [overview](docs/agents/overview.md) — purpose, scope, what the first version leaves out
- [architecture](docs/agents/architecture.md) — stack, tooling, deploy
- [auth](docs/agents/auth.md) — Cloudflare Access, the only auth; keeping it the only entrance
- [content-model](docs/agents/content-model.md) — entries, dates, save rules
- [ui](docs/agents/ui.md) — routes, entry page, draft, calendar popup
- [glossary](docs/agents/glossary.md) — domain terms

## Rules

- Use pnpm; Node and pnpm versions come from `devEngines` in `package.json`.
- Toolchain is Vite+ (`vp`): format, lint and staged rules live in `vite.config.ts`, not in oxlint/oxfmt config files. Run `pnpm check` before committing; the pre-commit hook runs `vp staged`.
- Cloudflare CLI is `cf` (`pnpm exec cf`), not wrangler; config is `cloudflare.config.ts`.
- Generated, don't edit: `src/routeTree.gen.ts` (committed), `.cloudflare/` (ignored; `cf workers types`, local state, build output).
- Schema changes: edit `db/schema.ts`, then `pnpm db:generate`; never hand-write or reorder files in `db/migrations/`.
- Code is split by feature under `src/features/`, with the runtime in the file suffix (`.functions`, `.server`, none); see [architecture](docs/agents/architecture.md). Name server-only modules `*.server.ts`: import protection then fails the build if one reaches the client bundle.
- Solid 2 is not 1.x: read `node_modules/solid-js/CHEATSHEET.md` before writing Solid code.
- Before using ui-sdk, read `node_modules/@ui-sdk/solid/docs/llms.txt`; to build a new component, also search `node_modules/@ui-sdk/solid/docs/core.md` by heading and read `rendering.md` next to it.
- Validation is ArkType (precompiled by `@ark/aot`), not zod. Define server function inputs in the feature's `<name>.ts`, never in `*.functions.ts`.
