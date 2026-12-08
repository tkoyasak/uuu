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
  const response = await fetch(new URL("/cdn-cgi/access/certs", issuer), {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`JWKS fetch failed: ${response.status}`);
  }
  return jwksSchema.parse(await response.json()).keys;
}

export interface KeyCacheOptions {
  load?: (issuer: string) => Promise<Array<Jwk>>;
  /** Clock in milliseconds; injectable for tests. */
  now?: () => number;
  /** Keys older than this are refetched, so keys Access removed stop verifying. */
  maxAgeMs?: number;
  /** An unknown `kid` triggers a refetch at most this often. */
  cooldownMs?: number;
}

/**
 * Caches the team's JWKS per isolate, with jose's `createRemoteJWKSet` defaults:
 * refetch after 10 minutes, or on an unknown `kid` at most every 30 seconds.
 */
export function createKeyCache({
  load = fetchTeamKeys,
  now = Date.now,
  maxAgeMs = 600_000,
  cooldownMs = 30_000,
}: KeyCacheOptions = {}): KeyLookup {
  let cached: { issuer: string; keys: Array<Jwk>; fetchedAt: number } | undefined;
  const refetch = async (issuer: string) => {
    const keys = await load(issuer);
    cached = { issuer, keys, fetchedAt: now() };
    return keys;
  };
  return async (issuer, kid) => {
    if (cached?.issuer !== issuer || now() - cached.fetchedAt >= maxAgeMs) {
      return refetch(issuer);
    }
    const known = cached.keys.some((key) => key.kid === kid);
    if (!known && now() - cached.fetchedAt >= cooldownMs) {
      return refetch(issuer);
    }
    return cached.keys;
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
