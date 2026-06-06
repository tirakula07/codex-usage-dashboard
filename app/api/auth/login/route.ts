import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { csrfFailureResponse, validateCsrfRequest } from "@/lib/auth/request";
import { getAuthMode } from "@/lib/auth/mode";
import {
  createSessionToken,
  isDashboardPasswordConfigured,
  SESSION_COOKIE_NAME,
  sessionCookieMaxAgeSeconds,
  verifyDashboardPassword,
} from "@/lib/auth/password";

const loginSchema = z.object({
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  if (getAuthMode() !== "password") {
    return NextResponse.json({ status: "disabled", message: "Password login is disabled while AUTH_MODE=oidc." }, { status: 400 });
  }

  if (!isDashboardPasswordConfigured()) {
    return NextResponse.json({
      status: "not_configured",
      message: "DASHBOARD_PASSWORD is not configured; local dashboard is unlocked.",
    });
  }

  if (!validateCsrfRequest(request)) {
    return csrfFailureResponse();
  }

  const body = loginSchema.parse(await request.json());
  if (!(await verifyDashboardPassword(body.password))) {
    return NextResponse.json({ status: "unauthorized", message: "Invalid dashboard password." }, { status: 401 });
  }

  const response = NextResponse.json({ status: "ok" });
  response.cookies.set(SESSION_COOKIE_NAME, await createSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: false,
    path: "/",
    maxAge: sessionCookieMaxAgeSeconds(),
  });
  return response;
}
