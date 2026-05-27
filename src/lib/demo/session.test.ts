import { afterEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE, SESSION_VALUE } from "./constants";
import { clearSessionCookieHeader, hasValidSessionCookie, sessionCookieHeader } from "./session";

describe("demo session cookies", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("validates session cookie", () => {
    expect(hasValidSessionCookie(null)).toBe(false);
    expect(hasValidSessionCookie("other=1")).toBe(false);
    expect(hasValidSessionCookie(`${SESSION_COOKIE}=wrong`)).toBe(false);
    expect(hasValidSessionCookie(`${SESSION_COOKIE}=${SESSION_VALUE}`)).toBe(true);
    expect(hasValidSessionCookie(`a=1; ${SESSION_COOKIE}=${SESSION_VALUE}; b=2`)).toBe(true);
  });

  it("builds session set-cookie header", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(sessionCookieHeader()).toContain(`${SESSION_COOKIE}=${SESSION_VALUE}`);
    expect(sessionCookieHeader()).toContain("HttpOnly");
  });

  it("adds Secure in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieHeader()).toContain("Secure");
  });

  it("clears session cookie", () => {
    expect(clearSessionCookieHeader()).toContain("Max-Age=0");
  });
});
