"use client";

import { useMemo } from "react";
import Link from "next/link";
import { GlobeMap } from "@/components/maps/GlobeMap";
import { FlatMap } from "@/components/maps/FlatMap";
import { useApp } from "@/components/providers/AppProvider";
import { useLogbookData } from "@/hooks/useLogbookData";
import { fmtMiles, unitLabel, fmtHours, monthLabel } from "@/lib/format";
import { earthLaps } from "@/lib/geo";
import { StatTile } from "./StatTile";

export function Overview() {
  const { theme, settings, goToFlight } = useApp();
  const { airports, airlines, flights, totals } = useLogbookData();
  const { units, mapStyle } = settings;

  const t = useMemo(() => totals(flights), [flights, totals]);
  const recent = [...flights].slice(-5).reverse();
  const accent = theme.accent;
  const fg = theme.fg;
  const bg = theme.bg;

  const byMonth: Record<string, number> = {};
  for (const f of flights) {
    const m = f.date.slice(0, 7);
    byMonth[m] = (byMonth[m] || 0) + f.miles;
  }
  const months = Object.keys(byMonth).sort();
  const monthVals = months.map((m) => byMonth[m]);
  const maxM = Math.max(...monthVals);

  return (
    <div className="screen overview">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Your travel · live</div>
          <h1 className="display">
            {fmtMiles(t.miles, units)}
            <span className="display__unit"> {unitLabel(units)}</span>
          </h1>
          <div className="subtle">
            Across {t.flights} flights, {t.countries} countries, {t.airports} airports
          </div>
        </div>
        <div className="overview__earth">
          <span>≈ {earthLaps(t.miles)}× around Earth</span>
        </div>
      </header>

      <div className="overview__grid">
        <section className="card card--map">
          <div className="card__hd">
            <h3>Where you&apos;ve been</h3>
            <Link className="link" href="/map">
              Open map →
            </Link>
          </div>
          <div className="card__map">
            {mapStyle === "flat" ? (
              <FlatMap flights={flights} airports={airports} accent={accent} fg={fg} bg={bg} />
            ) : (
              <GlobeMap flights={flights} airports={airports} accent={accent} fg={fg} bg={bg} />
            )}
          </div>
        </section>

        <section className="card card--stats">
          <div className="card__hd">
            <h3>By the numbers</h3>
          </div>
          <div className="stat-grid">
            <StatTile
              label="In the air"
              value={t.hours.toLocaleString()}
              unit="hrs"
              sub={`${Math.round(t.hours / 24)} days`}
            />
            <StatTile label="Countries" value={t.countries} />
            <StatTile label="Airports" value={t.airports} />
            <StatTile label="Airlines" value={t.airlines} />
          </div>
          <div className="hl">
            <div className="hl__row">
              <span className="hl__lbl">Longest</span>
              <span className="hl__val">
                {t.longest!.from} → {t.longest!.to}
              </span>
              <span className="hl__num">
                {fmtMiles(t.longest!.miles, units)} {unitLabel(units)}
              </span>
            </div>
            <div className="hl__row">
              <span className="hl__lbl">Shortest</span>
              <span className="hl__val">
                {t.shortest!.from} → {t.shortest!.to}
              </span>
              <span className="hl__num">
                {fmtMiles(t.shortest!.miles, units)} {unitLabel(units)}
              </span>
            </div>
            <div className="hl__row">
              <span className="hl__lbl">Most-flown</span>
              <span className="hl__val">{t.topRoute!.pair}</span>
              <span className="hl__num">{t.topRoute!.count}×</span>
            </div>
          </div>
        </section>

        <section className="card card--sparkline">
          <div className="card__hd">
            <h3>Miles per month</h3>
            <span className="subtle">{months.length} months</span>
          </div>
          <div className="spark">
            {monthVals.map((v, i) => (
              <div key={i} className="spark__bar" title={`${months[i]}: ${fmtMiles(v, units)}`}>
                <div
                  className="spark__fill"
                  style={{ height: `${(v / maxM) * 100}%`, background: accent }}
                />
              </div>
            ))}
          </div>
          <div className="spark__axis">
            <span>{monthLabel(months[0] + "-01")}</span>
            <span>{monthLabel(months[months.length - 1] + "-01")}</span>
          </div>
        </section>

        <section className="card card--recent">
          <div className="card__hd">
            <h3>Recent flights</h3>
            <Link className="link" href="/timeline">
              All flights →
            </Link>
          </div>
          <ul className="flight-list">
            {recent.map((f) => (
              <li key={f.id} className="flight-row" onClick={() => goToFlight(f)}>
                <div className="flight-row__date">
                  <div className="flight-row__day">{new Date(f.date).getDate()}</div>
                  <div className="flight-row__mon">
                    {new Date(f.date).toLocaleDateString("en-US", { month: "short" })}
                  </div>
                </div>
                <div className="flight-row__route">
                  <div className="flight-row__codes">
                    {f.from} <span className="arrow">→</span> {f.to}
                  </div>
                  <div className="flight-row__cities subtle">
                    {airports[f.from].city} to {airports[f.to].city}
                  </div>
                </div>
                <div className="flight-row__meta">
                  <div>
                    {airlines[f.airline]?.name || f.airline} · {f.flight}
                  </div>
                  <div className="subtle">
                    {fmtMiles(f.miles, units)} {unitLabel(units)} · {fmtHours(f.minutes)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
