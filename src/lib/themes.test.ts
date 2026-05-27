import { describe, expect, it } from "vitest";
import { THEME_PREVIEWS, THEMES } from "./themes";

describe("THEMES", () => {
  it("exports all theme palettes", () => {
    expect(Object.keys(THEMES).sort()).toEqual(["cockpit", "editorial", "premium"]);
    for (const theme of Object.values(THEMES)) {
      expect(theme).toMatchObject({
        name: expect.any(String),
        fg: expect.any(String),
        bg: expect.any(String),
        accent: expect.any(String),
        muted: expect.any(String),
      });
    }
  });
});

describe("THEME_PREVIEWS", () => {
  it("exports preview colors for each theme", () => {
    expect(Object.keys(THEME_PREVIEWS).sort()).toEqual(["cockpit", "editorial", "premium"]);
    for (const preview of Object.values(THEME_PREVIEWS)) {
      expect(preview).toMatchObject({
        bg: expect.any(String),
        fg: expect.any(String),
        accent: expect.any(String),
        line: expect.any(String),
      });
    }
  });
});
