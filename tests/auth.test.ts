import { describe, expect, it } from "vitest";
import {
  createCsrfToken,
  createSessionToken,
  getDashboardPassword,
  getSessionSecret,
  isDashboardPasswordConfigured,
  verifyCsrfToken,
  verifyDashboardPassword,
  verifySessionToken,
} from "../lib/auth/password";
import { getAuthMode } from "../lib/auth/mode";
import {
  getOidcConfig,
  hasCompleteOidcCallbackState,
  isOidcClaimAllowed,
  normalizeReturnTo,
  oidcSubjectFromClaims,
} from "../lib/auth/oidc-config";

const env = { DASHBOARD_PASSWORD: "local-secret" };

describe("local auth", () => {
  it("detects configured and unconfigured password state", () => {
    expect(isDashboardPasswordConfigured(env)).toBe(true);
    expect(isDashboardPasswordConfigured({ DASHBOARD_PASSWORD: "" })).toBe(false);
    expect(getDashboardPassword({ DASHBOARD_PASSWORD: "  local-secret  " })).toBe("local-secret");
    expect(getSessionSecret({ SESSION_SECRET: "session-secret", DASHBOARD_PASSWORD: "local-secret" })).toBe("session-secret");
    expect(getSessionSecret({ DASHBOARD_PASSWORD: "local-secret" })).toBe("local-secret");
  });

  it("verifies dashboard passwords without exposing the configured value", async () => {
    expect(await verifyDashboardPassword("local-secret", env)).toBe(true);
    expect(await verifyDashboardPassword("wrong", env)).toBe(false);
    expect(await verifyDashboardPassword("anything", {})).toBe(false);
  });

  it("creates and verifies signed session tokens", async () => {
    const token = await createSessionToken(env, Date.parse("2026-06-04T00:00:00Z"));
    expect(await verifySessionToken(token, env, Date.parse("2026-06-04T00:01:00Z"))).toBe(true);
    expect(await verifySessionToken(`${token}x`, env, Date.parse("2026-06-04T00:01:00Z"))).toBe(false);
    expect(await verifySessionToken(token, env, Date.parse("2026-06-12T00:00:00Z"))).toBe(false);
  });

  it("validates double-submit CSRF tokens", () => {
    const token = createCsrfToken();
    expect(verifyCsrfToken(token, token)).toBe(true);
    expect(verifyCsrfToken(token, createCsrfToken())).toBe(false);
    expect(verifyCsrfToken(undefined, token)).toBe(false);
  });

  it("selects auth mode safely", () => {
    expect(getAuthMode({})).toBe("password");
    expect(getAuthMode({ AUTH_MODE: "oidc" })).toBe("oidc");
    expect(getAuthMode({ AUTH_MODE: "unexpected" })).toBe("password");
  });

  it("detects OIDC configuration without exposing secrets", () => {
    expect(getOidcConfig({ AUTH_MODE: "oidc" })).toBeNull();
    expect(
      getOidcConfig({
        OIDC_ISSUER: "https://issuer.example",
        OIDC_CLIENT_ID: "client",
        OIDC_CLIENT_SECRET: "secret",
        OIDC_REDIRECT_URI: "http://localhost:3000/api/auth/oidc/callback",
        OIDC_ALLOWED_EMAILS: "A@Example.com",
        OIDC_ALLOWED_DOMAINS: "Example.org",
      }),
    ).toMatchObject({
      issuer: "https://issuer.example",
      clientId: "client",
      allowedEmails: ["a@example.com"],
      allowedDomains: ["example.org"],
    });
  });

  it("validates OIDC allow lists and callback state", () => {
    const config = { allowedEmails: ["dev@example.com"], allowedDomains: ["example.org"] };
    expect(isOidcClaimAllowed({ email: "dev@example.com" }, config)).toBe(true);
    expect(isOidcClaimAllowed({ email: "person@example.org" }, config)).toBe(true);
    expect(isOidcClaimAllowed({ email: "person@other.test" }, config)).toBe(false);
    expect(isOidcClaimAllowed({ sub: "no-email" }, config)).toBe(false);
    expect(oidcSubjectFromClaims({ email: "Dev@Example.com", sub: "sub" })).toBe("dev@example.com");
    expect(normalizeReturnTo("/settings")).toBe("/settings");
    expect(normalizeReturnTo("https://evil.example")).toBe("/");
    expect(hasCompleteOidcCallbackState({ state: "s", nonce: "n", pkceCodeVerifier: "p" })).toBe(true);
    expect(hasCompleteOidcCallbackState({ state: "s", nonce: "n" })).toBe(false);
  });
});
