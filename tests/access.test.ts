import { sign } from "hono/jwt";
import { beforeAll, describe, expect, it } from "vite-plus/test";
import { accessGate, createKeyCache } from "../src/lib/access";
import type { Jwk, KeyLookup } from "../src/lib/access";

const teamDomain = "https://team.cloudflareaccess.com";
const aud = "aud-tag";

let publicKey: Jwk;
let privateKey: Jwk;
let otherPrivateKey: Jwk;

async function rsaPair(kid: string): Promise<{ publicKey: Jwk; privateKey: Jwk }> {
  const pair = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  );
  const meta = { kid, alg: "RS256" };
  return {
    publicKey: { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), ...meta },
    privateKey: { ...(await crypto.subtle.exportKey("jwk", pair.privateKey)), ...meta },
  };
}

beforeAll(async () => {
  ({ publicKey, privateKey } = await rsaPair("k1"));
  // Same kid, different key: a forged token must not verify.
  otherPrivateKey = (await rsaPair("k1")).privateKey;
});

const now = () => Math.floor(Date.now() / 1000);

function token(
  claims: { iss?: string; aud?: string | Array<string>; exp?: number } = {},
  key = privateKey,
) {
  return sign(
    {
      iss: claims.iss ?? teamDomain,
      aud: claims.aud ?? aud,
      iat: now(),
      exp: claims.exp ?? now() + 3600,
      email: "me@example.com",
    },
    key,
  );
}

const staticKeys: KeyLookup = async () => [publicKey];

const gate = (jwt: string | undefined, overrides: Partial<Parameters<typeof accessGate>[0]> = {}) =>
  accessGate({ dev: false, token: jwt, teamDomain, aud, keys: staticKeys, ...overrides });

describe("accessGate", () => {
  it("allows a valid Access JWT", async () => {
    expect(await gate(await token())).toBe(true);
  });

  it("allows aud as an array, which is how Access issues it", async () => {
    expect(await gate(await token({ aud: [aud] }))).toBe(true);
  });

  it("denies a missing header, so a route that bypasses Access does not leak the diary", async () => {
    expect(await gate(undefined)).toBe(false);
  });

  it("denies a malformed token", async () => {
    expect(await gate("not-a-jwt")).toBe(false);
  });

  it("denies an expired token", async () => {
    expect(await gate(await token({ exp: now() - 60 }))).toBe(false);
  });

  it("denies a token for another Access application", async () => {
    expect(await gate(await token({ aud: "other-app" }))).toBe(false);
  });

  it("denies a token from another team", async () => {
    expect(await gate(await token({ iss: "https://evil.cloudflareaccess.com" }))).toBe(false);
  });

  it("denies a token signed by an unknown key", async () => {
    expect(await gate(await token({}, otherPrivateKey))).toBe(false);
  });

  it("fails closed when the Worker is missing its Access config", async () => {
    const jwt = await token();
    expect(await gate(jwt, { teamDomain: undefined })).toBe(false);
    expect(await gate(jwt, { aud: undefined })).toBe(false);
  });

  it("skips verification only on the local dev server", async () => {
    expect(await gate(undefined, { dev: true, teamDomain: undefined, aud: undefined })).toBe(true);
  });
});

function setupKeyCache(responses: Array<Array<Jwk>>) {
  let clock = 0;
  let loads = 0;
  const lookup = createKeyCache({
    load: async () => responses[Math.min(loads++, responses.length - 1)],
    now: () => clock,
  });
  return {
    lookup,
    loads: () => loads,
    advance: (ms: number) => {
      clock += ms;
    },
  };
}

describe("createKeyCache", () => {
  it("fetches the JWKS once while it is fresh and the kid is known, so requests don't each refetch it", async () => {
    const { lookup, loads, advance } = setupKeyCache([[{ kid: "k1" }]]);
    await lookup(teamDomain, "k1");
    advance(599_999);
    await lookup(teamDomain, "k1");
    expect(loads()).toBe(1);
  });

  it("refetches after 10 minutes, so a key Access removed stops verifying", async () => {
    const { lookup, loads, advance } = setupKeyCache([[{ kid: "old" }], [{ kid: "new" }]]);
    await lookup(teamDomain, "old");
    advance(600_000);
    expect(await lookup(teamDomain, "old")).toEqual([{ kid: "new" }]);
    expect(loads()).toBe(2);
  });

  it("refetches for an unknown kid (Access rotated its keys) once the 30s cooldown has passed", async () => {
    const { lookup, loads, advance } = setupKeyCache([
      [{ kid: "old" }],
      [{ kid: "old" }, { kid: "new" }],
    ]);
    await lookup(teamDomain, "old");
    advance(30_000);
    expect(await lookup(teamDomain, "new")).toContainEqual({ kid: "new" });
    expect(loads()).toBe(2);
  });

  it("does not refetch for unknown kids within the cooldown, so forged tokens can't trigger a fetch each", async () => {
    const { lookup, loads, advance } = setupKeyCache([[{ kid: "k1" }]]);
    await lookup(teamDomain, "k1");
    advance(29_999);
    await lookup(teamDomain, "forged-1");
    await lookup(teamDomain, "forged-2");
    expect(loads()).toBe(1);
  });
});
