import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushRaf } from "@/test/router-mocks";
import { renderWithProviders } from "@/test/test-utils";
import { useLogbookData } from "@/hooks/useLogbookData";
import { Importer } from "./Importer";

async function finishScanning(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Connect Gmail" }));
  for (let i = 0; i < 50; i++) {
    vi.advanceTimersByTime(100);
    flushRaf(i * 100);
    if (!screen.queryByText(/Scanning your inbox/)) break;
  }
}

describe("Importer", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("shows connect card initially", () => {
    renderWithProviders(<Importer />);
    expect(screen.getByRole("heading", { name: "Connect Gmail" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Connect Gmail" })).toBeInTheDocument();
  });

  it("redirects to Gmail OAuth outside demo mode", async () => {
    vi.unstubAllEnvs();
    const location = { href: "http://localhost/import" };
    vi.stubGlobal("location", location);
    const user = userEvent.setup();
    renderWithProviders(<Importer />);
    await user.click(screen.getByRole("button", { name: "Connect Gmail" }));
    expect(location.href).toBe("/api/integrations/gmail/connect");
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
  });

  it("runs connect flow through scanning to review", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithProviders(<Importer />);
    await finishScanning(user);
    await waitFor(() => {
      expect(screen.getByText(/flights need review/)).toBeInTheDocument();
    });
    vi.useRealTimers();
  });

  it("accepts and rejects flights", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithProviders(<Importer />);
    await finishScanning(user);
    await waitFor(() => screen.getByRole("button", { name: "Add to my log" }));
    await user.click(screen.getByRole("button", { name: "Add to my log" }));
    await user.click(screen.getByRole("button", { name: "Not a flight" }));
    vi.useRealTimers();
  });

  it("approve all shows empty state with airline fallback", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithProviders(<Importer />);
    await finishScanning(user);
    await waitFor(() => screen.getByRole("button", { name: "Approve all" }));
    await user.click(screen.getByRole("button", { name: "Approve all" }));
    await waitFor(() => {
      expect(screen.getByText("Queue cleared")).toBeInTheDocument();
    });
    vi.useRealTimers();
  });

  it("shows airline code when airline is unknown during review", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    vi.spyOn(await import("@/hooks/useLogbookData"), "useLogbookData").mockReturnValue({
      airports: { SFO: { city: "San Francisco" }, LHR: { city: "London" } },
      airlines: {},
      pendingImports: [
        {
          id: "p-test",
          subject: "Test",
          from: "test@air.com",
          detected: { date: "2025-05-12", from: "SFO", to: "LHR", airline: "XX", flight: "XX100" },
          confidence: 0.95,
        },
      ],
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLogbookData>);
    renderWithProviders(<Importer />);
    await finishScanning(user);
    await waitFor(() => expect(screen.getByText("XX")).toBeInTheDocument());
    vi.useRealTimers();
  });
});
