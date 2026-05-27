import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockGetDb = vi.fn();
const mockSeedReferenceData = vi.fn();
const mockSeedDemoUserData = vi.fn();

vi.mock("@/lib/db", () => ({
  getDb: (...args: unknown[]) => mockGetDb(...args),
}));

vi.mock("@/lib/services/flights", () => ({
  seedReferenceData: (...args: unknown[]) => mockSeedReferenceData(...args),
  seedDemoUserData: (...args: unknown[]) => mockSeedDemoUserData(...args),
}));

describe("runSeed", () => {
  beforeEach(() => {
    vi.resetModules();
    mockGetDb.mockReset();
    mockSeedReferenceData.mockReset();
    mockSeedDemoUserData.mockReset();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("throws when database is not configured", async () => {
    mockGetDb.mockReturnValue(null);
    const { runSeed } = await import("./seed");
    await expect(runSeed()).rejects.toThrow("POSTGRES_URL is not set");
  });

  it("seeds reference and demo data", async () => {
    mockGetDb.mockReturnValue({});
    mockSeedReferenceData.mockResolvedValue(undefined);
    mockSeedDemoUserData.mockResolvedValue(undefined);
    const { runSeed } = await import("./seed");
    await runSeed();
    expect(mockSeedReferenceData).toHaveBeenCalled();
    expect(mockSeedDemoUserData).toHaveBeenCalled();
  });
});
