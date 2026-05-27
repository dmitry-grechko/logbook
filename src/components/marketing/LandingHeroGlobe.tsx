"use client";

import { useEffect, useRef } from "react";
import { LANDING_ROUTES } from "@/lib/data/hero-routes";
import { buildGlobeSvg } from "@/components/marketing/globe-art";
import type { Rotation } from "@/components/maps/map-math";

export function LandingHeroGlobe() {
  const heroEl = useRef<HTMLDivElement>(null);
  const rotRef = useRef<Rotation>({ lambda: -30, phi: 18 });

  useEffect(() => {
    const el = heroEl.current;
    /* v8 ignore next */
    if (!el) return;

    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      el.innerHTML = buildGlobeSvg(w, h, rotRef.current, LANDING_ROUTES, { thick: true });
    };

    let last = performance.now();
    let raf: number;
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      rotRef.current.lambda += dt * 0.006;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(draw);
    ro.observe(el);
    draw();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <div className="hero__art" ref={heroEl} />;
}
