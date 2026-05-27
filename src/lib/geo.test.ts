import { describe, expect, it } from "vitest";
import { AIRPORTS, FLIGHTS } from "@/lib/data/seed";
import type { Flight } from "@/lib/types";
import { computeTotals, earthLaps, estimateMinutes, haversine } from "./geo";

describe("haversine", () => {
  it("computes distance between two airports", () => {
    const d = haversine(AIRPORTS.SFO, AIRPORTS.JFK);
    expect(d).toBeGreaterThan(2500);
    expect(d).toBeLessThan(2600);
  });

  it("returns zero for identical points", () => {
    expect(haversine(AIRPORTS.SFO, AIRPORTS.SFO)).toBe(0);
  });
});

describe("estimateMinutes", () => {
  it("estimates flight duration from miles", () => {
    expect(estimateMinutes(540)).toBe(90);
    expect(estimateMinutes(0)).toBe(30);
  });
});

describe("earthLaps", () => {
  it("formats laps around earth", () => {
    expect(earthLaps(24901)).toBe("1.00");
    expect(earthLaps(0)).toBe("0.00");
  });
});

describe("computeTotals", () => {
  it("returns zeros for empty flights", () => {
    expect(computeTotals([], AIRPORTS)).toEqual({
      flights: 0,
      miles: 0,
      minutes: 0,
      hours: 0,
      airports: 0,
      countries: 0,
      airlines: 0,
      topRoute: null,
      longest: null,
      shortest: null,
    });
  });

  it("aggregates stats for populated flights", () => {
    const stats = computeTotals(FLIGHTS, AIRPORTS);
    expect(stats.flights).toBe(FLIGHTS.length);
    expect(stats.miles).toBeGreaterThan(0);
    expect(stats.airports).toBeGreaterThan(0);
    expect(stats.countries).toBeGreaterThan(0);
    expect(stats.airlines).toBeGreaterThan(0);
    expect(stats.topRoute).not.toBeNull();
    expect(stats.longest!.miles).toBeGreaterThanOrEqual(stats.shortest!.miles);
  });

  it("handles a single flight", () => {
    const one: Flight = FLIGHTS[0];
    const stats = computeTotals([one], AIRPORTS);
    expect(stats.flights).toBe(1);
    expect(stats.longest).toEqual(one);
    expect(stats.shortest).toEqual(one);
    expect(stats.topRoute).toEqual({
      pair: [one.from, one.to].sort().join("↔"),
      count: 1,
    });
  });
});
