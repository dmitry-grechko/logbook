import type { Flight, PendingImport } from "@/lib/types";
import type { flights, pendingImports } from "./schema";

type FlightRow = typeof flights.$inferSelect;
type PendingImportRow = typeof pendingImports.$inferSelect;

export function mapFlightRow(row: FlightRow): Flight {
  return {
    id: row.id,
    date: row.date,
    from: row.departIata,
    to: row.arriveIata,
    airline: row.airlineIata,
    flight: row.flightNumber,
    miles: row.miles,
    minutes: row.minutes,
    class: row.cabin,
  };
}

export function mapPendingImportRow(row: PendingImportRow): PendingImport {
  const detected = row.detected as PendingImport["detected"];
  return {
    id: row.id,
    subject: row.subject,
    from: row.fromAddr,
    detected: detected ?? null,
    confidence: row.confidence ? Number(row.confidence) : 0,
  };
}
