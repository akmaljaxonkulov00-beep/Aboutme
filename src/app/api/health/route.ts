import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/db";

export async function GET() {
  const db = await checkDatabaseHealth();
  return NextResponse.json(
    { ok: db.ok, timestamp: new Date().toISOString() },
    { status: db.ok ? 200 : 503 }
  );
}
