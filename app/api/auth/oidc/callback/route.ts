import { NextRequest, NextResponse } from "next/server";
import { isOidcMode } from "@/lib/auth/mode";
import {
  createSessionToken,
  getSessionSecret,
  SESSION_COOKIE_NAME,
  sessionCookieMaxAgeSeconds,
} from "@/lib/auth/password";
import {
  getOidcConfig,
  hasCompleteOidcCallbackState,
  isOidcClaimAllowed,
  normalizeReturnTo,
  oidcSubjectFromClaims,
  OIDC_NONCE_COOKIE_NAME,
  OIDC_PKCE_COOKIE_NAME,
  OIDC_RETURN_TO_COOKIE_NAME,
  OIDC_STATE_COOKIE_NAME,
} from "@/lib/auth/oidc-config";
import { completeOidcAuthorization } from "@/lib/auth/oidc-client";

export const runtime = "nodejs";

const clearCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false,
  path: "/",
  maxAge: 0,
};

function clearOidcCookies(response: NextResponse) {
  for (const name of [OIDC_STATE_COOKIE_NAME, OIDC_NONCE_COOKIE_NAME, OIDC_PKCE_COOKIE_NAME, OIDC_RETURN_TO_COOKIE_NAME]) {
    response.cookies.set(name, "", clearCookieOptions);
  }
}

function loginRedirect(request: NextRequest, error: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", error);
  const response = NextResponse.redirect(url);
  clearOidcCookies(response);
  return response;
}

export async function GET(request: NextRequest) {
  const config = getOidcConfig();
  const callbackState = {
    state: request.cookies.get(OIDC_STATE_COOKIE_NAME)?.value,
    nonce: request.cookies.get(OIDC_NONCE_COOKIE_NAME)?.value,
    pkceCodeVerifier: request.cookies.get(OIDC_PKCE_COOKIE_NAME)?.value,
  };

  if (!isOidcMode() || !config || !getSessionSecret()) {
    return loginRedirect(request, "oidc_not_configured");
  }

  if (!hasCompleteOidcCallbackState(callbackState)) {
    return loginRedirect(request, "oidc_state_missing");
  }

  let claims;
  try {
    claims = await completeOidcAuthorization(config, new URL(request.url), {
      expectedState: callbackState.state,
      expectedNonce: callbackState.nonce,
      pkceCodeVerifier: callbackState.pkceCodeVerifier,
    });
  } catch {
    return loginRedirect(request, "oidc_callback_failed");
  }

  if (!isOidcClaimAllowed(claims, config)) {
    return loginRedirect(request, "oidc_user_not_allowed");
  }

  const returnTo = normalizeReturnTo(request.cookies.get(OIDC_RETURN_TO_COOKIE_NAME)?.value);
  const response = NextResponse.redirect(new URL(returnTo, request.url));
  response.cookies.set(SESSION_COOKIE_NAME, await createSessionToken(process.env, Date.now(), {
    provider: "oidc",
    sub: oidcSubjectFromClaims(claims),
  }), {
    httpOnly: true,
    sameSite: "strict",
    secure: false,
    path: "/",
    maxAge: sessionCookieMaxAgeSeconds(),
  });
  clearOidcCookies(response);
  return response;
}
