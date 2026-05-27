import type { UserSettings } from "@/lib/types";

export const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";
export const SESSION_COOKIE = "logbook_session";
export const SESSION_VALUE = "demo";

export const DEMO_PROFILE = {
  id: DEMO_USER_ID,
  email: "samira@example.com",
  displayName: "Samira Khoury",
  createdAt: "2024-01-01T00:00:00.000Z",
  gmailConnected: true,
  gmailLastScanned: "12 minutes ago",
} as const;

export const DEFAULT_DEMO_SETTINGS: UserSettings = {
  theme: "editorial",
  mapStyle: "globe",
  units: "mi",
  density: "regular",
};
