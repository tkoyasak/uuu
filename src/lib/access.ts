import { createRemoteJWKSet, jwtVerify } from "jose";
import type { JWTVerifyGetKey } from "jose";

export const ACCESS_JWT_HEADER = "Cf-Access-Jwt-Assertion";

export interface AccessGateInput {
  /** Local dev server: verification is skipped. Never true in a deployed Worker. */
  dev: boolean;
  /** The `Cf-Access-Jwt-Assertion` header. */
  token: string | undefined;
  /** Team origin, e.g. `https://<team>.cloudflareaccess.com`. */
  teamDomain: string | undefined;
  /** The Access application's AUD tag. */
  aud: string | undefined;
  /** Signing keys; defaults to the team's remote JWKS. */
  keys?: JWTVerifyGetKey;
}

const remoteKeys = new Map<string, JWTVerifyGetKey>();

function teamKeys(issuer: string): JWTVerifyGetKey {
  let keys = remoteKeys.get(issuer);
  if (!keys) {
    keys = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer));
    remoteKeys.set(issuer, keys);
  }
  return keys;
}

/** Whether a request may pass. Fails closed outside dev when config or token is missing or invalid. */
export async function accessGate(input: AccessGateInput): Promise<boolean> {
  if (input.dev) {
    return true;
  }
  if (!input.teamDomain || !input.aud || !input.token) {
    return false;
  }
  const issuer = new URL(input.teamDomain).origin;
  try {
    await jwtVerify(input.token, input.keys ?? teamKeys(issuer), {
      issuer,
      audience: input.aud,
      algorithms: ["RS256"],
    });
    return true;
  } catch {
    return false;
  }
}
