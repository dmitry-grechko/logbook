import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach, vi } from "vitest";
import { mockPush, flushRaf } from "@/test/router-mocks";
import LoginPage from "./page";

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute("data-theme", "editorial");
  });

  it("renders Google sign-in by default", () => {
    render(<LoginPage />);
    expect(screen.getByText("Welcome aboard.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue with Google/i })).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });

  it("toggles theme and persists to localStorage", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByTitle("Cockpit"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("cockpit");
    expect(localStorage.getItem("logbook.theme")).toBe("cockpit");
  });

  it("loads saved theme from localStorage", async () => {
    localStorage.setItem("logbook.theme", "premium");
    render(<LoginPage />);
    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("premium");
    });
  });

  it("animates hero globe via requestAnimationFrame", () => {
    render(<LoginPage />);
    flushRaf(16);
    flushRaf(100);
    expect(document.querySelector(".auth__hero-art svg")).toBeInTheDocument();
  });

  it("continues with Google navigates to app", async () => {
    mockPush.mockClear();
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByRole("button", { name: /Continue with Google/i }));
    expect(mockPush).toHaveBeenCalledWith("/overview");
  });

  it("shows demo note and calls sign-in API in demo mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    mockPush.mockClear();
    const user = userEvent.setup();
    render(<LoginPage />);
    expect(screen.getByText(/Demo mode is active/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Continue with Google/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/auth/demo/signin", { method: "POST" });
    });
    expect(mockPush).toHaveBeenCalledWith("/overview");
    vi.unstubAllEnvs();
  });

  it("does not navigate when demo sign-in fails", async () => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 }));
    mockPush.mockClear();
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByRole("button", { name: /Continue with Google/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/auth/demo/signin", { method: "POST" });
    });
    expect(mockPush).not.toHaveBeenCalled();
    vi.unstubAllEnvs();
  });

  it("calls next-auth signIn when Google auth is configured", async () => {
    const { signIn } = await import("next-auth/react");
    vi.stubEnv("NEXT_PUBLIC_AUTH_ENABLED", "true");
    const user = userEvent.setup();
    render(<LoginPage />);
    await user.click(screen.getByRole("button", { name: /Continue with Google/i }));
    expect(signIn).toHaveBeenCalledWith("google", { callbackUrl: "/overview" });
    vi.unstubAllEnvs();
  });
});
