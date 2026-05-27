import type { Airport, Flight, TravelStats } from "./types";

const EARTH_CIRCUMFERENCE_MI = 24901;

export function haversine(a: Pick<Airport, "lat" | "lng">, b: Pick<Airport, "lat" | "lng">): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 3958.7613;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function estimateMinutes(miles: number): number {
  return Math.round((miles / 540) * 60 + 30);
}

export function earthLaps(miles: number): string {
  return (miles / EARTH_CIRCUMFERENCE_MI).toFixed(2);
}

export function computeTotals(
  flights: Flight[],
  airports: Record<string, Airport>,
): TravelStats {
  const airportSet = new Set<string>();
  const countrySet = new Set<string>();
  const airlineSet = new Set<string>();
  let miles = 0;
  let minutes = 0;

  for (const f of flights) {
    miles += f.miles;
    minutes += f.minutes;
    airportSet.add(f.from);
    airportSet.add(f.to);
    countrySet.add(airports[f.from].country);
    countrySet.add(airports[f.to].country);
    airlineSet.add(f.airline);
  }

  if (flights.length === 0) {
    return {
      flights: 0,
      miles: 0,
      minutes: 0,
      hours: 0,
      airports: 0,
      countries: 0,
      airlines: 0,
      topRoute: null,
      longest: null,
      shortest: null,
    };
  }

  const routeCount: Record<string, number> = {};
  for (const f of flights) {
    const k = [f.from, f.to].sort().join("↔");
    routeCount[k] = (routeCount[k] || 0) + 1;
  }
  const topRoute = Object.entries(routeCount).sort((a, b) => b[1] - a[1])[0];
  const sorted = [...flights].sort((a, b) => b.miles - a.miles);
  const longest = sorted[0];
  const shortest = sorted[sorted.length - 1];

  return {
    flights: flights.length,
    miles,
    minutes,
    hours: Math.round(minutes / 60),
    airports: airportSet.size,
    countries: countrySet.size,
    airlines: airlineSet.size,
    topRoute: { pair: topRoute[0], count: topRoute[1] },
    longest,
    shortest,
  };
}
