import { describe, expect, it } from "vitest";
import { fmtDate, fmtHours, fmtMiles, monthLabel, unitLabel } from "./format";

describe("fmtMiles", () => {
  it("formats miles by default", () => {
    expect(fmtMiles(1234)).toBe("1,234");
  });

  it("converts to km when units is km", () => {
    expect(fmtMiles(100, "km")).toBe("161");
  });
});

describe("unitLabel", () => {
  it("returns mi or km", () => {
    expect(unitLabel("mi")).toBe("mi");
    expect(unitLabel("km")).toBe("km");
  });
});

describe("fmtHours", () => {
  it("formats minutes as hours and minutes", () => {
    expect(fmtHours(90)).toBe("1h 30m");
    expect(fmtHours(5)).toBe("0h 05m");
  });
});

describe("fmtDate", () => {
  it("formats full date", () => {
    expect(fmtDate("2024-03-04")).toMatch(/Mar/);
    expect(fmtDate("2024-03-04")).toMatch(/2024/);
  });

  it("formats short date without year", () => {
    const short = fmtDate("2024-03-04", { short: true });
    expect(short).toMatch(/Mar/);
    expect(short).not.toMatch(/2024/);
  });
});

describe("monthLabel", () => {
  it("formats month and year", () => {
    expect(monthLabel("2024-03-04")).toMatch(/Mar 2024/);
  });
});
