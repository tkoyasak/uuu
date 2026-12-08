# Architecture

- **Framework**: [Void](https://void.cloud) (`void`, `@void/solid`), Vite+
  toolchain (`vp`). Read `node_modules/void/docs/` before using a Void API.
- **UI**: Solid 1.9. Void's Solid adapter peers on `solid-js ^1.9`; Solid 2 is
  not supported yet (voidzero-dev/void#878), so neither are Solid-2-only
  libraries such as Kobalte 2.
- **App shape**: pages mode. Each page in `pages/` has a `.server.ts` with a
  `loader` (read) and an `action` (form submit). No separate `routes/` API is
  needed for the diary itself.
- **Runtime**: Cloudflare Workers (Workers Free), deployed to the owner's own
  account.
- **Database**: Cloudflare D1 through Void's Drizzle integration
  (`db/schema.ts`, `void db generate`, migrations applied by `void deploy`).
- **Storage (later)**: R2 via `void/storage`, for images.
- **Calendar**: Ark UI Solid (`@ark-ui/solid`) DatePicker, with
  `@internationalized/date` for its date values.
- **Code layout**: pure logic in `src/lib/` (dates, save rule, draft), DB access in `src/lib/entries.ts`, UI in `pages/` and
  `src/components/`, tests in `tests/`. `routes/api/entry-dates.ts` is the
  only API route (calendar dots).
- **Tests**: Vitest, core logic only: date handling, save rules (empty body deletes). No E2E tests.

## Routing constraint

`pages/[date].tsx` sits at the root, so it captures every single-segment path
that reaches the app — including static files and, in dev, Vite's
`/@solid-refresh`. Therefore:

- Static files live under `public/app/` (two segments), never directly in
  `public/`.
- Solid HMR is off (`voidSolid({ solid: { hot: false } })` in
  `vite.config.ts`); edits trigger full reloads in dev.

## Tooling

- Checks: `vp test`, `vp lint`, `pnpm exec tsc --noEmit -p .`, `pnpm build`.
- `hono` is pinned to the exact version `void` depends on: pages throw
  `HTTPException` from it, and Void only recognizes its own copy. Bump both
  together.
- `mise.toml` pins Node and pnpm. Use pnpm (via `vp`) — not npm, bun or yarn.
- The owner's pnpm config enforces `minimumReleaseAge` (7 days) and
  `trustPolicy: no-downgrade`; a newly published version may be skipped or
  rejected. `pnpm-workspace.yaml` holds the narrow `trustPolicyExclude`
  entries.
- `void.lock.json` is committed (resource IDs); `.void-wrangler.jsonc` and
  `.cloudflare/` are generated and ignored.

## Deploy

- Manual: `void deploy` from the owner's machine. No GitHub Actions workflow.
- Production host: `uuu.tkoyasak.dev` (Custom Domain), `workers_dev` off. See
  [auth.md](auth.md) for deploying behind Access.
