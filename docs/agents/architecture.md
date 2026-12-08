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
- **Calendar**: Ark UI Solid (`@ark-ui/solid`) DatePicker.
- **Tests**: Vitest, core logic only: Access JWT verification, date handling,
  save rules (empty body deletes). No E2E tests.

## Tooling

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
