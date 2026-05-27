import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mockPush } from "@/test/router-mocks";
import { renderWithProviders } from "@/test/test-utils";
import { Settings } from "./Settings";

describe("Settings", () => {
  it("renders settings sections", () => {
    renderWithProviders(<Settings />);
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Appearance")).toBeInTheDocument();
    expect(screen.getByText("Map")).toBeInTheDocument();
    expect(screen.getByText("Units")).toBeInTheDocument();
  });

  it("changes theme", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Settings />);
    await user.click(screen.getByRole("button", { name: /Cockpit/i }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("cockpit");
  });

  it("changes density, map style, and units", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Settings />);
    await user.click(screen.getByRole("button", { name: "Compact" }));
    await user.click(screen.getByRole("button", { name: "Regular" }));
    await user.click(screen.getByRole("button", { name: /Flat Equirectangular/i }));
    await user.click(screen.getByRole("button", { name: /Globe/i }));
    await user.click(screen.getByRole("button", { name: "Kilometres" }));
    await user.click(screen.getByRole("button", { name: "Miles" }));
  });

  it("signs out via router", async () => {
    mockPush.mockClear();
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const user = userEvent.setup();
    renderWithProviders(<Settings />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(global.fetch).toHaveBeenCalledWith("/api/auth/signout", { method: "POST" });
    expect(mockPush).toHaveBeenCalledWith("/login");
    vi.unstubAllEnvs();
  });

  it("signs out with next-auth when configured", async () => {
    const { signOut } = await import("next-auth/react");
    vi.stubEnv("NEXT_PUBLIC_AUTH_ENABLED", "true");
    const user = userEvent.setup();
    renderWithProviders(<Settings />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/login" });
    vi.unstubAllEnvs();
  });

  it("signs out in open dev mode without auth providers", async () => {
    mockPush.mockClear();
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "false");
    vi.stubEnv("NEXT_PUBLIC_AUTH_ENABLED", "false");
    const user = userEvent.setup();
    renderWithProviders(<Settings />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(mockPush).toHaveBeenCalledWith("/login");
    vi.unstubAllEnvs();
  });
});
