import { afterEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/auth";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { SESSION_COOKIE, SESSION_VALUE } from "@/lib/demo/constants";
import { authorizeApiRequest, resolveUserId } from "./resolve";

const authedCookie = `${SESSION_COOKIE}=${SESSION_VALUE}`;

describe("resolveUserId", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.mocked(auth).mockReset();
  });

  it("returns demo user id with valid session cookie in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const request = new Request("http://localhost/api/flights", {
      headers: { cookie: authedCookie },
    });
    expect(await resolveUserId(request)).toBe(DEMO_USER_ID);
  });

  it("returns null without session cookie in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(await resolveUserId(new Request("http://localhost/api/flights"))).toBeNull();
  });

  it("returns user id from auth session when auth is enforced", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    vi.mocked(auth).mockResolvedValue({ user: { id: "user-123" } } as never);
    expect(await resolveUserId(new Request("http://localhost/api/flights"))).toBe("user-123");
  });

  it("returns null when auth is enforced but session is missing", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    vi.mocked(auth).mockResolvedValue(null as never);
    expect(await resolveUserId(new Request("http://localhost/api/flights"))).toBeNull();
  });

  it("returns demo user id when auth is not enforced", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "false");
    expect(await resolveUserId(new Request("http://localhost/api/flights"))).toBe(DEMO_USER_ID);
  });
});

describe("authorizeApiRequest", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns user id when authorized", async () => {
    const result = await authorizeApiRequest(new Request("http://localhost/api/flights"));
    expect(result).toEqual({ userId: DEMO_USER_ID });
  });

  it("returns 401 response when unauthorized in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const result = await authorizeApiRequest(new Request("http://localhost/api/flights"));
    expect(result).toBeInstanceOf(Response);
    if (result instanceof Response) {
      expect(result.status).toBe(401);
      expect(await result.json()).toEqual({ error: "Unauthorized" });
    }
  });
});
