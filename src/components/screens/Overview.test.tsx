import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, afterEach } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import * as useLogbookDataModule from "@/hooks/useLogbookData";
import { mockPush } from "@/test/router-mocks";
import { renderWithProviders } from "@/test/test-utils";
import { Overview } from "./Overview";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Overview", () => {
  it("renders key stats and links", async () => {
    renderWithProviders(<Overview />);
    expect(screen.getByText(/Your travel · live/)).toBeInTheDocument();
    expect(screen.getByText(/Across .* flights/)).toBeInTheDocument();
    expect(screen.getByText("Where you've been")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open map/ })).toHaveAttribute("href", "/map");
    expect(screen.getByRole("link", { name: /All flights/ })).toHaveAttribute("href", "/timeline");
    expect(screen.getByText("Recent flights")).toBeInTheDocument();
  });

  it("shows airline code when airline is unknown", () => {
    vi.spyOn(useLogbookDataModule, "useLogbookData").mockReturnValue({
      airports: { SFO: { city: "San Francisco" }, JFK: { city: "New York" } },
      airlines: {},
      flights: [{ ...FLIGHTS[0], airline: "XX" }],
      pendingImports: [],
      totals: () => ({
        flights: 1,
        miles: 100,
        minutes: 60,
        hours: 1,
        airports: 2,
        countries: 1,
        airlines: 1,
        topRoute: { pair: "JFK↔SFO", count: 1 },
        longest: FLIGHTS[0],
        shortest: FLIGHTS[0],
      }),
    } as unknown as ReturnType<typeof useLogbookDataModule.useLogbookData>);
    renderWithProviders(<Overview />);
    expect(screen.getByText(/XX ·/)).toBeInTheDocument();
  });

  it("navigates to map on recent flight click", async () => {
    mockPush.mockClear();
    const user = userEvent.setup();
    renderWithProviders(<Overview />);
    const rows = document.querySelectorAll(".flight-row");
    await user.click(rows[0]);
    expect(mockPush).toHaveBeenCalledWith("/map");
  });

  it("renders flat map when mapStyle is flat", async () => {
    localStorage.setItem("logbook.settings", JSON.stringify({ mapStyle: "flat" }));
    renderWithProviders(<Overview />);
    expect(document.querySelector(".ft-map-wrap svg")).toBeInTheDocument();
  });
});
