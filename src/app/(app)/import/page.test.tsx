import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ImportPage from "./page";

vi.mock("@/components/screens", () => ({
  Importer: () => <div data-testid="importer">Importer</div>,
}));

describe("ImportPage", () => {
  it("renders Importer screen", () => {
    render(<ImportPage />);
    expect(screen.getByTestId("importer")).toBeInTheDocument();
  });
});
