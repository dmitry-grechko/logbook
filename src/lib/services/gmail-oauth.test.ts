import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";

describe("gmail oauth service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("exchanges an authorization code for tokens", async () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "client-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "client-secret");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          access_token: "access",
          refresh_token: "refresh",
          expires_in: 3600,
          scope: "gmail.readonly",
        }),
        { status: 200 },
      ),
    );

    const { exchangeGmailCode } = await import("./gmail-oauth");
    const tokens = await exchangeGmailCode("code-123", "http://localhost/api/integrations/gmail/callback");
    expect(tokens.access_token).toBe("access");
    expect(globalThis.fetch).toHaveBeenCalled();
  });

  it("throws when token exchange fails", async () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "client-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "client-secret");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 400 }));

    const { exchangeGmailCode } = await import("./gmail-oauth");
    await expect(exchangeGmailCode("bad", "http://localhost/callback")).rejects.toThrow(
      "Gmail token exchange failed",
    );
  });

  it("throws when oauth credentials are missing", async () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "");
    vi.stubEnv("GOOGLE_GMAIL_CLIENT_ID", "");
    vi.stubEnv("GOOGLE_GMAIL_CLIENT_SECRET", "");

    const { exchangeGmailCode } = await import("./gmail-oauth");
    await expect(exchangeGmailCode("code", "http://localhost/callback")).rejects.toThrow(
      "Gmail OAuth is not configured",
    );
  });

  it("saves gmail tokens for a new identity", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const insert = vi.fn();
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
      insert,
    } as never);
    insert.mockReturnValue({ values: async () => undefined });

    const { saveGmailTokens } = await import("./gmail-oauth");
    await saveGmailTokens(DEMO_USER_ID, {
      access_token: "access",
      refresh_token: "refresh",
      expires_in: 3600,
    });
    expect(insert).toHaveBeenCalled();
  });

  it("updates gmail tokens for an existing identity", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const update = vi.fn(() => ({ set: () => ({ where: async () => undefined }) }));
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [{ id: "identity-1" }],
          }),
        }),
      }),
      update,
    } as never);

    const { saveGmailTokens } = await import("./gmail-oauth");
    await saveGmailTokens(DEMO_USER_ID, {
      access_token: "access",
      expires_in: 3600,
    });
    expect(update).toHaveBeenCalled();
  });

  it("skips token persistence when database is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const { saveGmailTokens } = await import("./gmail-oauth");
    await expect(
      saveGmailTokens("user-1", { access_token: "access", expires_in: 3600 }),
    ).resolves.toBeUndefined();
  });

  it("connects a gmail account end to end", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    vi.stubEnv("AUTH_GOOGLE_ID", "client-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "client-secret");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ access_token: "access", expires_in: 3600 }), { status: 200 }),
    );
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
      insert: () => ({ values: async () => undefined }),
    } as never);

    const { connectGmailAccount } = await import("./gmail-oauth");
    await expect(
      connectGmailAccount(DEMO_USER_ID, "code-123", "http://localhost/api/integrations/gmail/callback"),
    ).resolves.toBeUndefined();
  });
});
