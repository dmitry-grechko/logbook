import { afterEach, describe, expect, it, vi } from "vitest";
import { SESSION_COOKIE, SESSION_VALUE } from "./constants";
import {
  authorizeApiRequest,
  evaluateAuthGuard,
  evaluateRouteGuard,
  isProtectedAppPath,
  isPublicPath,
} from "./guard";

const authedCookie = `${SESSION_COOKIE}=${SESSION_VALUE}`;

describe("demo guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("identifies public paths", () => {
    expect(isPublicPath("/")).toBe(true);
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/terms")).toBe(true);
    expect(isPublicPath("/privacy")).toBe(true);
    expect(isPublicPath("/api/auth/session")).toBe(true);
    expect(isPublicPath("/map")).toBe(false);
  });

  it("identifies protected app paths", () => {
    expect(isProtectedAppPath("/overview")).toBe(true);
    expect(isProtectedAppPath("/map")).toBe(true);
    expect(isProtectedAppPath("/api/flights")).toBe(true);
    expect(isProtectedAppPath("/")).toBe(false);
    expect(isProtectedAppPath("/random")).toBe(false);
  });

  it("allows all routes when demo mode is off", () => {
    expect(evaluateRouteGuard("/map", null)).toEqual({ action: "allow" });
  });

  it("allows unauthenticated access to login", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/login", null)).toEqual({ action: "allow" });
  });

  it("allows unauthenticated access to marketing pages", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/", null)).toEqual({ action: "allow" });
    expect(evaluateRouteGuard("/terms", null)).toEqual({ action: "allow" });
  });

  it("redirects unauthenticated users to login for app routes", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/overview", null)).toEqual({ action: "redirect", url: "/login" });
  });

  it("allows non-app paths in demo mode", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/favicon.ico", null)).toEqual({ action: "allow" });
  });

  it("returns unauthorized for API without session", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/api/flights", null)).toEqual({ action: "unauthorized" });
  });

  it("allows authenticated access", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/map", authedCookie)).toEqual({ action: "allow" });
  });

  it("redirects authenticated users away from login", () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(evaluateRouteGuard("/login", authedCookie)).toEqual({ action: "redirect", url: "/overview" });
  });

  it("authorizes API requests outside demo mode", async () => {
    const result = await authorizeApiRequest(new Request("http://localhost/api/flights"));
    expect(result).toEqual({ userId: expect.any(String) });
  });

  it("rejects API requests without cookie in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const result = await authorizeApiRequest(new Request("http://localhost/api/flights"));
    expect(result).toBeInstanceOf(Response);
    if (result instanceof Response) {
      expect(result.status).toBe(401);
    }
  });

  it("authorizes API requests with cookie in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const result = await authorizeApiRequest(
      new Request("http://localhost/api/flights", { headers: { cookie: authedCookie } }),
    );
    expect(result).toEqual({ userId: expect.any(String) });
  });

  it("evaluates auth guard for protected routes", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "secret");
    vi.stubEnv("AUTH_SECRET", "secret");
    expect(evaluateAuthGuard("/map", false)).toEqual({ action: "redirect", url: "/login" });
    expect(evaluateAuthGuard("/map", true)).toEqual({ action: "allow" });
  });

  it("allows all routes when auth is not enforced", () => {
    expect(evaluateAuthGuard("/map", false)).toEqual({ action: "allow" });
  });
});
