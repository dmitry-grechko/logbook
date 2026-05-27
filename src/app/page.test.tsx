import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("@/components/marketing/LandingPage", () => ({
  LandingPage: () => <div data-testid="landing">Landing</div>,
}));

describe("HomePage", () => {
  it("renders landing page", () => {
    render(<HomePage />);
    expect(screen.getByTestId("landing")).toBeInTheDocument();
  });
});
