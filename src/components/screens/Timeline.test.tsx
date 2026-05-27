import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, afterEach } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import * as useLogbookDataModule from "@/hooks/useLogbookData";
import { mockPush } from "@/test/router-mocks";
import { renderWithProviders } from "@/test/test-utils";
import { Timeline } from "./Timeline";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Timeline", () => {
  it("renders grouped flights", () => {
    renderWithProviders(<Timeline />);
    expect(screen.getByText(/Timeline/)).toBeInTheDocument();
    expect(document.querySelectorAll(".month-block").length).toBeGreaterThan(0);
    expect(document.querySelectorAll(".flight-card").length).toBeGreaterThan(0);
  });

  it("shows airline code fallback", () => {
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
    renderWithProviders(<Timeline />);
    expect(screen.getByText("XX")).toBeInTheDocument();
  });

  it("goes to map when flight card clicked", async () => {
    mockPush.mockClear();
    const user = userEvent.setup();
    renderWithProviders(<Timeline />);
    await user.click(document.querySelector(".flight-card")!);
    expect(mockPush).toHaveBeenCalledWith("/map");
  });
});
