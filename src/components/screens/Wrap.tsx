"use client";

import { useMemo, useState } from "react";
import { FlatMap } from "@/components/maps/FlatMap";
import { useApp } from "@/components/providers/AppProvider";
import { useLogbookData } from "@/hooks/useLogbookData";
import { fmtMiles, unitLabel, fmtHours } from "@/lib/format";

export function Wrap() {
  const { theme, settings } = useApp();
  const { airports, airlines, flights, totals } = useLogbookData();
  const { units } = settings;
  const [year, setYear] = useState("2024");

  const yearFlights = useMemo(
    () => flights.filter((f) => f.date.startsWith(year)),
    [flights, year],
  );
  const t = useMemo(() => totals(yearFlights), [yearFlights, totals]);

  const counts = (key: "airline" | "country" | "airport") => {
    const m: Record<string, number> = {};
    for (const f of yearFlights) {
      if (key === "airline") m[f.airline] = (m[f.airline] || 0) + 1;
      if (key === "country") {
        m[airports[f.from].country] = (m[airports[f.from].country] || 0) + 1;
        m[airports[f.to].country] = (m[airports[f.to].country] || 0) + 1;
      }
      if (key === "airport") {
        m[f.from] = (m[f.from] || 0) + 1;
        m[f.to] = (m[f.to] || 0) + 1;
      }
    }
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };

  const topAirlines = counts("airline").slice(0, 3);
  const topCountries = counts("country").slice(0, 5);
  const topAirports = counts("airport").slice(0, 5);

  return (
    <div className="screen wrap">
      <header className="wrap__hd">
        <div className="eyebrow">Year in review</div>
        <div className="wrap__year-picker">
          {["2024", "2025"].map((y) => (
            <button key={y} data-on={year === y} onClick={() => setYear(y)}>
              {y}
            </button>
          ))}
        </div>
      </header>

      <div className="wrap__hero">
        <div className="wrap__giant">{fmtMiles(t.miles, units)}</div>
        <div className="wrap__label">{unitLabel(units)} flown in {year}</div>
        <div className="wrap__sub">
          {t.flights} flights · {fmtHours(t.minutes)} aloft · {t.countries} countries
        </div>
      </div>

      <div className="wrap__grid">
        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Top airline</div>
          <div className="wrap__card-big">{airlines[topAirlines[0]?.[0]]?.name || "—"}</div>
          <div className="wrap__card-sub">{topAirlines[0]?.[1]} flights</div>
          <ol className="wrap__list">
            {topAirlines.slice(1).map(([code, n]) => (
              <li key={code}>
                <span>{airlines[code]?.name}</span>
                <span>{n}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Furthest reach</div>
          <div className="wrap__card-big">
            {t.longest!.from} → {t.longest!.to}
          </div>
          <div className="wrap__card-sub">
            {fmtMiles(t.longest!.miles, units)} {unitLabel(units)} · {fmtHours(t.longest!.minutes)}
          </div>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Most-visited airports</div>
          <ol className="wrap__list wrap__list--rank">
            {topAirports.map(([code, n], i) => (
              <li key={code}>
                <span className="wrap__rank">{i + 1}</span>
                <span>
                  {code} <span className="subtle">— {airports[code].city}</span>
                </span>
                <span>{n}×</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Countries</div>
          <div className="wrap__chips">
            {topCountries.map(([c, n]) => (
              <span
                key={c}
                className="chip"
                style={{ background: theme.accent + "12", borderColor: theme.accent + "30" }}
              >
                {c} <span className="subtle">· {n}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="wrap__card wrap__card--wide">
          <div className="wrap__card-eyebrow">Your flight paths</div>
          <div className="wrap__minimap">
            <FlatMap
              flights={yearFlights}
              airports={airports}
              accent={theme.accent}
              fg={theme.fg}
              bg={theme.bg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
