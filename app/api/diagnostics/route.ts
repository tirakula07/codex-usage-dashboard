import { NextResponse } from "next/server";
import { getSqlite } from "@/lib/db/client";
import { getDiagnostics } from "@/lib/db/queries";

export function GET() {
  return NextResponse.json({ data: getDiagnostics(getSqlite()) });
}
