import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockPostgres = vi.fn(() => ({ end: vi.fn() }));
const mockDrizzle = vi.fn(() => ({ query: vi.fn() }));

vi.mock("postgres", () => ({ default: mockPostgres }));
vi.mock("drizzle-orm/postgres-js", () => ({ drizzle: mockDrizzle }));

describe("db index", () => {
  beforeEach(() => {
    vi.resetModules();
    mockPostgres.mockClear();
    mockDrizzle.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("isDbConfigured returns false without POSTGRES_URL", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const { isDbConfigured } = await import("./index");
    expect(isDbConfigured()).toBe(false);
  });

  it("isDbConfigured returns true with POSTGRES_URL", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const { isDbConfigured } = await import("./index");
    expect(isDbConfigured()).toBe(true);
  });

  it("getDb returns null without POSTGRES_URL", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const { getDb } = await import("./index");
    expect(getDb()).toBeNull();
  });

  it("getDb creates client and drizzle instance once", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const mod = await import("./index");
    const db1 = mod.getDb();
    const db2 = mod.getDb();
    expect(db1).not.toBeNull();
    expect(db1).toBe(db2);
    expect(mockPostgres).toHaveBeenCalledTimes(1);
    expect(mockDrizzle).toHaveBeenCalledTimes(1);
  });

  it("re-exports schema", async () => {
    const mod = await import("./index");
    expect(mod.schema.users).toBeDefined();
  });
});
