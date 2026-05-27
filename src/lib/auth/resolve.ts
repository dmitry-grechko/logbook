import { auth } from "@/auth";
import { isAuthEnforced } from "@/lib/auth/config";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { isDemoMode } from "@/lib/demo/config";
import { hasValidSessionCookie } from "@/lib/demo/session";

export async function resolveUserId(request: Request): Promise<string | null> {
  if (isDemoMode()) {
    return hasValidSessionCookie(request.headers.get("cookie")) ? DEMO_USER_ID : null;
  }

  if (isAuthEnforced()) {
    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    return userId ?? null;
  }

  return DEMO_USER_ID;
}

export async function authorizeApiRequest(request: Request): Promise<{ userId: string } | Response> {
  const userId = await resolveUserId(request);
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return { userId };
}
