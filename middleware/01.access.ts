import { defineMiddleware } from "void";
import { env } from "void/env";
import { ACCESS_JWT_HEADER, accessGate } from "../src/lib/access";

// See docs/agents/auth.md: Access protects the hostname; this re-checks its JWT on every request.
export default defineMiddleware(async (c, next) => {
  const allowed = await accessGate({
    dev: import.meta.env.DEV,
    token: c.req.header(ACCESS_JWT_HEADER),
    teamDomain: env.ACCESS_TEAM_DOMAIN,
    aud: env.ACCESS_AUD,
  });
  if (!allowed) {
    return c.text("Forbidden", 403);
  }
  await next();
});
