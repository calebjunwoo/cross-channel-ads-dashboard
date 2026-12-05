export const runtime = "nodejs";
async function handle(request: Request) {
  if (!process.env.BETTER_AUTH_SECRET || !process.env.DATABASE_URL) return Response.json({ error: "Sign-in is not configured yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const { auth } = await import("@/lib/auth");
  return auth.handler(request);
}
export const GET = handle;
export const POST = handle;
