import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/auth.edge", () => ({
  edgeAuth: vi.fn(async () => null),
}));

import { evaluateRouteGuard } from "@/lib/demo/guard";
import { middleware } from "@/middleware";
import { NextRequest } from "next/server";

describe("middleware", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows public routes", async () => {
    const req = new NextRequest("http://localhost/login");
    expect((await middleware(req)).status).toBe(200);
  });

  it("redirects protected app routes in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const req = new NextRequest("http://localhost/map");
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
  });

  it("returns 401 for API routes without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const req = new NextRequest("http://localhost/api/flights");
    const res = await middleware(req);
    expect(res.status).toBe(401);
  });

  it("redirects unauthenticated users when OAuth auth is enforced", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    const { edgeAuth } = await import("@/auth.edge");
    vi.mocked(edgeAuth).mockResolvedValue(null as never);
    const req = new NextRequest("http://localhost/map");
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login");
  });

  it("allows authenticated users when OAuth auth is enforced", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    const { edgeAuth } = await import("@/auth.edge");
    vi.mocked(edgeAuth).mockResolvedValue({ user: { id: "user-1" } } as never);
    const req = new NextRequest("http://localhost/map");
    expect((await middleware(req)).status).toBe(200);
  });
});

describe("evaluateRouteGuard integration", () => {
  it("allows unknown paths", () => {
    expect(evaluateRouteGuard("/favicon.ico", null)).toEqual({ action: "allow" });
  });
});
