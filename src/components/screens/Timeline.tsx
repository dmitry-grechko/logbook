"use client";

import { useMemo } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useLogbookData } from "@/hooks/useLogbookData";
import { fmtMiles, unitLabel, fmtHours, fmtDate, monthLabel } from "@/lib/format";

export function Timeline() {
  const { theme, settings, goToFlight } = useApp();
  const { airports, airlines, flights } = useLogbookData();
  const { units } = settings;

  const groups = useMemo(() => {
    const g: Record<string, typeof flights> = {};
    for (const f of [...flights].reverse()) {
      const k = f.date.slice(0, 7);
      (g[k] = g[k] || []).push(f);
    }
    return g;
  }, [flights]);

  const keys = Object.keys(groups).sort().reverse();

  return (
    <div className="screen timeline">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Timeline</div>
          <h1 className="display">
            {flights.length} <span className="display__unit">flights</span>
          </h1>
          <div className="subtle">Grouped by month · newest first</div>
        </div>
      </header>

      <div className="timeline__body">
        {keys.map((k) => {
          const monthFlights = groups[k];
          const monthMiles = monthFlights.reduce((s, f) => s + f.miles, 0);
          return (
            <section key={k} className="month-block">
              <div className="month-block__hd">
                <h3>{monthLabel(k + "-01")}</h3>
                <span className="subtle">
                  {monthFlights.length} flights · {fmtMiles(monthMiles, units)} {unitLabel(units)}
                </span>
              </div>
              <ul className="flight-list flight-list--cards">
                {monthFlights.map((f) => (
                  <li key={f.id} className="flight-card" onClick={() => goToFlight(f)}>
                    <div className="flight-card__top">
                      <div className="flight-card__codes">
                        <span>{f.from}</span>
                        <svg viewBox="0 0 24 8" width="22" height="8" aria-hidden="true">
                          <path
                            d="M0 4 L18 4 M14 1 L18 4 L14 7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{f.to}</span>
                      </div>
                      <div className="flight-card__date">{fmtDate(f.date)}</div>
                    </div>
                    <div className="flight-card__cities">
                      {airports[f.from].city} → {airports[f.to].city}
                    </div>
                    <div className="flight-card__btm">
                      <span className="chip" style={{ borderColor: theme.accent + "44" }}>
                        <i style={{ background: airlines[f.airline]?.color || theme.accent }} />
                        {airlines[f.airline]?.name || f.airline}
                      </span>
                      <span className="chip subtle">{f.flight}</span>
                      <span className="chip subtle">{f.class}</span>
                      <span className="spacer" />
                      <span className="num">
                        {fmtMiles(f.miles, units)} {unitLabel(units)}
                      </span>
                      <span className="num subtle">{fmtHours(f.minutes)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
