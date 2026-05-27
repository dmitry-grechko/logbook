import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/imports/[id]/reject", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects a pending import", async () => {
    const res = await POST(new Request("http://localhost/api/imports/p1/reject", { method: "POST" }), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("returns 404 when reject fails", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      update: () => ({
        set: () => ({
          where: () => ({ returning: async () => [] }),
        }),
      }),
    } as never);
    const res = await POST(new Request("http://localhost/api/imports/p1/reject", { method: "POST" }), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(404);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/imports/p1/reject", { method: "POST" }), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(401);
  });
});
