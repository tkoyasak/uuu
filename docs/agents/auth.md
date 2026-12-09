# Authentication

There are no in-app accounts and no auth code in the Worker. Cloudflare
Access in front of the hostname is the only protection, so the Worker must not be reachable any other way.

## Cloudflare Access

- A Cloudflare Access self-hosted application covers the whole hostname
  `uuu.tkoyasak.dev` (no path restriction).
- Login: One-time PIN to the owner's email. Session duration: 1 month (the
  iPhone home-screen app keeps cookies separate from Safari, so short sessions
  mean frequent logins).
- The Worker trusts every request it receives and does not check the
  `Cf-Access-Jwt-Assertion` header.

## No other way in

`wrangler.jsonc` keeps Access the only entrance:

- `workers_dev: false` — no `*.workers.dev` URL.
- `preview_urls: false` — no per-version preview URLs.
- `routes` holds exactly one Custom Domain, `uuu.tkoyasak.dev`.

Adding a route or domain, turning either URL back on, or narrowing the Access
application's path exposes the diary without login. `tests/entrance.test.ts`
pins the config side; the Access application itself lives in the Cloudflare
dashboard and is not checked by any test.

## Local

`pnpm dev` and `pnpm preview` run without Access and serve everything.

## Deploying behind Access

`wrangler deploy` makes no request to the hostname, so Access does not get in
its way. No service token exists: it would be a long-lived way into the diary
that skips login. To open the deployed app from a script, use the owner's own
Access token (`cloudflared` comes from `mise.toml`):

```sh
cloudflared access login https://uuu.tkoyasak.dev   # when the token (valid 7 days) has expired
cloudflared access curl https://uuu.tkoyasak.dev/
```
