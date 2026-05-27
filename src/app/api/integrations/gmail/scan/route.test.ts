import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/integrations/gmail/scan", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("triggers a gmail scan", async () => {
    const res = await POST(new Request("http://localhost/api/integrations/gmail/scan", { method: "POST" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ jobId: "demo-scan", queued: 0 });
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/integrations/gmail/scan", { method: "POST" }));
    expect(res.status).toBe(401);
  });
});
