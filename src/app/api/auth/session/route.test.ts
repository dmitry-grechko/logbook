import { afterEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/auth";
import { SESSION_COOKIE, SESSION_VALUE } from "@/lib/demo/constants";
import { GET } from "./route";

describe("GET /api/auth/session", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns authenticated dev session outside demo mode", async () => {
    const res = await GET(new Request("http://localhost/api/auth/session"));
    const body = await res.json();
    expect(body.authenticated).toBe(true);
    expect(body.demo).toBe(false);
    expect(body.user.email).toBe("samira@example.com");
  });

  it("returns unauthenticated in demo mode without cookie", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/auth/session"));
    expect(await res.json()).toEqual({ authenticated: false, demo: true });
  });

  it("returns authenticated demo user with cookie", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(
      new Request("http://localhost/api/auth/session", {
        headers: { cookie: `${SESSION_COOKIE}=${SESSION_VALUE}` },
      }),
    );
    const body = await res.json();
    expect(body.authenticated).toBe(true);
    expect(body.user.displayName).toBe("Samira Khoury");
  });

  it("returns unauthenticated when auth is enforced without session", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    vi.mocked(auth).mockResolvedValue(null as never);
    const res = await GET(new Request("http://localhost/api/auth/session"));
    expect(await res.json()).toEqual({ authenticated: false, demo: false });
  });
});
