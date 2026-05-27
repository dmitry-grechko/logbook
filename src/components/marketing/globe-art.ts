import type { GeoPoint } from "@/lib/data/hero-routes";
import { greatCircle, orthographic, type Rotation } from "@/components/maps/map-math";

export function buildGlobeSvg(
  w: number,
  h: number,
  rot: Rotation,
  routes: [GeoPoint, GeoPoint][],
  opts: { thick?: boolean } = {},
): string {
  const size = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = size / 2 - (opts.thick ? 8 : 12);
  const root = typeof document !== "undefined" ? document.documentElement : null;
  const accent = root ? getComputedStyle(root).getPropertyValue("--accent").trim() : "#c2603a";
  const fg = root ? getComputedStyle(root).getPropertyValue("--fg").trim() : "#1a1714";
  const graticuleOpacity = opts.thick ? "0.07" : "0.08";

  let svg = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${fg}" stroke-opacity="0.12" stroke-width="0.6" />`;

  for (let lng = -180; lng <= 180; lng += 30) {
    let d = "";
    let pen = false;
    for (let lat = -80; lat <= 80; lat += 4) {
      const p = orthographic(lng, lat, rot, cx, cy, r);
      if (!p) {
        pen = false;
        continue;
      }
      d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      pen = true;
    }
    if (d) svg += `<path d="${d}" fill="none" stroke="${fg}" stroke-opacity="${graticuleOpacity}" stroke-width="0.4" />`;
  }

  for (let lat = -60; lat <= 60; lat += 30) {
    let d = "";
    let pen = false;
    for (let lng = -180; lng <= 180; lng += 4) {
      const p = orthographic(lng, lat, rot, cx, cy, r);
      if (!p) {
        pen = false;
        continue;
      }
      d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      pen = true;
    }
    if (d) svg += `<path d="${d}" fill="none" stroke="${fg}" stroke-opacity="${graticuleOpacity}" stroke-width="0.4" />`;
  }

  for (const [a, b] of routes) {
    const pts = greatCircle(a, b, 80);
    let d = "";
    let pen = false;
    for (const [lng, lat] of pts) {
      const p = orthographic(lng, lat, rot, cx, cy, r);
      if (!p) {
        pen = false;
        continue;
      }
      d += (pen ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
      pen = true;
    }
    if (d) {
      svg += `<path d="${d}" fill="none" stroke="${accent}" stroke-opacity="${opts.thick ? "0.9" : "0.7"}" stroke-width="${opts.thick ? "1.6" : "1"}" stroke-linecap="round" />`;
    }
    const pa = orthographic(a.lng, a.lat, rot, cx, cy, r);
    const pb = orthographic(b.lng, b.lat, rot, cx, cy, r);
    if (pa) svg += `<circle cx="${pa[0]}" cy="${pa[1]}" r="2" fill="${accent}" />`;
    if (pb) svg += `<circle cx="${pb[0]}" cy="${pb[1]}" r="2" fill="${accent}" />`;
  }

  svg += `</svg>`;
  return svg;
}
