import { authorizeApiRequest } from "@/lib/auth/resolve";
import { getStats } from "@/lib/services/flights";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year") ?? undefined;
  return Response.json(await getStats(auth.userId, year));
}
