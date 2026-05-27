import { afterEach, describe, expect, it, vi } from "vitest";
import { isAuthConfiguredClient } from "./client";

describe("auth client", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns true when public auth flag is enabled", () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_ENABLED", "true");
    expect(isAuthConfiguredClient()).toBe(true);
  });

  it("returns false when public auth flag is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_ENABLED", "");
    expect(isAuthConfiguredClient()).toBe(false);
  });
});
