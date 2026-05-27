import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { flushRaf } from "@/test/router-mocks";
import LoginPage from "./page";

vi.mock("@/components/maps/map-math", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/maps/map-math")>();
  return {
    ...actual,
    orthographic: () => null,
  };
});

describe("LoginPage HeroGlobe branches", () => {
  it("skips empty paths when projections are hidden", () => {
    render(<LoginPage />);
    flushRaf(16);
    flushRaf(100);
    expect(document.querySelector(".auth__hero-art")?.innerHTML).toContain("<svg");
  });

  it("skips drawing when hero has zero dimensions", () => {
    const OriginalRO = global.ResizeObserver;
    class ZeroHeroResizeObserver {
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
    global.ResizeObserver = ZeroHeroResizeObserver as unknown as typeof ResizeObserver;
    render(<LoginPage />);
    flushRaf(16);
    expect(document.querySelector(".auth__hero-art")?.innerHTML).toBe("");
    global.ResizeObserver = OriginalRO;
  });
});
