import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import { mockPush } from "@/test/router-mocks";
import { AppProvider, useApp } from "./AppProvider";

function Probe() {
  const app = useApp();
  return (
    <div>
      <span data-testid="theme">{app.settings.theme}</span>
      <span data-testid="focus">{app.focusFlight?.id ?? "none"}</span>
      <button onClick={() => app.setSetting("theme", "cockpit")}>set-theme</button>
      <button onClick={() => app.goToFlight(FLIGHTS[0])}>go-flight</button>
    </div>
  );
}

describe("AppProvider", () => {
  it("hydrates and renders children", async () => {
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("theme")).toHaveTextContent("editorial");
    });
  });

  it("loads settings from localStorage", async () => {
    localStorage.setItem("logbook.settings", JSON.stringify({ theme: "premium" }));
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("theme")).toHaveTextContent("premium");
    });
  });

  it("ignores invalid localStorage JSON", async () => {
    localStorage.setItem("logbook.settings", "{bad");
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId("theme")).toHaveTextContent("editorial");
    });
  });

  it("persists settings to localStorage", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    await waitFor(() => screen.getByText("set-theme"));
    await user.click(screen.getByText("set-theme"));
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem("logbook.settings")!).theme).toBe("cockpit");
    });
    expect(document.documentElement.getAttribute("data-theme")).toBe("cockpit");
  });

  it("goToFlight sets focus and navigates", async () => {
    mockPush.mockClear();
    const user = userEvent.setup();
    render(
      <AppProvider>
        <Probe />
      </AppProvider>,
    );
    await waitFor(() => screen.getByText("go-flight"));
    await user.click(screen.getByText("go-flight"));
    expect(screen.getByTestId("focus")).toHaveTextContent(FLIGHTS[0].id);
    expect(mockPush).toHaveBeenCalledWith("/map");
  });

  it("useApp throws outside provider", () => {
    function Bad() {
      useApp();
      return null;
    }
    expect(() => render(<Bad />)).toThrow("useApp must be used within AppProvider");
  });
});
