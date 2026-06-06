import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { csrfFailureResponse, validateCsrfRequest } from "@/lib/auth/request";
import { syncOpenAICosts } from "@/lib/openai-costs/sync";

export async function POST(request: NextRequest) {
  if (!validateCsrfRequest(request)) {
    return csrfFailureResponse();
  }
  return NextResponse.json(await syncOpenAICosts());
}
