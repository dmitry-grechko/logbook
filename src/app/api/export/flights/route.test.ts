import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/export/flights", () => {
  it("returns CSV export", async () => {
    const res = await GET(new Request("http://localhost/api/export/flights"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    const text = await res.text();
    expect(text.startsWith("date,from,to,airline,flight,miles,minutes,class")).toBe(true);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/export/flights"));
    expect(res.status).toBe(401);
  });
});
