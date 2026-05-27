import PgBoss from "pg-boss";
import { isDbConfigured } from "@/lib/db";

let boss: PgBoss | null = null;
let started = false;

export async function getBoss(): Promise<PgBoss | null> {
  if (!isDbConfigured()) return null;
  if (!boss) {
    boss = new PgBoss(process.env.POSTGRES_URL!);
  }
  if (!started) {
    await boss.start();
    await boss.createQueue("gmail.scan");
    started = true;
  }
  return boss;
}

export async function registerJobHandlers(): Promise<void> {
  const instance = await getBoss();
  if (!instance) return;

  await instance.work("gmail.scan", async (jobs) => {
    for (const job of jobs) {
      const { userId } = job.data as { userId: string };
      const { runGmailScan } = await import("@/lib/jobs/gmail-scan");
      await runGmailScan(userId);
    }
  });
}
