import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "./route";

describe("DELETE /api/flights/[id]", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns not found in seed mode", async () => {
    const res = await DELETE(new Request("http://localhost/api/flights/f1"), {
      params: Promise.resolve({ id: "f1" }),
    });
    expect(res.status).toBe(404);
  });

  it("deletes a flight from the database", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      delete: () => ({
        where: () => ({ returning: async () => [{ id: "f1" }] }),
      }),
    } as never);
    const res = await DELETE(new Request("http://localhost/api/flights/f1"), {
      params: Promise.resolve({ id: "f1" }),
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await DELETE(new Request("http://localhost/api/flights/f1"), {
      params: Promise.resolve({ id: "f1" }),
    });
    expect(res.status).toBe(401);
  });
});
