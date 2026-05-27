import { afterEach, describe, expect, it, vi } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import { GET as getFlights, POST as postFlights } from "./route";

describe("GET /api/flights", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns all flights without year", async () => {
    const res = await getFlights(new Request("http://localhost/api/flights"));
    const data = await res.json();
    expect(data).toEqual(FLIGHTS);
  });

  it("filters flights by year", async () => {
    const res = await getFlights(new Request("http://localhost/api/flights?year=2024"));
    const data = await res.json();
    expect(data.every((f: { date: string }) => f.date.startsWith("2024"))).toBe(true);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await getFlights(new Request("http://localhost/api/flights"));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/flights", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 501 not implemented", async () => {
    const res = await postFlights(new Request("http://localhost/api/flights", { method: "POST" }));
    expect(res.status).toBe(501);
    expect(await res.json()).toEqual({ error: "Not implemented" });
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await postFlights(new Request("http://localhost/api/flights", { method: "POST" }));
    expect(res.status).toBe(401);
  });
});
