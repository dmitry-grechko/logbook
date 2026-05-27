import { describe, expect, it } from "vitest";
import { buildArcPath, equi, greatCircle, orthographic } from "./map-math";

describe("orthographic", () => {
  it("projects visible hemisphere points", () => {
    const p = orthographic(0, 0, { lambda: 0, phi: 0 }, 100, 100, 50);
    expect(p).toEqual([100, 100]);
  });

  it("returns null for back hemisphere", () => {
    const p = orthographic(180, 0, { lambda: 0, phi: 0 }, 100, 100, 50);
    expect(p).toBeNull();
  });
});

describe("equi", () => {
  it("projects lng/lat to x/y", () => {
    const [x, y] = equi(0, 0, 360, 138);
    expect(x).toBe(180);
    expect(y).toBeCloseTo(78, 0);
  });
});

describe("greatCircle", () => {
  it("returns single point for identical coordinates", () => {
    const pts = greatCircle({ lat: 37, lng: -122 }, { lat: 37, lng: -122 });
    expect(pts).toEqual([[-122, 37]]);
  });

  it("returns interpolated arc for different points", () => {
    const pts = greatCircle({ lat: 37, lng: -122 }, { lat: 40, lng: -73 }, 4);
    expect(pts.length).toBe(5);
    expect(pts[0]).toEqual([-122, 37]);
    expect(pts[4][0]).toBeCloseTo(-73, 0);
  });
});

describe("buildArcPath", () => {
  it("builds path from projected coordinates", () => {
    const d = buildArcPath(
      [
        [0, 0],
        [10, 5],
      ],
      () => [1, 2],
    );
    expect(d).toContain("M1.0,2.0");
    expect(d).toContain("L1.0,2.0");
  });

  it("skips null projected points", () => {
    let call = 0;
    const d = buildArcPath(
      [
        [0, 0],
        [10, 0],
        [20, 0],
      ],
      () => {
        call += 1;
        return call === 2 ? null : [call, call];
      },
    );
    expect(d).toBeTruthy();
    expect(d).toContain("M1.0,1.0");
    expect(d).toContain("M3.0,3.0");
  });

  it("returns null when all points are hidden", () => {
    const d = buildArcPath(
      [
        [0, 0],
        [10, 0],
      ],
      () => null,
    );
    expect(d).toBeNull();
  });
});
