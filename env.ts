import { defineEnv, string, url } from "void/env";

export default defineEnv({
  /** Cloudflare Access team origin, e.g. https://<team>.cloudflareaccess.com. Unset → every request is denied in production. */
  ACCESS_TEAM_DOMAIN: url().optional(),
  /** AUD tag of the Access application protecting uuu.tkoyasak.dev. */
  ACCESS_AUD: string().optional(),
});
