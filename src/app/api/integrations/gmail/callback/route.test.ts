import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/services/gmail-oauth", () => ({
  connectGmailAccount: vi.fn(async () => {}),
}));

vi.mock("@/lib/services/imports", () => ({
  enqueueGmailScan: vi.fn(async () => ({ jobId: "job-1", queued: 1 })),
}));

import { connectGmailAccount } from "@/lib/services/gmail-oauth";
import { GET } from "./route";

describe("GET /api/integrations/gmail/callback", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(connectGmailAccount).mockClear();
  });

  it("redirects to import after successful callback", async () => {
    const res = await GET(new Request("http://localhost/api/integrations/gmail/callback"));
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("/import?gmail=connected");
  });

  it("stores tokens when an authorization code is present", async () => {
    const res = await GET(
      new Request("http://localhost/api/integrations/gmail/callback?code=oauth-code"),
    );
    expect(connectGmailAccount).toHaveBeenCalledWith(
      expect.any(String),
      "oauth-code",
      "http://localhost/api/integrations/gmail/callback",
    );
    expect(res.headers.get("location")).toContain("/import?gmail=connected");
  });

  it("redirects to login when unauthenticated in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/integrations/gmail/callback"));
    expect(res.headers.get("location")).toContain("/login");
    vi.unstubAllEnvs();
  });

  it("redirects to import with error param", async () => {
    const res = await GET(new Request("http://localhost/api/integrations/gmail/callback?error=access_denied"));
    expect(res.headers.get("location")).toContain("/import?gmail=error");
  });

  it("redirects to import with error when token exchange fails", async () => {
    vi.mocked(connectGmailAccount).mockRejectedValueOnce(new Error("token exchange failed"));
    const res = await GET(
      new Request("http://localhost/api/integrations/gmail/callback?code=bad-code"),
    );
    expect(res.headers.get("location")).toContain("/import?gmail=error");
  });
});
