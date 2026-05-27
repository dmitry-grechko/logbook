import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import MapPage from "./page";

vi.mock("@/components/screens", () => ({
  MapScreen: () => <div data-testid="map-screen">MapScreen</div>,
}));

describe("MapPage", () => {
  it("renders MapScreen", () => {
    render(<MapPage />);
    expect(screen.getByTestId("map-screen")).toBeInTheDocument();
  });
});
