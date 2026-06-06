import { NextRequest, NextResponse } from "next/server";
import { csrfFailureResponse, validateCsrfRequest } from "@/lib/auth/request";
import { SESSION_COOKIE_NAME } from "@/lib/auth/password";
import {
  OIDC_NONCE_COOKIE_NAME,
  OIDC_PKCE_COOKIE_NAME,
  OIDC_RETURN_TO_COOKIE_NAME,
  OIDC_STATE_COOKIE_NAME,
} from "@/lib/auth/oidc-config";

export function POST(request: NextRequest) {
  if (!validateCsrfRequest(request)) {
    return csrfFailureResponse();
  }

  const response = NextResponse.json({ status: "ok" });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: false,
    path: "/",
    maxAge: 0,
  });
  for (const name of [OIDC_STATE_COOKIE_NAME, OIDC_NONCE_COOKIE_NAME, OIDC_PKCE_COOKIE_NAME, OIDC_RETURN_TO_COOKIE_NAME]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 0,
    });
  }
  return response;
}
