import { eq } from "drizzle-orm";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { getDb, isDbConfigured } from "@/lib/db";
import { userIdentities, users } from "@/lib/db/schema";
import type { UserSettings } from "@/lib/types";
import { getDefaultSettings } from "./flights";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  gmailConnected: boolean;
  gmailLastScanned: string | null;
  settings: UserSettings;
}

export async function upsertGoogleUser(params: {
  email: string;
  displayName: string;
  googleId: string;
}): Promise<string> {
  if (!isDbConfigured()) return DEMO_USER_ID;

  const db = getDb()!;
  const [existing] = await db.select().from(users).where(eq(users.email, params.email)).limit(1);

  let userId: string;
  if (existing) {
    userId = existing.id;
    await db.update(users).set({ displayName: params.displayName }).where(eq(users.id, userId));
  } else {
    const [created] = await db
      .insert(users)
      .values({
        email: params.email,
        displayName: params.displayName,
      })
      .returning({ id: users.id });
    userId = created.id;
  }

  const [identity] = await db
    .select()
    .from(userIdentities)
    .where(eq(userIdentities.providerUserId, params.googleId))
    .limit(1);

  if (!identity) {
    await db.insert(userIdentities).values({
      userId,
      provider: "google",
      providerUserId: params.googleId,
      scope: "openid email profile",
    });
  }

  return userId;
}

export async function getUserProfile(userId: string): Promise<UserProfile> {
  if (!isDbConfigured()) {
    const { getDemoProfile } = await import("@/lib/demo/profile");
    return getDemoProfile();
  }

  const db = getDb()!;
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    const { getDemoProfile } = await import("@/lib/demo/profile");
    return getDemoProfile();
  }

  const [gmail] = await db.select().from(userIdentities).where(eq(userIdentities.userId, userId)).limit(1);

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName ?? user.email,
    createdAt: user.createdAt.toISOString(),
    gmailConnected: Boolean(gmail),
    gmailLastScanned: user.gmailHistoryId ? "recently" : null,
    settings: {
      theme: (user.theme as UserSettings["theme"]) ?? getDefaultSettings().theme,
      mapStyle: (user.mapDefault as UserSettings["mapStyle"]) ?? getDefaultSettings().mapStyle,
      units: (user.units as UserSettings["units"]) ?? getDefaultSettings().units,
      density: (user.density as UserSettings["density"]) ?? getDefaultSettings().density,
    },
  };
}

export async function updateUserSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
  if (!isDbConfigured()) {
    return { ...getDefaultSettings(), ...settings };
  }

  const db = getDb()!;
  const [updated] = await db
    .update(users)
    .set({
      theme: settings.theme,
      mapDefault: settings.mapStyle,
      units: settings.units,
      density: settings.density,
    })
    .where(eq(users.id, userId))
    .returning();

  if (!updated) return { ...getDefaultSettings(), ...settings };

  return {
    theme: (updated.theme as UserSettings["theme"]) ?? getDefaultSettings().theme,
    mapStyle: (updated.mapDefault as UserSettings["mapStyle"]) ?? getDefaultSettings().mapStyle,
    units: (updated.units as UserSettings["units"]) ?? getDefaultSettings().units,
    density: (updated.density as UserSettings["density"]) ?? getDefaultSettings().density,
  };
}
