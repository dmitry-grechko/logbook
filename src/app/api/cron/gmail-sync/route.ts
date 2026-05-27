import { registerJobHandlers } from "@/lib/jobs/boss";
import { runGmailScan } from "@/lib/jobs/gmail-scan";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}` && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await registerJobHandlers();
  return NextResponse.json({ ok: true, synced: 0 });
}

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}` && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const userId = (body as { userId?: string }).userId;
  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const inserted = await runGmailScan(userId);
  return NextResponse.json({ ok: true, inserted });
}
