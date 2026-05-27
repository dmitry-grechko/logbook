import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/oauth/token", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns access token for authenticated user", async () => {
    const res = await POST(new Request("http://localhost/api/oauth/token", { method: "POST" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.access_token).toContain("logbook_");
  });

  it("returns 401 when unauthenticated in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/oauth/token", { method: "POST" }));
    expect(res.status).toBe(401);
  });

  it("rejects unsupported grant types", async () => {
    const body = new FormData();
    body.set("grant_type", "client_credentials");
    const res = await POST(
      new Request("http://localhost/api/oauth/token", { method: "POST", body }),
    );
    expect(res.status).toBe(400);
  });
});
