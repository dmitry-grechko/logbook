import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, PATCH } from "./route";

describe("GET /api/me", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns demo user profile", async () => {
    const res = await GET(new Request("http://localhost/api/me"));
    const data = await res.json();
    expect(data.email).toBe("samira@example.com");
    expect(data.displayName).toBe("Samira Khoury");
    expect(data.settings.theme).toBe("editorial");
    expect(data.gmailConnected).toBe(true);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/me"));
    expect(res.status).toBe(401);
  });
});

describe("PATCH /api/me", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("echoes patched settings", async () => {
    const body = { theme: "cockpit", units: "km" };
    const res = await PATCH(
      new Request("http://localhost/api/me", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    );
    expect(await res.json()).toEqual({
      settings: {
        theme: "cockpit",
        mapStyle: "globe",
        units: "km",
        density: "regular",
      },
    });
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await PATCH(
      new Request("http://localhost/api/me", {
        method: "PATCH",
        body: JSON.stringify({ theme: "cockpit" }),
      }),
    );
    expect(res.status).toBe(401);
  });
});
