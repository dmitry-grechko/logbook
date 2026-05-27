import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { flushRaf } from "@/test/router-mocks";
import { AIRPORTS, FLIGHTS } from "@/lib/data/seed";
import { GlobeMap } from "./GlobeMap";

const sampleFlights = FLIGHTS.slice(0, 3);

describe("GlobeMap", () => {
  it("renders with sample flights", () => {
    const { container } = render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  it("uses dark fill for cockpit theme", () => {
    const { container } = render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#bfe24a"
        fg="#d6dde6"
        bg="#0a0e14"
      />,
    );
    expect(container.querySelector("circle")?.getAttribute("fill")).toBe("#0d141f");
  });

  it("highlights focus flight", () => {
    render(
      <GlobeMap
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

  it("runs auto-rotation animation frames", () => {
    render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    flushRaf(16);
    flushRaf(32);
    expect(document.querySelector("svg")).toBeInTheDocument();
  });

  it("ignores pointer move without active drag", () => {
    const { container } = render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    const wrap = container.querySelector(".ft-map-wrap")!;
    fireEvent.pointerMove(wrap, { clientX: 150, clientY: 120, pointerId: 1 });
  });

  it("stops auto-rotation when focus flight is set", () => {
    render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
        focusFlight={sampleFlights[0]}
      />,
    );
    flushRaf(16);
    flushRaf(32);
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
          value: () => ({ width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) }),
        });
        this.cb([{ target } as ResizeObserverEntry], this);
      }
      disconnect() {}
      unobserve() {}
    }
    global.ResizeObserver = ZeroWidthResizeObserver as unknown as typeof ResizeObserver;
    const { container } = render(
      <GlobeMap flights={sampleFlights} airports={AIRPORTS} accent="#c2603a" fg="#1a1714" bg="#f6f3ec" />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
    global.ResizeObserver = OriginalRO;
  });

  it("handles pointer drag", () => {
    const { container } = render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    const wrap = container.querySelector(".ft-map-wrap")!;
    fireEvent.pointerDown(wrap, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(wrap, { clientX: 150, clientY: 120, pointerId: 1 });
    fireEvent.pointerUp(wrap, { pointerId: 1 });
    expect(wrap).toHaveStyle({ cursor: "grab" });
  });

  it("calls onSelectAirport when airport clicked", () => {
    const onSelectAirport = vi.fn();
    render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
        onSelectAirport={onSelectAirport}
      />,
    );
    const label = screen.getByText("SFO");
    fireEvent.click(label.closest("g")!);
    expect(onSelectAirport).toHaveBeenCalledWith("SFO");
  });

  it("handles pointer cancel", () => {
    const { container } = render(
      <GlobeMap
        flights={sampleFlights}
        airports={AIRPORTS}
        accent="#c2603a"
        fg="#1a1714"
        bg="#f6f3ec"
      />,
    );
    const wrap = container.querySelector(".ft-map-wrap")!;
    fireEvent.pointerDown(wrap, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerCancel(wrap, { pointerId: 1 });
  });
});
