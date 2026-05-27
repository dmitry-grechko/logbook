import { authorizeApiRequest } from "@/lib/auth/resolve";
import { rejectImport } from "@/lib/services/imports";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  const { id } = await context.params;
  const ok = await rejectImport(auth.userId, id);
  if (!ok) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}
