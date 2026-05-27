import { authorizeApiRequest } from "@/lib/auth/resolve";
import { getReferenceData } from "@/lib/services/flights";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;
  void auth;

  return Response.json(getReferenceData());
}
