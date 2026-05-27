import { authorizeApiRequest } from "@/lib/auth/resolve";
import { enqueueGmailScan } from "@/lib/services/imports";

export async function POST(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  return Response.json(await enqueueGmailScan(auth.userId));
}
