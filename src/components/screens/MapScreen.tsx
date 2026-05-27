"use client";

import { useMemo, useState } from "react";
import { GlobeMap } from "@/components/maps/GlobeMap";
import { FlatMap } from "@/components/maps/FlatMap";
import { useApp } from "@/components/providers/AppProvider";
import { useLogbookData } from "@/hooks/useLogbookData";
import { fmtMiles, unitLabel, fmtDate } from "@/lib/format";

export function MapScreen() {
  const { theme, settings, focusFlight, setFocusFlight, setSetting } = useApp();
  const { airports, airlines, flights, totals } = useLogbookData();
  const { units, mapStyle } = settings;
  const [filter, setFilter] = useState("all");

  const filteredFlights = useMemo(() => {
    if (filter === "all") return flights;
    if (filter === "2024") return flights.filter((f) => f.date.startsWith("2024"));
    return flights.filter((f) => f.date.startsWith("2025"));
  }, [filter, flights]);

  const tot = totals(filteredFlights);

  return (
    <div className="screen map-screen">
      <div className="map-screen__map">
        <div className="map-screen__chrome">
          <div className="seg">
            <button data-on={mapStyle === "globe"} onClick={() => setSetting("mapStyle", "globe")}>
              Globe
            </button>
            <button data-on={mapStyle === "flat"} onClick={() => setSetting("mapStyle", "flat")}>
              Flat
            </button>
          </div>
          <div className="seg">
            <button data-on={filter === "all"} onClick={() => setFilter("all")}>
              All
            </button>
            <button data-on={filter === "2024"} onClick={() => setFilter("2024")}>
              2024
            </button>
            <button data-on={filter === "2025"} onClick={() => setFilter("2025")}>
              2025
            </button>
          </div>
        </div>
        {mapStyle === "flat" ? (
          <FlatMap
            flights={filteredFlights}
            airports={airports}
            accent={theme.accent}
            fg={theme.fg}
            bg={theme.bg}
            focusFlight={focusFlight}
          />
        ) : (
          <GlobeMap
            flights={filteredFlights}
            airports={airports}
            accent={theme.accent}
            fg={theme.fg}
            bg={theme.bg}
            focusFlight={focusFlight}
          />
        )}
      </div>
      <aside className="map-screen__panel">
        <div className="panel-stats">
          <div>
            <b>{tot.flights}</b>
            <span>flights</span>
          </div>
          <div>
            <b>{fmtMiles(tot.miles, units)}</b>
            <span>{unitLabel(units)}</span>
          </div>
          <div>
            <b>{tot.countries}</b>
            <span>countries</span>
          </div>
        </div>
        <div className="panel-list-hd">
          {focusFlight ? "Focused" : "Tap any flight"}
          {focusFlight && (
            <button className="link" onClick={() => setFocusFlight(null)}>
              Clear
            </button>
          )}
        </div>
        <ul className="flight-list flight-list--compact">
          {filteredFlights
            .slice()
            .reverse()
            .map((f) => (
              <li
                key={f.id}
                className={`flight-row ${focusFlight?.id === f.id ? "flight-row--active" : ""}`}
                onClick={() => setFocusFlight(f)}
              >
                <div className="flight-row__route">
                  <div className="flight-row__codes">
                    {f.from} <span className="arrow">→</span> {f.to}
                  </div>
                  <div className="flight-row__cities subtle">
                    {fmtDate(f.date, { short: true })} · {airlines[f.airline]?.name}
                  </div>
                </div>
                <div className="flight-row__meta">
                  <div className="num">{fmtMiles(f.miles, units)}</div>
                  <div className="subtle">{unitLabel(units)}</div>
                </div>
              </li>
            ))}
        </ul>
      </aside>
    </div>
  );
}
