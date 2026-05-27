"use client";

import { useEffect, useRef, useState } from "react";
import type { Airport, Flight } from "@/lib/types";
import { WORLD_RINGS, equi, greatCircle } from "./map-math";

interface FlatMapProps {
  flights: Flight[];
  airports: Record<string, Airport>;
  accent: string;
  fg: string;
  bg: string;
  focusFlight?: Flight | null;
  onSelectAirport?: (code: string) => void;
}

export function FlatMap({
  flights,
  airports,
  accent,
  fg,
  bg,
  focusFlight,
  onSelectAirport,
}: FlatMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 400 });

  useEffect(() => {
    const el = wrapRef.current;
    /* v8 ignore next */
    if (!el) return;

    const measure = () => {
      const node = wrapRef.current;
      /* v8 ignore next */
      if (!node) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0) return;
      setSize({ w: r.width, h: r.width * 0.5 });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const project = (lng: number, lat: number) => equi(lng, lat, size.w, size.h);

  const land = WORLD_RINGS.map((ring) => {
    let d = "";
    let lastLng: number | null = null;
    let pen = false;
    for (const [lng, lat] of ring) {
      const p = project(lng, lat);
      if (lastLng != null && Math.abs(lng - lastLng) > 180) pen = false;
      d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      lastLng = lng;
      pen = true;
    }
    return d;
  });

  const grat: string[] = [];
  for (let lng = -180; lng <= 180; lng += 30) {
    const p1 = project(lng, -60);
    const p2 = project(lng, 78);
    grat.push(`M${p1[0]},${p1[1]}L${p2[0]},${p2[1]}`);
  }
  for (let lat = -60; lat <= 78; lat += 30) {
    const p1 = project(-180, lat);
    const p2 = project(180, lat);
    grat.push(`M${p1[0]},${p1[1]}L${p2[0]},${p2[1]}`);
  }

  const arcs = flights.map((f) => {
    const a = airports[f.from];
    const b = airports[f.to];
    const gc = greatCircle(a, b, 80);
    const segs: string[] = [];
    let cur = "";
    let lastLng: number | null = null;
    for (const [lng, lat] of gc) {
      if (lastLng != null && Math.abs(lng - lastLng) > 180) {
        /* v8 ignore next */
        if (cur) segs.push(cur);
        cur = "";
      }
      const p = project(lng, lat);
      cur += (cur ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      lastLng = lng;
    }
    if (cur) segs.push(cur);
    return { f, segs };
  });

  const used: Record<string, number> = {};
  for (const f of flights) {
    used[f.from] = (used[f.from] || 0) + 1;
    used[f.to] = (used[f.to] || 0) + 1;
  }

  return (
    <div ref={wrapRef} className="ft-map-wrap">
      <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
        <rect x="0" y="0" width={size.w} height={size.h} fill={bg === "#0a0e14" ? "#0d141f" : "rgba(0,0,0,0.02)"} />
        {grat.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={fg} strokeOpacity={0.06} strokeWidth={0.4} />
        ))}
        {land.map((d, i) => (
          <path key={i} d={d} fill={fg} fillOpacity={0.1} stroke={fg} strokeOpacity={0.3} strokeWidth={0.5} />
        ))}
        {arcs.map((a, i) =>
          a.segs.map((d, j) => (
            <path
              key={`${i}-${j}`}
              d={d}
              fill="none"
              stroke={accent}
              strokeOpacity={focusFlight ? (focusFlight.id === a.f.id ? 1 : 0.15) : 0.45}
              strokeWidth={focusFlight && focusFlight.id === a.f.id ? 1.8 : 0.7}
              strokeLinecap="round"
            />
          )),
        )}
        {Object.entries(used).map(([code, count]) => {
          const ap = airports[code];
          const p = project(ap.lng, ap.lat);
          return (
            <g key={code} style={{ cursor: "pointer" }} onClick={() => onSelectAirport?.(code)}>
              <circle cx={p[0]} cy={p[1]} r={1.5 + Math.min(3, count * 0.4)} fill={accent} stroke={bg} strokeWidth={0.5} />
              <text x={p[0] + 4} y={p[1] - 4} fontSize={9} fill={fg} fillOpacity={0.7} fontFamily="inherit">
                {code}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
