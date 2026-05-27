import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FLIGHTS } from "@/lib/data/seed";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { useLogbookData } from "./useLogbookData";
import type { ReactNode } from "react";

function wrapper({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}

describe("useLogbookData", () => {
  it("returns seed data and totals helper", async () => {
    const { result } = renderHook(() => useLogbookData(), { wrapper });
    await waitFor(() => expect(result.current.flights.length).toBe(FLIGHTS.length));
    expect(result.current.airports).toBeDefined();
    expect(result.current.pendingImports.length).toBeGreaterThan(0);
    expect(result.current.totals().flights).toBe(FLIGHTS.length);
  });

  it("totals accepts custom flight list", async () => {
    const { result } = renderHook(() => useLogbookData(), { wrapper });
    await waitFor(() => expect(result.current.flights.length).toBe(FLIGHTS.length));
    const subset = FLIGHTS.slice(0, 2);
    expect(result.current.totals(subset).flights).toBe(2);
    expect(result.current.totals(subset).airports).toBeLessThanOrEqual(4);
  });

  it("uses airports from seed", async () => {
    const { result } = renderHook(() => useLogbookData(), { wrapper });
    await waitFor(() => expect(result.current.airports.SFO?.city).toBe("San Francisco"));
  });
});
