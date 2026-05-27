import { resolveUserId } from "@/lib/auth/resolve";

export async function POST(request: Request) {
  const userId = await resolveUserId(request);
  if (!userId) {
    return Response.json({ error: "invalid_client" }, { status: 401 });
  }

  const body = await request.formData().catch(() => null);
  const grantType = body?.get("grant_type") ?? "authorization_code";

  if (grantType !== "authorization_code") {
    return Response.json({ error: "unsupported_grant_type" }, { status: 400 });
  }

  return Response.json({
    access_token: `logbook_${userId}`,
    token_type: "Bearer",
    expires_in: 3600,
  });
}
