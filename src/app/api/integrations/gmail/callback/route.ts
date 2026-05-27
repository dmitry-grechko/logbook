import { resolveUserId } from "@/lib/auth/resolve";
import { enqueueGmailScan } from "@/lib/services/imports";

export async function GET(request: Request) {
  const userId = await resolveUserId(request);
  if (!userId) {
    return Response.redirect(new URL("/login", request.url));
  }

  const url = new URL(request.url);
  const error = url.searchParams.get("error");
  if (error) {
    return Response.redirect(new URL("/import?gmail=error", request.url));
  }

  await enqueueGmailScan(userId);
  return Response.redirect(new URL("/import?gmail=connected", request.url));
}
