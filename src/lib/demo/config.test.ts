import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoMode, isDemoModeClient } from "./config";

describe("demo config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("detects server demo mode", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(isDemoMode()).toBe(true);
    vi.stubEnv("LOGBOOK_DEMO", "false");
    expect(isDemoMode()).toBe(false);
  });

  it("detects client demo mode", () => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    expect(isDemoModeClient()).toBe(true);
  });
});
