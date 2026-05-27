import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import {
  deleteFlight,
  exportFlightsCsv,
  seedDemoUserData,
  seedReferenceData,
} from "./flights";

function mockDb() {
  return {
    insert: () => ({
      values: () => ({ onConflictDoNothing: async () => undefined }),
    }),
    delete: () => ({
      where: () => ({ returning: async () => [{ id: "f1" }] }),
    }),
  };
}

describe("flights db helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("seeds reference data", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue(mockDb() as never);
    await seedReferenceData();
  });

  it("seeds demo user data", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue(mockDb() as never);
    await seedDemoUserData();
  });

  it("deletes flights from db", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue(mockDb() as never);
    expect(await deleteFlight(DEMO_USER_ID, "f1")).toBe(true);
  });

  it("exports csv from db flights", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            orderBy: async () => [],
          }),
        }),
      }),
    } as never);
    expect(await exportFlightsCsv(DEMO_USER_ID)).toContain("date,from,to");
  });

  it("lists pending imports from db", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            orderBy: async () => [
              {
                id: "p1",
                subject: "Test",
                fromAddr: "a@b.com",
                detected: { date: "2025-01-01", from: "SFO", to: "LHR", airline: "UA", flight: "UA1" },
                confidence: "0.9",
              },
            ],
          }),
        }),
      }),
    } as never);
    const { listPendingImports } = await import("./flights");
    const items = await listPendingImports(DEMO_USER_ID);
    expect(items[0].id).toBe("p1");
  });

  it("lists flights by year from db", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            orderBy: async () => [
              {
                id: "f1",
                date: "2024-01-01",
                departIata: "SFO",
                arriveIata: "LHR",
                airlineIata: "UA",
                flightNumber: "UA1",
                cabin: "Economy",
                miles: 100,
                minutes: 60,
              },
            ],
          }),
        }),
      }),
    } as never);
    const { listFlights } = await import("./flights");
    const items = await listFlights(DEMO_USER_ID, "2024");
    expect(items[0].from).toBe("SFO");
  });
});
