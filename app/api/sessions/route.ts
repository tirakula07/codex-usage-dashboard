import { NextRequest, NextResponse } from "next/server";
import { getSqlite } from "@/lib/db/client";
import { getRecentSessions } from "@/lib/db/queries";
import { parseRange } from "@/lib/db/range";

export function GET(request: NextRequest) {
  const range = parseRange(request.nextUrl.searchParams.get("range"));
  return NextResponse.json({ range, data: getRecentSessions(getSqlite(), range) });
}
