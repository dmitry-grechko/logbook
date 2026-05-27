"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { orthographic, greatCircle, type Rotation } from "@/components/maps/map-math";
import { isAuthConfiguredClient } from "@/lib/auth/client";
import { isDemoModeClient } from "@/lib/demo/config";
import { completeDemoSignIn } from "@/lib/demo/client-auth";
import "@/styles/login.css";

const ROUTES: [{ lat: number; lng: number }, { lat: number; lng: number }][] = [
  [{ lat: 37.619, lng: -122.375 }, { lat: 51.47, lng: -0.454 }],
  [{ lat: 51.47, lng: -0.454 }, { lat: 35.772, lng: 140.393 }],
  [{ lat: 37.619, lng: -122.375 }, { lat: 25.253, lng: 55.366 }],
  [{ lat: 25.253, lng: 55.366 }, { lat: -33.939, lng: 151.175 }],
  [{ lat: 35.772, lng: 140.393 }, { lat: 1.364, lng: 103.991 }],
  [{ lat: 40.64, lng: -73.779 }, { lat: 49.01, lng: 2.548 }],
];

function HeroGlobe({ theme }: { theme: string }) {
  const heroArtEl = useRef<HTMLDivElement>(null);
  const rotRef = useRef<Rotation>({ lambda: -40, phi: 18 });

  useEffect(() => {
    const el = heroArtEl.current;
    /* v8 ignore next */
    if (!el) return;

    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const size = Math.min(w, h);
      const cx = w / 2;
      const cy = h / 2;
      const r = size / 2 - 12;
      const root = document.documentElement;
      const accent = getComputedStyle(root).getPropertyValue("--accent").trim();
      const fg = getComputedStyle(root).getPropertyValue("--fg").trim();
      const rot = rotRef.current;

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
        if (d) svg += `<path d="${d}" fill="none" stroke="${fg}" stroke-opacity="0.08" stroke-width="0.4" />`;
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
        if (d) svg += `<path d="${d}" fill="none" stroke="${fg}" stroke-opacity="0.08" stroke-width="0.4" />`;
      }
      for (const [a, b] of ROUTES) {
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
        if (d)
          svg += `<path d="${d}" fill="none" stroke="${accent}" stroke-opacity="0.7" stroke-width="1" stroke-linecap="round" />`;
        const pa = orthographic(a.lng, a.lat, rot, cx, cy, r);
        const pb = orthographic(b.lng, b.lat, rot, cx, cy, r);
        if (pa) svg += `<circle cx="${pa[0]}" cy="${pa[1]}" r="2" fill="${accent}" />`;
        if (pb) svg += `<circle cx="${pb[0]}" cy="${pb[1]}" r="2" fill="${accent}" />`;
      }
      svg += `</svg>`;
      el.innerHTML = svg;
    };

    let last = performance.now();
    let raf: number;
    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      rotRef.current.lambda += dt * 0.008;
      draw();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(draw);
    ro.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [theme]);

  return <div className="auth__hero-art" ref={heroArtEl} />;
}

export default function LoginPage() {
  const router = useRouter();
  const [theme, setTheme] = useState("editorial");

  useEffect(() => {
    const saved = localStorage.getItem("logbook.theme") || "editorial";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  const paintTheme = (t: string) => {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("logbook.theme", t);
  };

  const completeAuth = async () => {
    if (isDemoModeClient()) {
      const ok = await completeDemoSignIn();
      if (!ok) return;
      router.push("/");
      router.refresh();
      return;
    }

    if (isAuthConfiguredClient()) {
      await signIn("google", { callbackUrl: "/" });
      return;
    }

    router.push("/");
    router.refresh();
  };

  const demoMode = isDemoModeClient();

  return (
    <div className="auth" id="auth">
      <div className="auth__theme-toggle" role="group" aria-label="Pick a theme">
        {(["editorial", "cockpit", "premium"] as const).map((t) => (
          <button
            key={t}
            type="button"
            data-theme={t}
            data-on={theme === t ? "true" : undefined}
            title={t.charAt(0).toUpperCase() + t.slice(1)}
            onClick={() => paintTheme(t)}
          >
            <span
              className="ts"
              style={{
                background: t === "editorial" ? "#c2603a" : t === "cockpit" ? "#0a0e14" : "#4a5a7c",
              }}
            />
          </button>
        ))}
      </div>

      <aside className="auth__hero">
        <div className="auth__brand">
          <svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M2 12 L9 9 L11 2 L13 3 L12 9 L18 12 L17 14 L11 12 L10 17 L12 18 L11 19 L7 17 L8 13 L3 14 Z" />
          </svg>
          <span>Logbook</span>
        </div>
        <HeroGlobe theme={theme} />
        <div className="auth__caption">
          <div className="auth__caption-eyebrow">Your travel · automatically logged</div>
          <p className="auth__caption-quote">A quiet, beautiful record of every mile you&apos;ve flown.</p>
          <div className="auth__caption-stats">
            <div className="auth__caption-stat">
              <b>247k</b>
              <span>Miles tracked daily</span>
            </div>
            <div className="auth__caption-stat">
              <b>98%</b>
              <span>Itineraries detected</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth__form">
        <div className="auth__form-hd">
          <h1>Welcome back.</h1>
          <p className="subtle">Sign in with Google to see your latest flights and trips.</p>
        </div>

        {demoMode && (
          <p className="auth__demo-note">
            Demo mode is active. Routes are protected — continue with Google to explore sample flight data.
          </p>
        )}

        <div className="auth__social">
          <button type="button" className="auth__social-btn" onClick={() => void completeAuth()}>
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.258c-.806.54-1.836.859-3.048.859-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.439 15.983 5.482 18 9 18z" />
              <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" />
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.439 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <p className="auth__fineprint">
          By continuing you agree to our <a href="#">Terms</a> and <a href="#">Privacy</a>.
        </p>
      </main>
    </div>
  );
}
