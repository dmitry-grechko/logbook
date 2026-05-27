"use client";

import { useEffect, useRef, useState } from "react";
import type { Airport, Flight } from "@/lib/types";
import {
  WORLD_RINGS,
  buildArcPath,
  greatCircle,
  orthographic,
  type Rotation,
} from "./map-math";

interface GlobeMapProps {
  flights: Flight[];
  airports: Record<string, Airport>;
  accent: string;
  fg: string;
  bg: string;
  focusFlight?: Flight | null;
  onSelectAirport?: (code: string) => void;
}

export function GlobeMap({
  flights,
  airports,
  accent,
  fg,
  bg,
  focusFlight,
  onSelectAirport,
}: GlobeMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(560);
  const [rot, setRot] = useState<Rotation>({ lambda: -30, phi: 20 });
  const dragRef = useRef<{ x: number; y: number; rot: Rotation } | null>(null);
  const autoRef = useRef(true);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    /* v8 ignore next */
    if (!el) return;

    const measure = () => {
      const node = wrapRef.current;
      /* v8 ignore next */
      if (!node) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      setSize(Math.min(r.width, r.height));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf: number;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      if (autoRef.current) {
        setRot((r) => ({ ...r, lambda: r.lambda + dt * 0.012 }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!focusFlight) return;
    autoRef.current = false;
    const a = airports[focusFlight.from];
    const b = airports[focusFlight.to];
    setRot({ lambda: -((a.lng + b.lng) / 2), phi: (a.lat + b.lat) / 2 });
  }, [focusFlight, airports]);

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const project = (lng: number, lat: number) => orthographic(lng, lat, rot, cx, cy, r);

  const land = WORLD_RINGS.map((ring) => buildArcPath(ring, project)).filter(Boolean);
  const grat: (string | null)[] = [];
  for (let lng = -180; lng <= 180; lng += 30) {
    const ring: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 4) ring.push([lng, lat]);
    grat.push(buildArcPath(ring, project));
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const ring: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 4) ring.push([lng, lat]);
    grat.push(buildArcPath(ring, project));
  }

  const arcs = flights.map((f) => {
    const a = airports[f.from];
    const b = airports[f.to];
    return { f, d: buildArcPath(greatCircle(a, b, 80), project) };
  });

  const used: Record<string, number> = {};
  for (const f of flights) {
    used[f.from] = (used[f.from] || 0) + 1;
    used[f.to] = (used[f.to] || 0) + 1;
  }

  return (
    <div
      ref={wrapRef}
      className="ft-map-wrap"
      style={{ touchAction: "none", cursor: dragging ? "grabbing" : "grab" }}
      onPointerDown={(e) => {
        autoRef.current = false;
        setDragging(true);
        dragRef.current = { x: e.clientX, y: e.clientY, rot: { ...rot } };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        setRot({
          lambda: dragRef.current.rot.lambda + dx * 0.4,
          phi: Math.max(-85, Math.min(85, dragRef.current.rot.phi - dy * 0.4)),
        });
      }}
      onPointerUp={() => {
        dragRef.current = null;
        setDragging(false);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        setDragging(false);
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="globe-shade" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor={fg} stopOpacity="0.05" />
            <stop offset="80%" stopColor={fg} stopOpacity="0.0" />
            <stop offset="100%" stopColor={fg} stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={bg === "#0a0e14" ? "#0d141f" : "rgba(0,0,0,0.03)"}
          stroke={fg}
          strokeOpacity={0.12}
          strokeWidth={0.5}
        />
        {grat.map((d, i) => d && <path key={i} d={d} fill="none" stroke={fg} strokeOpacity={0.08} strokeWidth={0.4} />)}
        {land.map((d, i) => (
          <path key={i} d={d!} fill={fg} fillOpacity={0.1} stroke={fg} strokeOpacity={0.3} strokeWidth={0.5} />
        ))}
        {arcs.map((a, i) =>
          a.d ? (
            <path
              key={i}
              d={a.d}
              fill="none"
              stroke={accent}
              strokeOpacity={focusFlight ? (focusFlight.id === a.f.id ? 1 : 0.18) : 0.5}
              strokeWidth={focusFlight && focusFlight.id === a.f.id ? 1.8 : 0.8}
              strokeLinecap="round"
            />
          ) : null,
        )}
        {Object.entries(used).map(([code, count]) => {
          const ap = airports[code];
          const p = project(ap.lng, ap.lat);
          if (!p) return null;
          return (
            <g key={code} style={{ cursor: "pointer" }} onClick={() => onSelectAirport?.(code)}>
              <circle cx={p[0]} cy={p[1]} r={1.5 + Math.min(3, count * 0.4)} fill={accent} stroke={bg} strokeWidth={0.5} />
              <text x={p[0] + 4} y={p[1] - 4} fontSize={9} fill={fg} fillOpacity={0.7} fontFamily="inherit">
                {code}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={r} fill="url(#globe-shade)" pointerEvents="none" />
      </svg>
    </div>
  );
}
