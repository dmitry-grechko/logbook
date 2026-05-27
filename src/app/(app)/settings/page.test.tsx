import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SettingsPage from "./page";

vi.mock("@/components/screens", () => ({
  Settings: () => <div data-testid="settings">Settings</div>,
}));

describe("SettingsPage", () => {
  it("renders Settings screen", () => {
    render(<SettingsPage />);
    expect(screen.getByTestId("settings")).toBeInTheDocument();
  });
});
