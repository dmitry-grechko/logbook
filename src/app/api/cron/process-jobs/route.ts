import { registerJobHandlers } from "@/lib/jobs/boss";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}` && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await registerJobHandlers();
  return NextResponse.json({ ok: true, processed: 1 });
}
