import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavIcon } from "./NavIcon";

describe("NavIcon", () => {
  const ids = ["overview", "map", "timeline", "wrap", "import", "settings"] as const;

  it.each(ids)("renders icon for %s", (id) => {
    const { container } = render(<NavIcon id={id} />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("returns null for unknown id", () => {
    const { container } = render(<NavIcon id="unknown" />);
    expect(container.firstChild).toBeNull();
  });
});
