import { isDemoMode } from "@/lib/demo/config";
import { getDemoProfile } from "@/lib/demo/profile";
import { sessionCookieHeader } from "@/lib/demo/session";

export async function POST() {
  if (!isDemoMode()) {
    return Response.json({ error: "Demo sign-in is only available in demo mode" }, { status: 403 });
  }

  const profile = getDemoProfile();
  return new Response(JSON.stringify({ ok: true, user: profile }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": sessionCookieHeader(),
    },
  });
}
