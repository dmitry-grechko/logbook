import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("web app manifest", () => {
  it("defines PWA install metadata", () => {
    const m = manifest();
    expect(m.name).toBe("Logbook — your flight tracker");
    expect(m.short_name).toBe("Logbook");
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    expect(m.theme_color).toBe("#1a1714");
    expect(m.background_color).toBe("#f6f3ec");
    expect(m.icons?.length).toBeGreaterThanOrEqual(5);
    expect(m.icons?.some((icon) => icon.purpose === "maskable")).toBe(true);
  });
});
