import type { Units } from "./types";

export function fmtMiles(m: number, units: Units = "mi"): string {
  const v = units === "km" ? Math.round(m * 1.60934) : m;
  return v.toLocaleString();
}

export function unitLabel(units: Units): string {
  return units === "km" ? "km" : "mi";
}

export function fmtHours(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}

export function fmtDate(iso: string, opts: { short?: boolean } = {}): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: opts.short ? undefined : "numeric",
  });
}

export function monthLabel(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
