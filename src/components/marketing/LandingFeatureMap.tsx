"use client";

import { useEffect, useRef } from "react";
import { LANDING_ROUTES } from "@/lib/data/hero-routes";
import { WORLD_RINGS } from "@/components/maps/map-math";

function proj(lng: number, lat: number, w: number, h: number): [number, number] {
  return [((lng + 180) / 360) * w, ((78 - lat) / 138) * h];
}

function greatCircleFlat(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
  steps: number,
): [number, number][] {
  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;
  const lat1 = a.lat * D2R;
  const lng1 = a.lng * D2R;
  const lat2 = b.lat * D2R;
  const lng2 = b.lng * D2R;
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2,
      ),
    );
  if (d === 0) return [[a.lng, a.lat]];
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    out.push([Math.atan2(y, x) * R2D, Math.atan2(z, Math.sqrt(x * x + y * y)) * R2D]);
  }
  return out;
}

export function LandingFeatureMap() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    /* v8 ignore next */
    if (!node) return;

    const draw = () => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (!w || !h) return;
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#c2603a";
      const fg = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#1a1714";

      let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
      for (const ring of WORLD_RINGS) {
        let d = "";
        for (let i = 0; i < ring.length; i++) {
          const [lng, lat] = ring[i];
          const p = proj(lng, lat, w, h);
          d += (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
        }
        s += `<path d="${d}" fill="${fg}" fill-opacity="0.06" stroke="${fg}" stroke-opacity="0.30" stroke-width="0.5" />`;
      }

      const ports = new Set<string>();
      for (const [a, b] of LANDING_ROUTES) {
        ports.add(`${a.lng},${a.lat}`);
        ports.add(`${b.lng},${b.lat}`);
        const pts = greatCircleFlat(a, b, 60);
        let d = "";
        let lastLng: number | null = null;
        const flush = () => {
          /* v8 ignore start */
          if (d) s += `<path d="${d}" fill="none" stroke="${accent}" stroke-opacity="0.9" stroke-width="1.1" stroke-linecap="round" />`;
          /* v8 ignore stop */
          d = "";
        };
        for (const [lng, lat] of pts) {
          if (lastLng != null && Math.abs(lng - lastLng) > 180) flush();
          const p = proj(lng, lat, w, h);
          d += (d ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
          lastLng = lng;
        }
        flush();
      }

      for (const key of ports) {
        const [lng, lat] = key.split(",").map(Number);
        const p = proj(lng, lat, w, h);
        s += `<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="${accent}" />`;
      }
      s += `</svg>`;
      node.innerHTML = s;
    };

    const ro = new ResizeObserver(draw);
    ro.observe(node);
    draw();
    return () => ro.disconnect();
  }, []);

  return <div className="mini-map" ref={el} id="feature-map-art" />;
}
