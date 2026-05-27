import { render } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { AIRPORTS, FLIGHTS } from "@/lib/data/seed";
import * as mapMath from "./map-math";
import { FlatMap } from "./FlatMap";

vi.mock("./map-math", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./map-math")>();
  return {
    ...actual,
    WORLD_RINGS: [[[170, 0], [-170, 0], [-160, 5]]] as [number, number][][],
    greatCircle: () =>
      [
        [170, 0],
        [-170, 0],
        [-160, 0],
      ] as [number, number][],
  };
});

const sampleFlights = FLIGHTS.slice(0, 1);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("FlatMap branch coverage", () => {
  it("splits land and arcs across the antimeridian", () => {
    const { container } = render(
      <FlatMap flights={sampleFlights} airports={AIRPORTS} accent="#c2603a" fg="#1a1714" bg="#f6f3ec" />,
    );
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
  });

  it("handles empty great-circle results", () => {
    vi.spyOn(mapMath, "greatCircle").mockReturnValue([]);
    const { container } = render(
      <FlatMap flights={sampleFlights} airports={AIRPORTS} accent="#c2603a" fg="#1a1714" bg="#f6f3ec" />,
    );
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
