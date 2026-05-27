import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import WrapPage from "./page";

vi.mock("@/components/screens", () => ({
  Wrap: () => <div data-testid="wrap">Wrap</div>,
}));

describe("WrapPage", () => {
  it("renders Wrap screen", () => {
    render(<WrapPage />);
    expect(screen.getByTestId("wrap")).toBeInTheDocument();
  });
});
