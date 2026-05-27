import { and, eq } from "drizzle-orm";
import { AIRPORTS } from "@/lib/data/seed";
import { getDb, isDbConfigured } from "@/lib/db";
import { pendingImports, flights } from "@/lib/db/schema";
import type { DetectedFlight, Flight } from "@/lib/types";
import { estimateMinutes, haversine } from "@/lib/geo";
import { isDemoMode } from "@/lib/demo/config";

function shouldUseSeedImports(): boolean {
  return isDemoMode() || !isDbConfigured();
}

function flightFromDetected(detected: DetectedFlight, id: string): Flight {
  const a = AIRPORTS[detected.from];
  const b = AIRPORTS[detected.to];
  const miles = Math.round(haversine(a, b));
  return {
    id,
    date: detected.date,
    from: detected.from,
    to: detected.to,
    airline: detected.airline,
    flight: detected.flight,
    miles,
    minutes: estimateMinutes(miles),
    class: "Economy",
  };
}

export async function acceptImport(userId: string, importId: string): Promise<Flight | null> {
  if (shouldUseSeedImports()) {
    const { PENDING_IMPORTS } = await import("@/lib/data/seed");
    const item = PENDING_IMPORTS.find((p) => p.id === importId);
    if (!item?.detected) return null;
    return flightFromDetected(item.detected, `accepted-${importId}`);
  }

  const db = getDb()!;
  const [row] = await db
    .select()
    .from(pendingImports)
    .where(and(eq(pendingImports.id, importId), eq(pendingImports.userId, userId), eq(pendingImports.status, "pending")))
    .limit(1);

  if (!row?.detected) return null;
  const detected = row.detected as DetectedFlight;
  const flight = flightFromDetected(detected, crypto.randomUUID());

  await db.insert(flights).values({
    id: flight.id,
    userId,
    date: flight.date,
    departIata: flight.from,
    arriveIata: flight.to,
    airlineIata: flight.airline,
    flightNumber: flight.flight,
    cabin: flight.class,
    miles: flight.miles,
    minutes: flight.minutes,
    sourceMessageId: row.messageId,
  });

  await db
    .update(pendingImports)
    .set({ status: "accepted" })
    .where(eq(pendingImports.id, importId));

  return flight;
}

export async function rejectImport(userId: string, importId: string): Promise<boolean> {
  if (shouldUseSeedImports()) return true;

  const db = getDb()!;
  const result = await db
    .update(pendingImports)
    .set({ status: "rejected" })
    .where(and(eq(pendingImports.id, importId), eq(pendingImports.userId, userId)))
    .returning({ id: pendingImports.id });
  return result.length > 0;
}

export async function acceptAllImports(userId: string): Promise<Flight[]> {
  const { listPendingImports } = await import("./flights");
  const queue = await listPendingImports(userId);
  const accepted: Flight[] = [];
  for (const item of queue) {
    if (!item.detected) continue;
    const flight = await acceptImport(userId, item.id);
    if (flight) accepted.push(flight);
  }
  return accepted;
}

export async function enqueueGmailScan(userId: string): Promise<{ jobId: string; queued: number }> {
  if (shouldUseSeedImports()) {
    return { jobId: "demo-scan", queued: 0 };
  }
  const { getBoss } = await import("@/lib/jobs/boss");
  const boss = await getBoss();
  if (!boss) return { jobId: "none", queued: 0 };
  const jobId = await boss.send("gmail.scan", { userId });
  return { jobId: jobId ?? "queued", queued: 1 };
}
