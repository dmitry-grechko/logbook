import type { ThemeId, ThemePalette } from "./types";

export const THEMES: Record<ThemeId, ThemePalette> = {
  editorial: {
    name: "Editorial",
    fg: "#1a1714",
    bg: "#f6f3ec",
    accent: "#c2603a",
    muted: "#8a7d6a",
  },
  cockpit: {
    name: "Cockpit",
    fg: "#d6dde6",
    bg: "#0a0e14",
    accent: "#bfe24a",
    muted: "#5a6577",
  },
  premium: {
    name: "Premium",
    fg: "#15130f",
    bg: "#faf8f5",
    accent: "#4a5a7c",
    muted: "#8b8576",
  },
};

export const THEME_PREVIEWS = {
  editorial: { bg: "#f6f3ec", fg: "#1a1714", accent: "#c2603a", line: "#d8d0bf" },
  cockpit: { bg: "#0a0e14", fg: "#d6dde6", accent: "#bfe24a", line: "#1d2532" },
  premium: { bg: "#faf8f5", fg: "#15130f", accent: "#4a5a7c", line: "#e1dccf" },
};
