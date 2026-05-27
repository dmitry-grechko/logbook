import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { acceptAllImports, acceptImport, rejectImport } from "./imports";

describe("imports db paths", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("accepts import from database", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [
              {
                id: "p1",
                messageId: "msg-1",
                detected: { date: "2025-05-12", from: "SFO", to: "LHR", airline: "UA", flight: "UA930" },
              },
            ],
          }),
        }),
      }),
      insert: () => ({ values: async () => undefined }),
      update: () => ({ set: () => ({ where: async () => undefined }) }),
    } as never);

    const flight = await acceptImport(DEMO_USER_ID, "p1");
    expect(flight?.from).toBe("SFO");
  });

  it("returns null when db row has no detected flight", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [{ id: "p1", messageId: "msg-1", detected: null }],
          }),
        }),
      }),
    } as never);

    expect(await acceptImport(DEMO_USER_ID, "p1")).toBeNull();
  });

  it("rejects import in database", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      update: () => ({
        set: () => ({
          where: () => ({ returning: async () => [{ id: "p1" }] }),
        }),
      }),
    } as never);
    expect(await rejectImport(DEMO_USER_ID, "p1")).toBe(true);
  });

  it("acceptAll skips imports that cannot be accepted from db", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const flights = await import("./flights");
    vi.spyOn(flights, "listPendingImports").mockResolvedValue([
      {
        id: "p1",
        subject: "Test",
        from: "a@b.com",
        detected: { date: "2025-01-01", from: "SFO", to: "LHR", airline: "UA", flight: "UA1" },
        confidence: 0.9,
      },
    ]);
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
    } as never);
    expect(await acceptAllImports(DEMO_USER_ID)).toEqual([]);
  });
});
