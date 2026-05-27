import { authorizeApiRequest } from "@/lib/auth/resolve";
import { listPendingImports } from "@/lib/services/flights";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  return Response.json(await listPendingImports(auth.userId));
}
