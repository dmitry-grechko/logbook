import { afterEach, describe, expect, it, vi } from "vitest";
import { PENDING_IMPORTS } from "@/lib/data/seed";
import { GET } from "./route";

describe("GET /api/imports/pending", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns pending imports", async () => {
    const res = await GET(new Request("http://localhost/api/imports/pending"));
    expect(await res.json()).toEqual(PENDING_IMPORTS);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/imports/pending"));
    expect(res.status).toBe(401);
  });
});
