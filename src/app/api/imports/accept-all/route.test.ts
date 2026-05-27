import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/imports/accept-all", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts all pending imports", async () => {
    const res = await POST(new Request("http://localhost/api/imports/accept-all", { method: "POST" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/imports/accept-all", { method: "POST" }));
    expect(res.status).toBe(401);
  });
});
