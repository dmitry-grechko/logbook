import { authorizeApiRequest } from "@/lib/auth/resolve";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;
  void auth;

  const clientId = process.env.GOOGLE_GMAIL_CLIENT_ID ?? process.env.AUTH_GOOGLE_ID;
  if (!clientId) {
    return Response.json({ error: "Gmail OAuth not configured" }, { status: 501 });
  }

  const redirectUri = new URL("/api/integrations/gmail/callback", request.url).toString();
  const scope = encodeURIComponent("https://www.googleapis.com/auth/gmail.readonly");
  const url =
    `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

  return Response.redirect(url);
}
