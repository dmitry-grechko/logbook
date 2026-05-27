import { describe, expect, it } from "vitest";
import { buildGlobeSvg } from "./globe-art";
import { HERO_ROUTES } from "@/lib/data/hero-routes";

describe("buildGlobeSvg", () => {
  it("renders globe markup with routes", () => {
    const svg = buildGlobeSvg(200, 200, { lambda: -30, phi: 18 }, HERO_ROUTES, { thick: true });
    expect(svg).toContain("<svg");
    expect(svg).toContain("<circle");
    expect(svg).toContain("stroke-linecap=\"round\"");
  });

  it("uses fallback colors when document is unavailable", () => {
    const originalDocument = globalThis.document;
    // @ts-expect-error coverage branch for SSR
    delete globalThis.document;
    const svg = buildGlobeSvg(120, 120, { lambda: 0, phi: 0 }, HERO_ROUTES);
    expect(svg).toContain("#c2603a");
    globalThis.document = originalDocument;
  });
});
