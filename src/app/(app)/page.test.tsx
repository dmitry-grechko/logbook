import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import OverviewPage from "./page";

vi.mock("@/components/screens", () => ({
  Overview: () => <div data-testid="overview">Overview</div>,
}));

describe("OverviewPage", () => {
  it("renders Overview screen", () => {
    render(<OverviewPage />);
    expect(screen.getByTestId("overview")).toBeInTheDocument();
  });
});
