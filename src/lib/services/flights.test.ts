import { afterEach, describe, expect, it, vi } from "vitest";
import { FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";
import {
  DEMO_USER_ID,
  getDefaultSettings,
  getReferenceData,
  getStats,
  getYearReview,
  listFlights,
  listPendingImports,
} from "./flights";

describe("flights service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("exports demo user id", () => {
    expect(DEMO_USER_ID).toBe("00000000-0000-0000-0000-000000000001");
  });

  it("listFlights returns all flights", async () => {
    expect(await listFlights(DEMO_USER_ID)).toEqual(FLIGHTS);
  });

  it("listFlights filters by year", async () => {
    const y2024 = await listFlights(DEMO_USER_ID, "2024");
    expect(y2024.every((f) => f.date.startsWith("2024"))).toBe(true);
    expect(y2024.length).toBeLessThan(FLIGHTS.length);
  });

  it("listPendingImports returns seed data", async () => {
    expect(await listPendingImports(DEMO_USER_ID)).toEqual(PENDING_IMPORTS);
  });

  it("getReferenceData returns airports and airlines", () => {
    const ref = getReferenceData();
    expect(ref.airports).toBeDefined();
    expect(ref.airlines).toBeDefined();
    expect(ref.airports.SFO).toBeDefined();
  });

  it("getDefaultSettings returns defaults", () => {
    expect(getDefaultSettings()).toEqual({
      theme: "editorial",
      mapStyle: "globe",
      units: "mi",
      density: "regular",
    });
  });

  it("getStats computes totals", async () => {
    const stats = await getStats(DEMO_USER_ID);
    expect(stats.flights).toBe(FLIGHTS.length);
  });

  it("getStats filters by year", async () => {
    const stats = await getStats(DEMO_USER_ID, "2025");
    expect(stats.flights).toBe((await listFlights(DEMO_USER_ID, "2025")).length);
  });

  it("getYearReview returns year stats and flights", async () => {
    const review = await getYearReview(DEMO_USER_ID, "2024");
    expect(review.year).toBe("2024");
    expect(review.flights.length).toBeGreaterThan(0);
    expect(review.stats.flights).toBe(review.flights.length);
  });

  it("uses seed data when demo mode is off but db is not configured", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "");
    expect(await listFlights(DEMO_USER_ID)).toEqual(FLIGHTS);
  });

  it("reads from postgres when db is configured", async () => {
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
    expect(await listFlights(DEMO_USER_ID)).toEqual([]);
  });
});
