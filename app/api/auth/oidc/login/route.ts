import { NextRequest, NextResponse } from "next/server";
import { getSessionSecret } from "@/lib/auth/password";
import { isOidcMode } from "@/lib/auth/mode";
import {
  getOidcConfig,
  normalizeReturnTo,
  OIDC_NONCE_COOKIE_NAME,
  OIDC_PKCE_COOKIE_NAME,
  OIDC_RETURN_TO_COOKIE_NAME,
  OIDC_STATE_COOKIE_NAME,
} from "@/lib/auth/oidc-config";
import { createOidcAuthorization } from "@/lib/auth/oidc-client";

export const runtime = "nodejs";

const oidcCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: false,
  path: "/",
  maxAge: 60 * 10,
};

export async function GET(request: NextRequest) {
  const config = getOidcConfig();
  if (!isOidcMode() || !config || !getSessionSecret()) {
    return NextResponse.json(
      {
        status: "not_configured",
        message: "OIDC authentication is not configured.",
      },
      { status: 400 },
    );
  }

  const authorization = await createOidcAuthorization(config);
  const response = NextResponse.redirect(authorization.authorizationUrl);
  response.cookies.set(OIDC_STATE_COOKIE_NAME, authorization.state, oidcCookieOptions);
  response.cookies.set(OIDC_NONCE_COOKIE_NAME, authorization.nonce, oidcCookieOptions);
  response.cookies.set(OIDC_PKCE_COOKIE_NAME, authorization.pkceCodeVerifier, oidcCookieOptions);
  response.cookies.set(OIDC_RETURN_TO_COOKIE_NAME, normalizeReturnTo(request.nextUrl.searchParams.get("returnTo")), oidcCookieOptions);
  return response;
}
