import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { runGmailScan } from "./gmail-scan";

describe("runGmailScan", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 0 when db is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    expect(await runGmailScan(DEMO_USER_ID)).toBe(0);
  });

  it("inserts pending imports for user", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const inserts: unknown[] = [];
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
      insert: () => ({
        values: (row: unknown) => {
          inserts.push(row);
          return Promise.resolve();
        },
      }),
    } as never);

    const inserted = await runGmailScan(DEMO_USER_ID);
    expect(inserted).toBeGreaterThan(0);
    expect(inserts.length).toBeGreaterThan(0);
  });

  it("skips existing message ids", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [{ id: "existing" }],
          }),
        }),
      }),
      insert: vi.fn(),
    } as never);

    expect(await runGmailScan(DEMO_USER_ID)).toBe(0);
  });
});
