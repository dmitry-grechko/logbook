import { describe, expect, it } from "vitest";
import { AIRLINES, AIRPORTS, FLIGHTS, PENDING_IMPORTS } from "./seed";

describe("seed data", () => {
  it("has flights", () => {
    expect(FLIGHTS.length).toBeGreaterThan(30);
  });

  it("has airport keys", () => {
    expect(Object.keys(AIRPORTS).length).toBeGreaterThan(30);
    expect(AIRPORTS.SFO).toMatchObject({
      name: expect.any(String),
      city: "San Francisco",
      lat: expect.any(Number),
      lng: expect.any(Number),
    });
  });

  it("has airlines", () => {
    expect(AIRLINES.UA.name).toBe("United");
  });

  it("sample flight has expected structure", () => {
    const f = FLIGHTS[0];
    expect(f).toMatchObject({
      id: expect.any(String),
      date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      from: expect.any(String),
      to: expect.any(String),
      airline: expect.any(String),
      flight: expect.any(String),
      miles: expect.any(Number),
      minutes: expect.any(Number),
      class: expect.any(String),
    });
    expect(f.miles).toBeGreaterThan(0);
    expect(f.minutes).toBeGreaterThan(0);
  });

  it("has pending imports", () => {
    expect(PENDING_IMPORTS.length).toBeGreaterThan(0);
  });
});
