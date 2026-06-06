import { NextRequest, NextResponse } from "next/server";
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME, verifyCsrfToken } from "./password";

export function validateCsrfRequest(request: NextRequest) {
  return verifyCsrfToken(request.cookies.get(CSRF_COOKIE_NAME)?.value, request.headers.get(CSRF_HEADER_NAME));
}

export function csrfFailureResponse() {
  return NextResponse.json(
    {
      status: "forbidden",
      message: "CSRF validation failed.",
    },
    { status: 403 },
  );
}
