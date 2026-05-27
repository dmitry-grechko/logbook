"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { LoginHeroGlobe } from "@/components/marketing/LoginHeroGlobe";
import { isAuthConfiguredClient } from "@/lib/auth/client";
import { isDemoModeClient } from "@/lib/demo/config";
import { completeDemoSignIn } from "@/lib/demo/client-auth";
import type { ThemeId } from "@/lib/types";
import "@/styles/login.css";

export default function LoginPage() {
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeId>("editorial");

  useEffect(() => {
    const saved = (localStorage.getItem("logbook.theme") as ThemeId | null) ?? "editorial";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  const paintTheme = (t: ThemeId) => {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("logbook.theme", t);
  };

  const completeAuth = async () => {
    if (isDemoModeClient()) {
      const ok = await completeDemoSignIn();
      if (!ok) return;
      router.push("/overview");
      router.refresh();
      return;
    }

    if (isAuthConfiguredClient()) {
      await signIn("google", { callbackUrl: "/overview" });
      return;
    }

    router.push("/overview");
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
        <LoginHeroGlobe />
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
          <h1>Welcome aboard.</h1>
          <p className="subtle">Sign in with Google to start your logbook — or pick up where you left off.</p>
        </div>

        {demoMode && (
          <p className="auth__demo-note">
            Demo mode is active. Routes are protected — continue with Google to explore sample flight data.
          </p>
        )}

        <div className="auth__social">
          <button type="button" className="auth__social-btn auth__social-btn--primary" onClick={() => void completeAuth()}>
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.258c-.806.54-1.836.859-3.048.859-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.439 15.983 5.482 18 9 18z" />
              <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" />
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.439 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        <ul className="auth__why">
          <li>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="3" width="12" height="10" rx="1" />
              <path d="M2 4l6 5 6-5" />
            </svg>
            <span>Logbook reads only airline confirmations from your inbox.</span>
          </li>
          <li>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8l3 3 7-7" />
            </svg>
            <span>Every detected flight needs your approval before it&apos;s saved.</span>
          </li>
          <li>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="6" width="10" height="8" rx="1" />
              <path d="M5 6V4a3 3 0 116 0v2" />
            </svg>
            <span>Read-only access. Revoke any time from your Google account.</span>
          </li>
        </ul>

        <p className="auth__fineprint">
          By continuing you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy</Link>.
        </p>
      </main>
    </div>
  );
}
