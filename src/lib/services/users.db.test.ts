import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { getUserProfile, updateUserSettings, upsertGoogleUser } from "./users";

describe("users db paths", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("updates existing google user", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [{ id: "user-1", email: "a@b.com" }],
          }),
        }),
      }),
      update: () => ({ set: () => ({ where: async () => undefined }) }),
      insert: vi.fn(),
    } as never);

    expect(
      await upsertGoogleUser({ email: "a@b.com", displayName: "A", googleId: "g1" }),
    ).toBe("user-1");
  });

  it("loads user profile from db", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => [
              {
                id: DEMO_USER_ID,
                email: "db@example.com",
                displayName: "DB User",
                createdAt: new Date("2024-01-01"),
                theme: "cockpit",
                mapDefault: "flat",
                units: "km",
                density: "compact",
                gmailHistoryId: "hist",
              },
            ],
          }),
        }),
      }),
    } as never);

    const profile = await getUserProfile(DEMO_USER_ID);
    expect(profile.email).toBe("db@example.com");
    expect(profile.settings.theme).toBe("cockpit");
  });

  it("uses defaults for missing profile fields", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    let selectCall = 0;
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => {
              selectCall += 1;
              if (selectCall === 1) {
                return [
                  {
                    id: DEMO_USER_ID,
                    email: "db@example.com",
                    displayName: null,
                    createdAt: new Date("2024-01-01"),
                    theme: null,
                    mapDefault: null,
                    units: null,
                    density: null,
                    gmailHistoryId: null,
                  },
                ];
              }
              return [];
            },
          }),
        }),
      }),
    } as never);

    const profile = await getUserProfile(DEMO_USER_ID);
    expect(profile.displayName).toBe("db@example.com");
    expect(profile.gmailConnected).toBe(false);
    expect(profile.gmailLastScanned).toBeNull();
    expect(profile.settings.theme).toBe("editorial");
    expect(profile.settings.mapStyle).toBe("globe");
  });

  it("falls back to demo profile when user missing", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({ limit: async () => [] }),
        }),
      }),
    } as never);
    const profile = await getUserProfile("missing");
    expect(profile.email).toBe("samira@example.com");
  });

  it("updates settings in db", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      update: () => ({
        set: () => ({
          where: () => ({
            returning: async () => [
              { theme: "premium", mapDefault: "globe", units: "mi", density: "regular" },
            ],
          }),
        }),
      }),
    } as never);
    const settings = await updateUserSettings(DEMO_USER_ID, { theme: "premium" });
    expect(settings.theme).toBe("premium");
  });

  it("uses defaults when updated settings fields are null", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      update: () => ({
        set: () => ({
          where: () => ({
            returning: async () => [
              { theme: null, mapDefault: null, units: null, density: null },
            ],
          }),
        }),
      }),
    } as never);
    const settings = await updateUserSettings(DEMO_USER_ID, { theme: "cockpit" });
    expect(settings.theme).toBe("editorial");
    expect(settings.mapStyle).toBe("globe");
  });

  it("returns merged defaults when user update returns nothing", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      update: () => ({
        set: () => ({
          where: () => ({ returning: async () => [] }),
        }),
      }),
    } as never);
    const settings = await updateUserSettings(DEMO_USER_ID, { theme: "cockpit" });
    expect(settings.theme).toBe("cockpit");
  });

  it("skips identity insert when google account already linked", async () => {
    vi.stubEnv("POSTGRES_URL", "postgres://localhost/test");
    let selectCall = 0;
    const insert = vi.fn();
    const db = await import("@/lib/db");
    vi.spyOn(db, "getDb").mockReturnValue({
      select: () => ({
        from: () => ({
          where: () => ({
            limit: async () => {
              selectCall += 1;
              if (selectCall === 1) return [{ id: "user-1", email: "a@b.com" }];
              return [{ userId: "user-1", providerUserId: "g1" }];
            },
          }),
        }),
      }),
      update: () => ({ set: () => ({ where: async () => undefined }) }),
      insert,
    } as never);

    await upsertGoogleUser({ email: "a@b.com", displayName: "A", googleId: "g1" });
    expect(insert).not.toHaveBeenCalled();
  });
});
