# Authentication

There are no in-app accounts. Void's built-in Better Auth is not used.

## Cloudflare Access

- The app is served only at `uuu.tkoyasak.dev`, protected by a Cloudflare
  Access self-hosted application.
- Login: One-time PIN to the owner's email. Session duration: 1 month (the
  iPhone home-screen app keeps cookies separate from Safari, so short sessions
  mean frequent logins).
- `workers_dev` and preview URLs are disabled so nothing bypasses Access.

## JWT verification in the Worker

- `middleware/01.access.ts` (logic in `src/lib/access.ts`) verifies the `Cf-Access-Jwt-Assertion`
  header on every request against the team's JWKS
  (`https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`), checking
  signature, `aud` (the Access application AUD tag), issuer and expiry.
  Missing or invalid → 403.
- Verification uses Hono's `verifyWithJwks` (`hono/jwt`). The JWKS is cached
  per isolate (`createKeyCache`): refetched after 10 minutes, or for an
  unknown `kid` at most every 30 seconds; fetches time out after 5 seconds.
- Team domain and AUD tag are `ACCESS_TEAM_DOMAIN` (team origin URL) and
  `ACCESS_AUD`, declared in `env.ts` and set with `void secret put`. They are
  optional in the schema so local dev runs without them; when unset in
  production every request gets 403.
- The middleware runs before static assets too (Void apps with Pages run the
  Worker first), so every path needs the Access JWT.
- Local dev (`vp dev`, `import.meta.env.DEV`) skips verification; production
  must never skip it. `vp preview` is a production build, so it returns 403
  locally.
- Covered by Vitest (valid, expired, wrong `aud`, missing header, dev skip).

## Deploying behind Access

`void deploy` runs readiness checks against the live hostname. With
`workers_dev` off, set `CF_ACCESS_READINESS_ORIGIN=https://uuu.tkoyasak.dev`
and supply Access credentials (`CF_ACCESS_TOKEN` from
`cloudflared access token`, or a service token via `CF_ACCESS_CLIENT_ID` /
`CF_ACCESS_CLIENT_SECRET`). See
`node_modules/void/docs/integrations/cloudflare.md#cloudflare-access`.
