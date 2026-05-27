import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AIRLINES, AIRPORTS, FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";
import { QueryProvider } from "@/components/providers/QueryProvider";
import type { ReactNode } from "react";

vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<typeof import("@tanstack/react-query")>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn(({ queryKey }: { queryKey: string[] }) => {
      const refetch = vi.fn();
      if (queryKey[0] === "reference") {
        return { data: undefined, isLoading: true, refetch };
      }
      if (queryKey[0] === "flights") {
        return { data: undefined, isLoading: true, refetch };
      }
      return { data: undefined, isLoading: true, refetch };
    }),
  };
});

import { useLogbookData } from "./useLogbookData";

function wrapper({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}

describe("useLogbookData fallbacks", () => {
  it("uses seed fallbacks when query data is undefined", () => {
    const { result } = renderHook(() => useLogbookData(), { wrapper });
    expect(result.current.flights).toEqual(FLIGHTS);
    expect(result.current.airports).toEqual(AIRPORTS);
    expect(result.current.airlines).toEqual(AIRLINES);
    expect(result.current.pendingImports).toEqual(PENDING_IMPORTS);
  });
});
