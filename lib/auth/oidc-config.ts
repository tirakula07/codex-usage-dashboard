export const OIDC_STATE_COOKIE_NAME = "codex_usage_oidc_state";
export const OIDC_NONCE_COOKIE_NAME = "codex_usage_oidc_nonce";
export const OIDC_PKCE_COOKIE_NAME = "codex_usage_oidc_pkce";
export const OIDC_RETURN_TO_COOKIE_NAME = "codex_usage_oidc_return_to";

export type OidcConfig = {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  allowedEmails: string[];
  allowedDomains: string[];
};

export type OidcClaims = {
  sub?: unknown;
  email?: unknown;
};

function csv(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function getOidcConfig(env: Record<string, string | undefined> = process.env): OidcConfig | null {
  const issuer = env.OIDC_ISSUER?.trim();
  const clientId = env.OIDC_CLIENT_ID?.trim();
  const clientSecret = env.OIDC_CLIENT_SECRET?.trim();
  const redirectUri = env.OIDC_REDIRECT_URI?.trim();

  if (!issuer || !clientId || !clientSecret || !redirectUri) {
    return null;
  }

  return {
    issuer,
    clientId,
    clientSecret,
    redirectUri,
    allowedEmails: csv(env.OIDC_ALLOWED_EMAILS),
    allowedDomains: csv(env.OIDC_ALLOWED_DOMAINS),
  };
}

export function isOidcConfigured(env: Record<string, string | undefined> = process.env) {
  return getOidcConfig(env) !== null;
}

export function normalizeReturnTo(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/api/")) {
    return "/";
  }
  return value;
}

export function oidcSubjectFromClaims(claims: OidcClaims | undefined) {
  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : null;
  const sub = typeof claims?.sub === "string" ? claims.sub : null;
  return email ?? sub ?? "oidc-user";
}

export function hasCompleteOidcCallbackState(values: {
  state?: string | null;
  nonce?: string | null;
  pkceCodeVerifier?: string | null;
}): values is { state: string; nonce: string; pkceCodeVerifier: string } {
  return Boolean(values.state && values.nonce && values.pkceCodeVerifier);
}

export function isOidcClaimAllowed(claims: OidcClaims | undefined, config: Pick<OidcConfig, "allowedEmails" | "allowedDomains">) {
  if (config.allowedEmails.length === 0 && config.allowedDomains.length === 0) {
    return true;
  }

  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : null;
  if (!email) {
    return false;
  }

  const domain = email.split("@")[1] ?? "";
  return config.allowedEmails.includes(email) || config.allowedDomains.includes(domain);
}
