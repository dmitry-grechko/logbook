import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach } from "vitest";
import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute("data-theme", "editorial");
  });

  it("renders hero and primary CTAs", () => {
    render(<LandingPage />);
    expect(screen.getByRole("heading", { level: 1, name: /Every flight/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start your logbook/i })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /See a demo/i })).toHaveAttribute("href", "/overview");
  });

  it("toggles theme from landing nav", async () => {
    const user = userEvent.setup();
    render(<LandingPage />);
    await user.click(screen.getByTitle("Cockpit"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("cockpit");
  });
});
