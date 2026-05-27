import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/jobs/boss", () => ({
  registerJobHandlers: vi.fn(async () => {}),
}));

import { GET, POST } from "./route";

describe("GET /api/cron/gmail-sync", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows unauthenticated access in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await GET(new Request("http://localhost/api/cron/gmail-sync"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, synced: 0 });
  });

  it("rejects missing auth in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "secret123");
    const res = await GET(new Request("http://localhost/api/cron/gmail-sync"));
    expect(res.status).toBe(401);
  });

  it("accepts valid bearer token in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "secret123");
    const res = await GET(
      new Request("http://localhost/api/cron/gmail-sync", {
        headers: { authorization: "Bearer secret123" },
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, synced: 0 });
  });
});

describe("POST /api/cron/gmail-sync", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("runs gmail scan via POST", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await POST(
      new Request("http://localhost/api/cron/gmail-sync", {
        method: "POST",
        body: JSON.stringify({ userId: "00000000-0000-0000-0000-000000000001" }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, inserted: 0 });
  });

  it("requires userId for POST", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await POST(new Request("http://localhost/api/cron/gmail-sync", { method: "POST", body: "{}" }));
    expect(res.status).toBe(400);
  });

  it("rejects POST without auth in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "secret123");
    const res = await POST(new Request("http://localhost/api/cron/gmail-sync", { method: "POST", body: "{}" }));
    expect(res.status).toBe(401);
  });

  it("handles invalid JSON body on POST", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const res = await POST(
      new Request("http://localhost/api/cron/gmail-sync", { method: "POST", body: "not-json" }),
    );
    expect(res.status).toBe(400);
  });
});
