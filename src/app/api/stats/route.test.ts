import { afterEach, describe, expect, it, vi } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import { GET } from "./route";

describe("GET /api/stats", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns aggregate stats", async () => {
    const res = await GET(new Request("http://localhost/api/stats"));
    const data = await res.json();
    expect(data.flights).toBe(FLIGHTS.length);
    expect(data.miles).toBeGreaterThan(0);
  });

  it("filters stats by year", async () => {
    const res = await GET(new Request("http://localhost/api/stats?year=2025"));
    const data = await res.json();
    expect(data.flights).toBe(FLIGHTS.filter((f) => f.date.startsWith("2025")).length);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/stats"));
    expect(res.status).toBe(401);
  });
});
