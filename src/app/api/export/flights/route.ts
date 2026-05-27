import { authorizeApiRequest } from "@/lib/auth/resolve";
import { exportFlightsCsv } from "@/lib/services/flights";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  const csv = await exportFlightsCsv(auth.userId);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="logbook-flights.csv"',
    },
  });
}
