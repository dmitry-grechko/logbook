import { and, desc, eq, sql } from "drizzle-orm";
import { DEMO_USER_ID } from "@/lib/demo/constants";
import { getDb, isDbConfigured } from "@/lib/db";
import { mapFlightRow, mapPendingImportRow } from "@/lib/db/mappers";
import { airports, airlines, flights, pendingImports, userIdentities, users } from "@/lib/db/schema";
import type { Flight, PendingImport, UserSettings } from "@/lib/types";
import { AIRPORTS, AIRLINES, FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";
import { computeTotals } from "@/lib/geo";
import { isDemoMode } from "@/lib/demo/config";

export { DEMO_USER_ID };

function shouldUseSeedData(): boolean {
  return isDemoMode() || !isDbConfigured();
}

async function listFlightsFromDb(userId: string, year?: string): Promise<Flight[]> {
  const db = getDb()!;
  const rows = await db
    .select()
    .from(flights)
    .where(
      year
        ? and(eq(flights.userId, userId), sql`${flights.date}::text like ${`${year}-%`}`)
        : eq(flights.userId, userId),
    )
    .orderBy(desc(flights.date));

  return rows.map(mapFlightRow);
}

export async function listFlights(userId: string, year?: string): Promise<Flight[]> {
  if (shouldUseSeedData()) {
    if (year) return FLIGHTS.filter((f) => f.date.startsWith(year));
    return FLIGHTS;
  }
  return listFlightsFromDb(userId, year);
}

async function listPendingImportsFromDb(userId: string): Promise<PendingImport[]> {
  const db = getDb()!;
  const rows = await db
    .select()
    .from(pendingImports)
    .where(and(eq(pendingImports.userId, userId), eq(pendingImports.status, "pending")))
    .orderBy(desc(pendingImports.createdAt));
  return rows.map(mapPendingImportRow);
}

export async function listPendingImports(userId: string): Promise<PendingImport[]> {
  if (shouldUseSeedData()) return PENDING_IMPORTS;
  return listPendingImportsFromDb(userId);
}

export function getReferenceData() {
  return { airports: AIRPORTS, airlines: AIRLINES };
}

export async function getStats(userId: string, year?: string) {
  const flightList = await listFlights(userId, year);
  return computeTotals(flightList, AIRPORTS);
}

export function getDefaultSettings(): UserSettings {
  return {
    theme: "editorial",
    mapStyle: "globe",
    units: "mi",
    density: "regular",
  };
}

export async function getYearReview(userId: string, year: string) {
  const flightList = await listFlights(userId, year);
  return {
    year,
    stats: computeTotals(flightList, AIRPORTS),
    flights: flightList,
  };
}

export async function deleteFlight(userId: string, flightId: string): Promise<boolean> {
  if (shouldUseSeedData()) return false;
  const db = getDb()!;
  const result = await db
    .delete(flights)
    .where(and(eq(flights.id, flightId), eq(flights.userId, userId)))
    .returning({ id: flights.id });
  return result.length > 0;
}

export async function exportFlightsCsv(userId: string): Promise<string> {
  const flightList = await listFlights(userId);
  const header = "date,from,to,airline,flight,miles,minutes,class";
  const lines = flightList.map(
    (f) =>
      `${f.date},${f.from},${f.to},${f.airline},${f.flight},${f.miles},${f.minutes},${f.class}`,
  );
  return [header, ...lines].join("\n");
}

export async function seedReferenceData(): Promise<void> {
  const db = getDb()!;

  for (const [iata, airport] of Object.entries(AIRPORTS)) {
    await db
      .insert(airports)
      .values({
        iata,
        name: airport.name,
        city: airport.city,
        country: airport.country,
        region: airport.region,
        lat: String(airport.lat),
        lng: String(airport.lng),
      })
      .onConflictDoNothing();
  }

  for (const [iata, airline] of Object.entries(AIRLINES)) {
    await db
      .insert(airlines)
      .values({ iata, name: airline.name, brandColor: airline.color })
      .onConflictDoNothing();
  }
}

export async function seedDemoUserData(): Promise<void> {
  const db = getDb()!;

  await db
    .insert(users)
    .values({
      id: DEMO_USER_ID,
      email: "samira@example.com",
      displayName: "Samira Khoury",
    })
    .onConflictDoNothing();

  await db
    .insert(userIdentities)
    .values({
      userId: DEMO_USER_ID,
      provider: "google",
      providerUserId: "demo-google-id",
      scope: "openid email profile",
    })
    .onConflictDoNothing();

  for (const flight of FLIGHTS) {
    await db
      .insert(flights)
      .values({
        userId: DEMO_USER_ID,
        date: flight.date,
        departIata: flight.from,
        arriveIata: flight.to,
        airlineIata: flight.airline,
        flightNumber: flight.flight,
        cabin: flight.class,
        miles: flight.miles,
        minutes: flight.minutes,
      })
      .onConflictDoNothing();
  }

  for (const item of PENDING_IMPORTS) {
    await db
      .insert(pendingImports)
      .values({
        id: item.id,
        userId: DEMO_USER_ID,
        messageId: `msg-${item.id}`,
        subject: item.subject,
        fromAddr: item.from,
        snippet: item.subject,
        detected: item.detected,
        confidence: String(item.confidence),
        status: "pending",
      })
      .onConflictDoNothing();
  }
}
