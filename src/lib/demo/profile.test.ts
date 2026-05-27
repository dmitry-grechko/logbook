import { describe, expect, it } from "vitest";
import { getDemoProfile } from "./profile";

describe("getDemoProfile", () => {
  it("returns demo user profile with settings", () => {
    const profile = getDemoProfile();
    expect(profile.email).toBe("samira@example.com");
    expect(profile.settings.theme).toBe("editorial");
    expect(profile.gmailConnected).toBe(true);
  });
});
