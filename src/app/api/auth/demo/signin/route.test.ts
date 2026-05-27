import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/auth/demo/signin", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 403 outside demo mode", async () => {
    const res = await POST();
    expect(res.status).toBe(403);
  });

  it("sets session cookie in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST();
    expect(res.status).toBe(200);
    expect(res.headers.get("Set-Cookie")).toContain("logbook_session=demo");
    const body = await res.json();
    expect(body.user.email).toBe("samira@example.com");
  });
});
