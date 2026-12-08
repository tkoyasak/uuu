import { beforeAll, describe, expect, it } from "vite-plus/test";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import type { JWTVerifyGetKey } from "jose";
import { accessGate } from "../src/lib/access";

const teamDomain = "https://team.cloudflareaccess.com";
const aud = "aud-tag";

let keys: JWTVerifyGetKey;
let privateKey: CryptoKey;
let otherPrivateKey: CryptoKey;

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  privateKey = pair.privateKey;
  otherPrivateKey = (await generateKeyPair("RS256")).privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "k1", alg: "RS256" };
  keys = createLocalJWKSet({ keys: [jwk] });
});

function sign(claims: { iss?: string; aud?: string; exp?: string | number }, key = privateKey) {
  return new SignJWT({ email: "me@example.com" })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(claims.iss ?? teamDomain)
    .setAudience(claims.aud ?? aud)
    .setIssuedAt()
    .setExpirationTime(claims.exp ?? "1h")
    .sign(key);
}

const gate = (
  token: string | undefined,
  overrides: Partial<Parameters<typeof accessGate>[0]> = {},
) => accessGate({ dev: false, token, teamDomain, aud, keys, ...overrides });

describe("accessGate", () => {
  it("allows a valid Access JWT", async () => {
    expect(await gate(await sign({}))).toBe(true);
  });

  it("denies a missing header, so a route that bypasses Access does not leak the diary", async () => {
    expect(await gate(undefined)).toBe(false);
  });

  it("denies an expired token", async () => {
    expect(await gate(await sign({ exp: Math.floor(Date.now() / 1000) - 60 }))).toBe(false);
  });

  it("denies a token for another Access application", async () => {
    expect(await gate(await sign({ aud: "other-app" }))).toBe(false);
  });

  it("denies a token from another team", async () => {
    expect(await gate(await sign({ iss: "https://evil.cloudflareaccess.com" }))).toBe(false);
  });

  it("denies a token signed by an unknown key", async () => {
    expect(await gate(await sign({}, otherPrivateKey))).toBe(false);
  });

  it("fails closed when the Worker is missing its Access config", async () => {
    const token = await sign({});
    expect(await gate(token, { teamDomain: undefined })).toBe(false);
    expect(await gate(token, { aud: undefined })).toBe(false);
  });

  it("skips verification only on the local dev server", async () => {
    expect(await gate(undefined, { dev: true, teamDomain: undefined, aud: undefined })).toBe(true);
  });
});
