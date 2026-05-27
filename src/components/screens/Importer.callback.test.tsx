import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockReplace, mockUseSearchParams } from "@/test/router-mocks";
import { renderWithProviders } from "@/test/test-utils";
import { Importer } from "./Importer";

describe("Importer Gmail callback", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    mockReplace.mockClear();
    mockUseSearchParams.mockReturnValue(new URLSearchParams("gmail=connected"));
  });

  it("starts scanning after returning from Gmail OAuth", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderWithProviders(<Importer />);
    await waitFor(() => expect(screen.getByText(/Scanning your inbox/)).toBeInTheDocument());
    expect(mockReplace).toHaveBeenCalledWith("/import");
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("ignores gmail error callbacks", () => {
    mockUseSearchParams.mockReturnValue(new URLSearchParams("gmail=error"));
    renderWithProviders(<Importer />);
    expect(screen.getByRole("heading", { name: "Connect Gmail" })).toBeInTheDocument();
    expect(mockReplace).toHaveBeenCalledWith("/import");
    vi.unstubAllEnvs();
  });
});
