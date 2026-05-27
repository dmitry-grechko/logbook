import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, afterEach } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import * as useLogbookDataModule from "@/hooks/useLogbookData";
import { renderWithProviders } from "@/test/test-utils";
import { Wrap } from "./Wrap";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Wrap", () => {
  it("renders year in review for default year", () => {
    renderWithProviders(<Wrap />);
    expect(screen.getByText("Year in review")).toBeInTheDocument();
    expect(screen.getByText(/flown in 2024/)).toBeInTheDocument();
  });

  it("shows airline name fallback for unknown airline", () => {
    vi.spyOn(useLogbookDataModule, "useLogbookData").mockReturnValue({
      airports: { SFO: { city: "San Francisco", country: "US" }, JFK: { city: "New York", country: "US" } },
      airlines: {},
      flights: [{ ...FLIGHTS[0], airline: "XX" }],
      pendingImports: [],
      totals: (flights = [{ ...FLIGHTS[0], airline: "XX" }]) => ({
        flights: flights.length,
        miles: 100,
        minutes: 60,
        hours: 1,
        airports: 2,
        countries: 1,
        airlines: 1,
        topRoute: { pair: "JFK↔SFO", count: 1 },
        longest: flights[0],
        shortest: flights[0],
      }),
    } as unknown as ReturnType<typeof useLogbookDataModule.useLogbookData>);
    renderWithProviders(<Wrap />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("switches year with picker", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Wrap />);
    await user.click(screen.getByRole("button", { name: "2025" }));
    expect(screen.getByText(/flown in 2025/)).toBeInTheDocument();
  });
});
