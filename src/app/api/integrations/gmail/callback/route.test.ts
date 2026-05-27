import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/integrations/gmail/callback", () => {
  it("redirects to import after successful callback", async () => {
    const res = await GET(new Request("http://localhost/api/integrations/gmail/callback"));
    expect(res.status).toBe(302);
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
});
