import { decode, verifyWithJwks } from "hono/jwt";
import { z } from "zod";

export const ACCESS_JWT_HEADER = "Cf-Access-Jwt-Assertion";

export type Jwk = NonNullable<Parameters<typeof verifyWithJwks>[1]["keys"]>[number];

/** Returns the team's signing keys, which must include `kid` when the team still uses it. */
export type KeyLookup = (issuer: string, kid: string) => Promise<Array<Jwk>>;

export interface AccessGateInput {
  /** Local dev server: verification is skipped. Never true in a deployed Worker. */
  dev: boolean;
  /** The `Cf-Access-Jwt-Assertion` header. */
  token: string | undefined;
  /** Team origin, e.g. `https://<team>.cloudflareaccess.com`. */
  teamDomain: string | undefined;
  /** The Access application's AUD tag. */
  aud: string | undefined;
  /** Signing keys; defaults to the team's JWKS, cached per isolate. */
  keys?: KeyLookup;
}

const jwksSchema = z.object({ keys: z.array(z.looseObject({ kid: z.string() })) });

async function fetchTeamKeys(issuer: string): Promise<Array<Jwk>> {
  const response = await fetch(new URL("/cdn-cgi/access/certs", issuer));
  if (!response.ok) {
    throw new Error(`JWKS fetch failed: ${response.status}`);
  }
  return jwksSchema.parse(await response.json()).keys;
}

/**
 * Caches the last fetched JWKS and refetches only when a token names a `kid`
 * it lacks, i.e. after Access rotates its keys.
 */
export function createKeyCache(
  load: (issuer: string) => Promise<Array<Jwk>> = fetchTeamKeys,
): KeyLookup {
  let cached: { issuer: string; keys: Array<Jwk> } | undefined;
  return async (issuer, kid) => {
    if (cached?.issuer === issuer && cached.keys.some((key) => key.kid === kid)) {
      return cached.keys;
    }
    const keys = await load(issuer);
    cached = { issuer, keys };
    return keys;
  };
}

const teamKeys = createKeyCache();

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
    const { kid } = decode(input.token).header;
    if (typeof kid !== "string") {
      return false;
    }
    await verifyWithJwks(input.token, {
      keys: await (input.keys ?? teamKeys)(issuer, kid),
      allowedAlgorithms: ["RS256"],
      verification: { iss: issuer, aud: input.aud },
    });
    return true;
  } catch {
    return false;
  }
}
