export const SESSION_COOKIE_NAME = "codex_usage_session";
export const CSRF_COOKIE_NAME = "codex_usage_csrf";
export const CSRF_HEADER_NAME = "X-Codex-CSRF";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

type SessionPayload = {
  exp: number;
  iat: number;
  nonce: string;
  sub?: string;
  provider?: "password" | "oidc";
};

export function getDashboardPassword(env: Record<string, string | undefined> = process.env) {
  const value = env.DASHBOARD_PASSWORD?.trim();
  return value && value.length > 0 ? value : null;
}

export function isDashboardPasswordConfigured(env: Record<string, string | undefined> = process.env) {
  return getDashboardPassword(env) !== null;
}

export function getSessionSecret(env: Record<string, string | undefined> = process.env) {
  const configured = env.SESSION_SECRET?.trim();
  if (configured) {
    return configured;
  }
  return getDashboardPassword(env);
}

function bytesToBase64Url(bytes: Uint8Array) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64url");
  }
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value: string) {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(value, "base64url"));
  }
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmacSha256(secret: string, message: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

async function sha256(value: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array) {
  const length = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    diff |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return diff === 0;
}

function randomToken(bytes = 32) {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return bytesToBase64Url(value);
}

export async function verifyDashboardPassword(candidate: string, env: Record<string, string | undefined> = process.env) {
  const configured = getDashboardPassword(env);
  if (!configured) {
    return false;
  }
  return constantTimeEqual(await sha256(candidate), await sha256(configured));
}

export async function createSessionToken(
  env: Record<string, string | undefined> = process.env,
  now = Date.now(),
  options: { sub?: string; provider?: "password" | "oidc" } = {},
) {
  const secret = getSessionSecret(env);
  if (!secret) {
    throw new Error("SESSION_SECRET or DASHBOARD_PASSWORD is not configured.");
  }

  const payload: SessionPayload = {
    iat: Math.floor(now / 1000),
    exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS,
    nonce: randomToken(16),
    sub: options.sub,
    provider: options.provider,
  };
  const payloadPart = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = bytesToBase64Url(await hmacSha256(secret, payloadPart));
  return `${payloadPart}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  env: Record<string, string | undefined> = process.env,
  now = Date.now(),
) {
  const secret = getSessionSecret(env);
  if (!secret || !token) {
    return false;
  }
  const [payloadPart, signaturePart] = token.split(".");
  if (!payloadPart || !signaturePart) {
    return false;
  }

  const expected = await hmacSha256(secret, payloadPart);
  if (!constantTimeEqual(base64UrlToBytes(signaturePart), expected)) {
    return false;
  }

  try {
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(payloadPart))) as SessionPayload;
    return Number.isFinite(payload.exp) && payload.exp > Math.floor(now / 1000);
  } catch {
    return false;
  }
}

export function createCsrfToken() {
  return randomToken(32);
}

export function verifyCsrfToken(cookieToken: string | undefined | null, headerToken: string | undefined | null) {
  if (!cookieToken || !headerToken || cookieToken.length < 32 || headerToken.length < 32) {
    return false;
  }
  return constantTimeEqual(encoder.encode(cookieToken), encoder.encode(headerToken));
}

export function sessionCookieMaxAgeSeconds() {
  return SESSION_TTL_SECONDS;
}
