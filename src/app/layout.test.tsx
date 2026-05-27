import React from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Instrument_Serif: () => ({ variable: "--font-instrument-serif" }),
  Cormorant_Garamond: () => ({ variable: "--font-cormorant" }),
  Geist: () => ({ variable: "--font-geist" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
  JetBrains_Mono: () => ({ variable: "--font-jetbrains" }),
}));

describe("RootLayout metadata", () => {
  it("exports metadata", async () => {
    const mod = await import("./layout");
    expect(mod.metadata.title).toBe("Logbook — your flight tracker");
    expect(mod.metadata.description).toContain("mile");
  });

  it("renders html shell", async () => {
    const { default: RootLayout } = await import("./layout");
    const tree = RootLayout({ children: <div>child</div> });
    expect(tree.type).toBe("html");
    expect(tree.props.lang).toBe("en");
  });
});
