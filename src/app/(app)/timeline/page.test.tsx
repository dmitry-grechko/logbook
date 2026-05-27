import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TimelinePage from "./page";

vi.mock("@/components/screens", () => ({
  Timeline: () => <div data-testid="timeline">Timeline</div>,
}));

describe("TimelinePage", () => {
  it("renders Timeline screen", () => {
    render(<TimelinePage />);
    expect(screen.getByTestId("timeline")).toBeInTheDocument();
  });
});
