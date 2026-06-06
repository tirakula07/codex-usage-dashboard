import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { csrfFailureResponse, validateCsrfRequest } from "@/lib/auth/request";
import { syncLocalCodexLogs } from "@/lib/scanner/sync-local";

export async function POST(request: NextRequest) {
  if (!validateCsrfRequest(request)) {
    return csrfFailureResponse();
  }
  const summary = await syncLocalCodexLogs();
  return NextResponse.json({ status: "ok", summary });
}
