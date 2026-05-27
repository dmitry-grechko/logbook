import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { MapScreen } from "./MapScreen";

describe("MapScreen", () => {
  it("renders map and flight list", () => {
    renderWithProviders(<MapScreen />);
    expect(document.querySelector(".map-screen")).toBeInTheDocument();
    expect(document.querySelector(".flight-list")).toBeInTheDocument();
  });

  it("toggles globe and flat map styles", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MapScreen />);
    await user.click(screen.getByRole("button", { name: "Flat" }));
    expect(document.querySelector(".ft-map-wrap svg")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Globe" }));
  });

  it("filters flights by year", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MapScreen />);
    await user.click(screen.getByRole("button", { name: "2024" }));
    expect(screen.getByText(/flights/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "2025" }));
    await user.click(screen.getByRole("button", { name: "All" }));
  });

  it("focuses flight on list click and clears focus", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MapScreen />);
    const rows = document.querySelectorAll(".flight-row");
    await user.click(rows[0]);
    expect(screen.getByText("Focused")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Tap any flight")).toBeInTheDocument();
  });
});
