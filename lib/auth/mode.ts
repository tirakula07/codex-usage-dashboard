export type AuthMode = "password" | "oidc";

export function getAuthMode(env: Record<string, string | undefined> = process.env): AuthMode {
  return env.AUTH_MODE?.trim().toLowerCase() === "oidc" ? "oidc" : "password";
}

export function isOidcMode(env: Record<string, string | undefined> = process.env) {
  return getAuthMode(env) === "oidc";
}
