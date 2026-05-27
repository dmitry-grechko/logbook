/** Server-side demo mode (auth + seed data). Set via `npm run dev:demo`. */
export function isDemoMode(): boolean {
  return process.env.LOGBOOK_DEMO === "true";
}

/** Client-visible demo flag for UI affordances (banner, login hints). */
export function isDemoModeClient(): boolean {
  return process.env.NEXT_PUBLIC_LOGBOOK_DEMO === "true";
}
