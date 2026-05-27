import { useQuery } from "@tanstack/react-query";
import { AIRPORTS, AIRLINES, FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";
import { computeTotals } from "@/lib/geo";
import { api } from "@/lib/api/client";
import type { Airline, Airport, Flight, PendingImport } from "@/lib/types";

export function useLogbookData() {
  const referenceQuery = useQuery({
    queryKey: ["reference"],
    queryFn: api.reference,
    placeholderData: { airports: AIRPORTS, airlines: AIRLINES },
  });

  const flightsQuery = useQuery({
    queryKey: ["flights"],
    queryFn: () => api.flights(),
    placeholderData: FLIGHTS,
  });

  const importsQuery = useQuery({
    queryKey: ["pendingImports"],
    queryFn: api.pendingImports,
    placeholderData: PENDING_IMPORTS,
  });

  const flights = (flightsQuery.data ?? FLIGHTS) as Flight[];
  const airports = (referenceQuery.data?.airports ?? AIRPORTS) as Record<string, Airport>;
  const airlines = (referenceQuery.data?.airlines ?? AIRLINES) as Record<string, Airline>;
  const pendingImports = (importsQuery.data ?? PENDING_IMPORTS) as PendingImport[];

  return {
    airports,
    airlines,
    flights,
    pendingImports,
    isLoading: flightsQuery.isLoading || referenceQuery.isLoading,
    totals: (list: Flight[] = flights) => computeTotals(list, airports),
    refetch: () => {
      void flightsQuery.refetch();
      void importsQuery.refetch();
    },
  };
}
