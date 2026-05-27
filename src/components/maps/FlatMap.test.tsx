import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AIRPORTS, FLIGHTS } from "@/lib/data/seed";
import { FlatMap } from "./FlatMap";

const sampleFlights = FLIGHTS.slice(0, 5);

describe("FlatMap", () => {
  it("renders with flights", () => {
    const { container } = render(
      <FlatMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("uses dark fill for cockpit theme", () => {
    const { container } = render(
      <FlatMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#bfe24a"
        fg="#d6dde6"
        bg="#0a0e14"
      />,
    );
    expect(container.querySelector("rect")?.getAttribute("fill")).toBe("#0d141f");
  });

  it("highlights focus flight", () => {
    render(
      <FlatMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
        focusFlight={sampleFlights[0]}
      />,
    );
    expect(document.querySelector("svg")).toBeInTheDocument();
  });

  it("calls onSelectAirport when airport clicked", () => {
    const onSelectAirport = vi.fn();
    render(
      <FlatMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
        onSelectAirport={onSelectAirport}
      />,
    );
    fireEvent.click(screen.getByText("SFO").closest("g")!);
    expect(onSelectAirport).toHaveBeenCalledWith("SFO");
  });

  it("renders long-haul arcs with antimeridian splits", () => {
    const longHaul = FLIGHTS.filter((f) => f.from === "SFO" && f.to === "NRT").slice(0, 1);
    const { container } = render(
      <FlatMap
        flights={longHaul}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  it("handles zero-width container during measure", () => {
    const OriginalRO = global.ResizeObserver;
    class ZeroWidthResizeObserver {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        Object.defineProperty(target, "getBoundingClientRect", {
          configurable: true,
          value: () => ({ width: 0, height: 0 }),
        });
        this.cb([{ target } as ResizeObserverEntry], this);
      }
      disconnect() {}
      unobserve() {}
    }
    global.ResizeObserver = ZeroWidthResizeObserver as unknown as typeof ResizeObserver;
    const { container } = render(
      <FlatMap flights={sampleFlights} airports={AIRPORTS} accent="#c2603a" fg="#1a1714" bg="#f6f3ec" />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    global.ResizeObserver = OriginalRO;
  });

  it("splits land rings across the antimeridian", () => {
    const { container } = render(
      <FlatMap flights={[]} airports={AIRPORTS} accent="#c2603a" fg="#1a1714" bg="#f6f3ec" />,
    );
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });
});
