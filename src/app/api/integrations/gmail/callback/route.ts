import { resolveUserId } from "@/lib/auth/resolve";
import { connectGmailAccount } from "@/lib/services/gmail-oauth";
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

  const code = url.searchParams.get("code");
  const redirectUri = new URL("/api/integrations/gmail/callback", request.url).toString();

  if (code) {
    try {
      await connectGmailAccount(userId, code, redirectUri);
    } catch {
      return Response.redirect(new URL("/import?gmail=error", request.url));
    }
  }

  await enqueueGmailScan(userId);
  return Response.redirect(new URL("/import?gmail=connected", request.url));
}
