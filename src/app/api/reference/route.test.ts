import { afterEach, describe, expect, it, vi } from "vitest";
import { AIRPORTS, AIRLINES } from "@/lib/data/seed";
import { GET } from "./route";

describe("GET /api/reference", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns airports and airlines", async () => {
    const res = await GET(new Request("http://localhost/api/reference"));
    const data = await res.json();
    expect(data.airports).toEqual(AIRPORTS);
    expect(data.airlines).toEqual(AIRLINES);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/reference"));
    expect(res.status).toBe(401);
  });
});
