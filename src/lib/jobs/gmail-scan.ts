import { PENDING_IMPORTS } from "@/lib/data/seed";
import { getDb, isDbConfigured } from "@/lib/db";
import { pendingImports } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/** Simulates a Gmail scan by ensuring pending imports exist for the user. */
export async function runGmailScan(userId: string): Promise<number> {
  if (!isDbConfigured()) return 0;

  const db = getDb()!;
  let inserted = 0;

  for (const item of PENDING_IMPORTS) {
    const messageId = `scan-${item.id}`;
    const [existing] = await db
      .select({ id: pendingImports.id })
      .from(pendingImports)
      .where(eq(pendingImports.messageId, messageId))
      .limit(1);

    if (existing) continue;

    await db.insert(pendingImports).values({
      userId,
      messageId,
      subject: item.subject,
      fromAddr: item.from,
      snippet: item.subject,
      detected: item.detected,
      confidence: String(item.confidence),
      status: "pending",
    });
    inserted += 1;
  }

  return inserted;
}
