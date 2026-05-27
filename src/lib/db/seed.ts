import { getDb } from "@/lib/db";
import { seedDemoUserData, seedReferenceData } from "@/lib/services/flights";

export async function runSeed(): Promise<void> {
  const db = getDb();
  if (!db) {
    throw new Error("POSTGRES_URL is not set");
  }

  console.log("Seeding reference data…");
  await seedReferenceData();
  console.log("Seeding demo user flights…");
  await seedDemoUserData();
  console.log("Done.");
}

const isCliEntry = typeof process !== "undefined" && process.argv[1]?.includes("seed.ts");

/* v8 ignore next 3 */
if (isCliEntry) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
