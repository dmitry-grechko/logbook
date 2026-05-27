import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { getUserProfile, updateUserSettings, upsertGoogleUser } from "./users";

describe("users service", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns demo user id when db is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    expect(
      await upsertGoogleUser({
        email: "test@example.com",
        displayName: "Test",
        googleId: "gid",
      }),
    ).toBe(DEMO_USER_ID);
  });

  it("returns demo profile when db is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const profile = await getUserProfile(DEMO_USER_ID);
    expect(profile.email).toBe("samira@example.com");
  });

  it("merges settings when db is not configured", async () => {
    vi.stubEnv("POSTGRES_URL", "");
    const settings = await updateUserSettings(DEMO_USER_ID, { theme: "cockpit" });
    expect(settings.theme).toBe("cockpit");
  });

  it("upserts google user in db", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [],
          }),
        }),
      }),
      insert: () => ({
        values: () => ({
          returning: async () => [{ id: "user-1" }],
        }),
      }),
    } as never);

    const userId = await upsertGoogleUser({
      email: "new@example.com",
      displayName: "New User",
      googleId: "google-1",
    });
    expect(userId).toBe("user-1");
  });
});
