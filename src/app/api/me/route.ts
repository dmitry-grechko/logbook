import { authorizeApiRequest } from "@/lib/auth/resolve";
import { getUserProfile, updateUserSettings } from "@/lib/services/users";
import type { UserSettings } from "@/lib/types";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  return Response.json(await getUserProfile(auth.userId));
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  const body = (await request.json()) as Partial<UserSettings>;
  const settings = await updateUserSettings(auth.userId, body);
  return Response.json({ settings });
}
