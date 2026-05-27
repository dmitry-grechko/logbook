import type { Airline, Airport, Flight, PendingImport } from "@/lib/types";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  flights: (year?: string) => apiFetch<Flight[]>(`/api/flights${year ? `?year=${year}` : ""}`),
  stats: (year?: string) => apiFetch(`/api/stats${year ? `?year=${year}` : ""}`),
  reference: () =>
    apiFetch<{ airports: Record<string, Airport>; airlines: Record<string, Airline> }>("/api/reference"),
  pendingImports: () => apiFetch<PendingImport[]>("/api/imports/pending"),
  me: () => apiFetch("/api/me"),
  acceptImport: (id: string) => apiFetch(`/api/imports/${id}/accept`, { method: "POST" }),
  rejectImport: (id: string) => apiFetch(`/api/imports/${id}/reject`, { method: "POST" }),
  acceptAllImports: () => apiFetch("/api/imports/accept-all", { method: "POST" }),
  triggerGmailScan: () => apiFetch("/api/integrations/gmail/scan", { method: "POST" }),
};
