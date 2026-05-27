import { afterEach, describe, expect, it, vi } from "vitest";
import { AIRLINES, AIRPORTS, FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";
import { api } from "./client";

describe("api client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches flights with and without year filter", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(FLIGHTS), { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(FLIGHTS.filter((f) => f.date.startsWith("2024"))), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(api.flights()).resolves.toEqual(FLIGHTS);
    await expect(api.flights("2024")).resolves.toEqual(FLIGHTS.filter((f) => f.date.startsWith("2024")));
    expect(fetchMock).toHaveBeenCalledWith("/api/flights", expect.any(Object));
    expect(fetchMock).toHaveBeenCalledWith("/api/flights?year=2024", expect.any(Object));
  });

  it("fetches stats, reference, pending imports, and profile", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ flights: FLIGHTS.length }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ flights: FLIGHTS.length }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ airports: AIRPORTS, airlines: AIRLINES }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(PENDING_IMPORTS), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ email: "samira@example.com" }), { status: 200 }));

    await expect(api.stats("2025")).resolves.toEqual({ flights: FLIGHTS.length });
    await expect(api.stats()).resolves.toEqual({ flights: FLIGHTS.length });
    await expect(api.reference()).resolves.toEqual({ airports: AIRPORTS, airlines: AIRLINES });
    await expect(api.pendingImports()).resolves.toEqual(PENDING_IMPORTS);
    await expect(api.me()).resolves.toEqual({ email: "samira@example.com" });
  });

  it("posts import and gmail actions", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify(FLIGHTS[0]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([FLIGHTS[0]]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ jobId: "demo-scan", queued: 0 }), { status: 200 }));

    await expect(api.acceptImport("p1")).resolves.toEqual(FLIGHTS[0]);
    await expect(api.rejectImport("p1")).resolves.toEqual({ ok: true });
    await expect(api.acceptAllImports()).resolves.toEqual([FLIGHTS[0]]);
    await expect(api.triggerGmailScan()).resolves.toEqual({ jobId: "demo-scan", queued: 0 });
  });

  it("throws when the API response is not ok", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 500 }));
    await expect(api.flights()).rejects.toThrow("API /api/flights failed: 500");
  });
});
