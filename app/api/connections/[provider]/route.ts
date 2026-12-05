import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@/lib/connections";
import { pool } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(_request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { provider } = await context.params;
  if (provider !== "google" && provider !== "meta") return NextResponse.json({ error: "Unknown ad provider" }, { status: 404 });
  await pool.query("DELETE FROM ad_connections WHERE user_id = $1 AND provider = $2", [user.id, provider]);
  return NextResponse.json({ ok: true });
}
