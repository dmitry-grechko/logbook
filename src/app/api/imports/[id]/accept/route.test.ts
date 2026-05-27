import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/imports/[id]/accept", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts a pending import", async () => {
    const res = await POST(new Request("http://localhost/api/imports/p1/accept", { method: "POST" }), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.flight).toBe("UA930");
  });

  it("returns 404 for unknown import", async () => {
    const res = await POST(new Request("http://localhost/api/imports/missing/accept", { method: "POST" }), {
      params: Promise.resolve({ id: "missing" }),
    });
    expect(res.status).toBe(404);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/imports/p1/accept", { method: "POST" }), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(401);
  });
});
