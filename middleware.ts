import { NextRequest, NextResponse } from "next/server";
import { isOidcMode } from "@/lib/auth/mode";
import { isDashboardPasswordConfigured, SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/password";

const PUBLIC_PATH_PREFIXES = [
  "/_next",
  "/favicon",
  "/apple-touch-icon",
  "/api/auth",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isApiPath(pathname: string) {
  return pathname.startsWith("/api/");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const authRequired = isOidcMode() || isDashboardPasswordConfigured();
  if (!authRequired) {
    return NextResponse.next();
  }

  const authenticated = await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (pathname === "/login") {
    if (authenticated) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (authenticated) {
    return NextResponse.next();
  }

  if (isApiPath(pathname)) {
    return NextResponse.json({ status: "unauthorized", message: "Dashboard authentication required." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("returnTo", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!.*\\..*).*)"],
};
