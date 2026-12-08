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

- A global middleware (`middleware/`) verifies the `Cf-Access-Jwt-Assertion`
  header on every request against the team's JWKS
  (`https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`), checking
  signature, `aud` (the Access application AUD tag), issuer and expiry.
  Missing or invalid → 403.
- Team domain and AUD tag come from Worker variables, not code.
- Local dev (`vp dev`) skips verification; production must never skip it.
- Covered by Vitest (valid, expired, wrong `aud`, missing header, dev skip).

## Deploying behind Access

`void deploy` runs readiness checks against the live hostname. With
`workers_dev` off, set `CF_ACCESS_READINESS_ORIGIN=https://uuu.tkoyasak.dev`
and supply Access credentials (`CF_ACCESS_TOKEN` from
`cloudflared access token`, or a service token via `CF_ACCESS_CLIENT_ID` /
`CF_ACCESS_CLIENT_SECRET`). See
`node_modules/void/docs/integrations/cloudflare.md#cloudflare-access`.
