import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";

vi.mock("@/lib/jobs/boss", () => ({
  getBoss: vi.fn(async () => ({ send: vi.fn(async () => "job-1") })),
}));

describe("enqueueGmailScan with db", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("queues gmail scan when db is configured", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const { enqueueGmailScan } = await import("./imports");
    expect(await enqueueGmailScan(DEMO_USER_ID)).toEqual({ jobId: "job-1", queued: 1 });
  });

  it("returns none when boss is unavailable", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    vi.doMock("@/lib/jobs/boss", () => ({ getBoss: vi.fn(async () => null) }));
    vi.resetModules();
    const { enqueueGmailScan } = await import("./imports");
    expect(await enqueueGmailScan(DEMO_USER_ID)).toEqual({ jobId: "none", queued: 0 });
  });

  it("uses queued fallback when boss send returns no id", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    vi.doMock("@/lib/jobs/boss", () => ({
      getBoss: vi.fn(async () => ({ send: vi.fn(async () => null) })),
    }));
    vi.resetModules();
    const { enqueueGmailScan } = await import("./imports");
    expect(await enqueueGmailScan(DEMO_USER_ID)).toEqual({ jobId: "queued", queued: 1 });
  });
});
