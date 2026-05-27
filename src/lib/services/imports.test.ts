import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { acceptAllImports, acceptImport, enqueueGmailScan, rejectImport } from "./imports";

describe("imports service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("accepts a pending import from seed data", async () => {
    const flight = await acceptImport(DEMO_USER_ID, "p1");
    expect(flight?.flight).toBe("UA930");
  });

  it("returns null for unknown import", async () => {
    expect(await acceptImport(DEMO_USER_ID, "missing")).toBeNull();
  });

  it("returns null for import without detected flight", async () => {
    expect(await acceptImport(DEMO_USER_ID, "p5")).toBeNull();
  });

  it("rejects imports in seed mode", async () => {
    expect(await rejectImport(DEMO_USER_ID, "p1")).toBe(true);
  });

  it("accepts all imports with detected flights", async () => {
    const accepted = await acceptAllImports(DEMO_USER_ID);
    expect(accepted.length).toBeGreaterThan(0);
  });

  it("returns demo scan result in seed mode", async () => {
    expect(await enqueueGmailScan(DEMO_USER_ID)).toEqual({ jobId: "demo-scan", queued: 0 });
  });
});
