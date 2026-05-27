import { describe, expect, it } from "vitest";
import * as screens from "./index";

describe("screens index", () => {
  it("re-exports all screen components", () => {
    expect(screens.StatTile).toBeTypeOf("function");
    expect(screens.Overview).toBeTypeOf("function");
    expect(screens.MapScreen).toBeTypeOf("function");
    expect(screens.Timeline).toBeTypeOf("function");
    expect(screens.Wrap).toBeTypeOf("function");
    expect(screens.Importer).toBeTypeOf("function");
    expect(screens.Settings).toBeTypeOf("function");
  });
});
