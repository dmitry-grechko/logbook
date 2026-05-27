import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatTile } from "./StatTile";

describe("StatTile", () => {
  it("renders label and value", () => {
    render(<StatTile label="Flights" value={42} />);
    expect(screen.getByText("Flights")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders unit and sub text", () => {
    render(<StatTile label="Distance" value="1,234" unit="mi" sub="2 days" big />);
    expect(screen.getByText("mi")).toBeInTheDocument();
    expect(screen.getByText("2 days")).toBeInTheDocument();
    expect(document.querySelector(".stat-tile--big")).toBeInTheDocument();
  });
});
