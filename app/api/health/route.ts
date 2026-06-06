import { NextResponse } from "next/server";
import { getSqlite } from "@/lib/db/client";
import { getHealth } from "@/lib/db/queries";

export function GET() {
  return NextResponse.json(getHealth(getSqlite()));
}
