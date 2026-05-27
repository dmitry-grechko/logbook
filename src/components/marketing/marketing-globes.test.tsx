import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { flushRaf } from "@/test/router-mocks";
import { LandingHeroGlobe } from "./LandingHeroGlobe";
import { LoginHeroGlobe } from "./LoginHeroGlobe";
import { LandingFeatureMap } from "./LandingFeatureMap";

vi.mock("@/lib/data/hero-routes", () => ({
  LANDING_ROUTES: [
    [{ lat: 35.772, lng: 140.393 }, { lat: 37.619, lng: -122.375 }],
    [{ lat: 1, lng: 1 }, { lat: 1, lng: 1 }],
  ],
  HERO_ROUTES: [[{ lat: 1, lng: 1 }, { lat: 1, lng: 1 }]],
}));

describe("marketing globe components", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("animates landing hero globe", () => {
    render(<LandingHeroGlobe />);
    flushRaf(16);
    flushRaf(100);
    expect(document.querySelector(".hero__art svg")).toBeInTheDocument();
  });

  it("animates login hero globe", () => {
    render(<LoginHeroGlobe />);
    flushRaf(16);
    flushRaf(100);
    expect(document.querySelector(".auth__hero-art svg")).toBeInTheDocument();
  });

  it("draws landing feature map", () => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      getPropertyValue: () => "",
    } as unknown as CSSStyleDeclaration);
    render(<LandingFeatureMap />);
    expect(document.querySelector("#feature-map-art svg")).toBeInTheDocument();
  });

  it("skips drawing when containers have zero size", () => {
    const OriginalRO = global.ResizeObserver;
    class ZeroResizeObserver {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        Object.defineProperty(target, "clientWidth", { configurable: true, value: 0 });
        Object.defineProperty(target, "clientHeight", { configurable: true, value: 0 });
        this.cb([{ target } as ResizeObserverEntry], this);
      }
      disconnect() {}
      unobserve() {}
    }
    global.ResizeObserver = ZeroResizeObserver as unknown as typeof ResizeObserver;
    render(<LandingHeroGlobe />);
    render(<LoginHeroGlobe />);
    render(<LandingFeatureMap />);
    flushRaf(16);
    expect(document.querySelector(".hero__art")?.innerHTML).toBe("");
    expect(document.querySelector(".auth__hero-art")?.innerHTML).toBe("");
    expect(document.querySelector("#feature-map-art")?.innerHTML).toBe("");
    global.ResizeObserver = OriginalRO;
  });
});
