import { authorizeApiRequest } from "@/lib/auth/resolve";
import { listFlights } from "@/lib/services/flights";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year") ?? undefined;
  return Response.json(await listFlights(auth.userId, year));
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;
  void auth;
  return Response.json({ error: "Not implemented" }, { status: 501 });
}
