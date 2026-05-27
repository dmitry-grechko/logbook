import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/integrations/gmail/connect", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("redirects to Google OAuth when configured", async () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "client-id");
    const res = await GET(new Request("http://localhost/api/integrations/gmail/connect"));
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("accounts.google.com");
  });

  it("returns 501 when OAuth is not configured", async () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "");
    vi.stubEnv("GOOGLE_GMAIL_CLIENT_ID", "");
    const res = await GET(new Request("http://localhost/api/integrations/gmail/connect"));
    expect(res.status).toBe(501);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/integrations/gmail/connect"));
    expect(res.status).toBe(401);
  });
});
