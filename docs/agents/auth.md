# Authentication

There are no in-app accounts and no auth code in the Worker. Void's built-in
Better Auth is not used. Cloudflare Access in front of the hostname is the
only protection, so the Worker must not be reachable any other way.

## Cloudflare Access

- A Cloudflare Access self-hosted application covers the whole hostname
  `uuu.tkoyasak.dev` (no path restriction).
- Login: One-time PIN to the owner's email. Session duration: 1 month (the
  iPhone home-screen app keeps cookies separate from Safari, so short sessions
  mean frequent logins).
- The Worker trusts every request it receives and does not check the
  `Cf-Access-Jwt-Assertion` header.

## No other way in

`cloudflare` in `void.config.ts` keeps Access the only entrance:

- `workers_dev: false` — no `*.workers.dev` URL.
- `preview_urls: false` — no per-version preview URLs.
- `routes` holds exactly one Custom Domain, `uuu.tkoyasak.dev`.

Adding a route or domain, turning either URL back on, or narrowing the Access
application's path exposes the diary without login. `tests/entrance.test.ts`
pins the config side; the Access application itself lives in the Cloudflare
dashboard and is not checked by any test.

## Local

`vp dev` and `vp preview` run without Access and serve everything.

## Deploying behind Access

`void deploy` ends with a readiness check against `https://uuu.tkoyasak.dev`,
which Access blocks without credentials. Pass the owner's own Access token
(`cloudflared` comes from `mise.toml`):

```sh
cloudflared access login https://uuu.tkoyasak.dev   # when the token (valid 7 days) has expired
CF_ACCESS_TOKEN="$(cloudflared access token --app=https://uuu.tkoyasak.dev)" \
CF_ACCESS_READINESS_ORIGIN=https://uuu.tkoyasak.dev \
  pnpm exec void deploy
```

No service token exists: it would be a long-lived way into the diary that
skips login. See
`node_modules/void/docs/integrations/cloudflare.md#cloudflare-access`.
