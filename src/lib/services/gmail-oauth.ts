import { and, eq } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db";
import { userIdentities } from "@/lib/db/schema";

export interface GmailTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  scope?: string;
}

function gmailClientCredentials() {
  const clientId = process.env.GOOGLE_GMAIL_CLIENT_ID ?? process.env.AUTH_GOOGLE_ID;
  const clientSecret = process.env.GOOGLE_GMAIL_CLIENT_SECRET ?? process.env.AUTH_GOOGLE_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Gmail OAuth is not configured");
  }
  return { clientId, clientSecret };
}

export async function exchangeGmailCode(code: string, redirectUri: string): Promise<GmailTokenResponse> {
  const { clientId, clientSecret } = gmailClientCredentials();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!res.ok) {
    throw new Error(`Gmail token exchange failed: ${res.status}`);
  }

  return res.json() as Promise<GmailTokenResponse>;
}

export async function saveGmailTokens(
  userId: string,
  tokens: GmailTokenResponse,
  providerUserId = "gmail",
): Promise<void> {
  if (!isDbConfigured()) return;

  const db = getDb()!;
  const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
  const [existing] = await db
    .select({ id: userIdentities.id })
    .from(userIdentities)
    .where(and(eq(userIdentities.userId, userId), eq(userIdentities.provider, "gmail")))
    .limit(1);

  const values = {
    accessTokenEnc: tokens.access_token,
    refreshTokenEnc: tokens.refresh_token ?? null,
    scope: tokens.scope ?? "https://www.googleapis.com/auth/gmail.readonly",
    expiresAt,
  };

  if (existing) {
    await db.update(userIdentities).set(values).where(eq(userIdentities.id, existing.id));
    return;
  }

  await db.insert(userIdentities).values({
    userId,
    provider: "gmail",
    providerUserId,
    ...values,
  });
}

export async function connectGmailAccount(
  userId: string,
  code: string,
  redirectUri: string,
): Promise<void> {
  const tokens = await exchangeGmailCode(code, redirectUri);
  await saveGmailTokens(userId, tokens);
}
