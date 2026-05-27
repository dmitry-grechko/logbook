import { afterEach, describe, expect, it, vi } from "vitest";

const mockStart = vi.fn();
const mockCreateQueue = vi.fn();
const mockWork = vi.fn();
const mockSend = vi.fn();

vi.mock("pg-boss", () => ({
  default: class MockPgBoss {
    start = mockStart;
    createQueue = mockCreateQueue;
    work = mockWork;
    send = mockSend;
    constructor(_url: string) {
      void _url;
    }
  },
}));

describe("pg-boss helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    mockStart.mockReset();
    mockCreateQueue.mockReset();
    mockWork.mockReset();
    mockSend.mockReset();
  });

  it("returns null when db is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const { getBoss } = await import("./boss");
    expect(await getBoss()).toBeNull();
  });

  it("skips handler registration when boss is unavailable", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const { registerJobHandlers } = await import("./boss");
    await expect(registerJobHandlers()).resolves.toBeUndefined();
    expect(mockWork).not.toHaveBeenCalled();
  });

  it("starts boss and registers handlers", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    mockStart.mockResolvedValue(undefined);
    mockCreateQueue.mockResolvedValue(undefined);
    mockWork.mockImplementation(async (_name, handler) => {
      await handler([{ data: { userId: "00000000-0000-0000-0000-000000000001" } }]);
    });

    const gmailScan = await import("./gmail-scan");
    vi.spyOn(gmailScan, "runGmailScan").mockResolvedValue(1);

    const { getBoss, registerJobHandlers } = await import("./boss");
    expect(await getBoss()).not.toBeNull();
    await registerJobHandlers();
    expect(mockWork).toHaveBeenCalled();
  });
});
