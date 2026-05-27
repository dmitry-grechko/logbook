import { resolveUserId } from "@/lib/auth/resolve";
import { isDemoMode } from "@/lib/demo/config";
import { getDemoProfile } from "@/lib/demo/profile";
import { getUserProfile } from "@/lib/services/users";

export async function GET(request: Request) {
  if (isDemoMode()) {
    const userId = await resolveUserId(request);
    if (!userId) {
      return Response.json({ authenticated: false, demo: true });
    }
    return Response.json({
      authenticated: true,
      demo: true,
      user: getDemoProfile(),
    });
  }

  const userId = await resolveUserId(request);
  if (!userId) {
    return Response.json({ authenticated: false, demo: false });
  }

  return Response.json({
    authenticated: true,
    demo: false,
    user: await getUserProfile(userId),
  });
}
