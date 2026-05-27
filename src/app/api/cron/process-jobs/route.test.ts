import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/jobs/boss", () => ({
  registerJobHandlers: vi.fn(async () => {}),
}));

import { GET } from "./route";

describe("GET /api/cron/process-jobs", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows unauthenticated access in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await GET(new Request("http://localhost/api/cron/process-jobs"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, processed: 1 });
  });

  it("rejects missing auth in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "secret123");
    const res = await GET(new Request("http://localhost/api/cron/process-jobs"));
    expect(res.status).toBe(401);
  });

  it("accepts valid bearer token in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "secret123");
    const res = await GET(
      new Request("http://localhost/api/cron/process-jobs", {
        headers: { authorization: "Bearer secret123" },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, processed: 1 });
  });
});
