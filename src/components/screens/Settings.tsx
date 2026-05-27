"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useApp } from "@/components/providers/AppProvider";
import { completeDemoSignOut } from "@/lib/demo/client-auth";
import { isDemoModeClient } from "@/lib/demo/config";
import { isAuthConfiguredClient } from "@/lib/auth/client";
import { THEME_PREVIEWS } from "@/lib/themes";
import type { MapStyle, ThemeId } from "@/lib/types";

interface ThemePreviewPalette {
  bg: string;
  fg: string;
  accent: string;
  line: string;
}

function ThemeSwatch({
  value,
  current,
  onChange,
  palette,
  label,
}: {
  value: ThemeId;
  current: ThemeId;
  onChange: (value: ThemeId) => void;
  palette: ThemePreviewPalette;
  label: string;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      className={"swatch" + (active ? " swatch--active" : "")}
      onClick={() => onChange(value)}
      aria-pressed={active}
    >
      <div
        className="swatch__preview"
        style={{ background: palette.bg, color: palette.fg, borderColor: palette.line }}
      >
        <div className="swatch__preview-line" style={{ background: palette.fg, opacity: 0.85, width: "60%" }} />
        <div className="swatch__preview-line" style={{ background: palette.fg, opacity: 0.35, width: "40%" }} />
        <div className="swatch__preview-dot" style={{ background: palette.accent }} />
      </div>
      <div className="swatch__label">
        <span>{label}</span>
        {active && <span className="swatch__check">✓</span>}
      </div>
    </button>
  );
}

function MapModeCard({
  value,
  current,
  onChange,
  label,
  sub,
  children,
}: {
  value: MapStyle;
  current: MapStyle;
  onChange: (value: MapStyle) => void;
  label: string;
  sub: string;
  children: ReactNode;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      className={"mapmode" + (active ? " mapmode--active" : "")}
      onClick={() => onChange(value)}
      aria-pressed={active}
    >
      <div className="mapmode__preview">{children}</div>
      <div className="mapmode__body">
        <div className="mapmode__label">
          <span>{label}</span>
          {active && <span className="swatch__check">✓</span>}
        </div>
        <div className="mapmode__sub subtle">{sub}</div>
      </div>
    </button>
  );
}

export function Settings() {
  const router = useRouter();
  const { theme, settings, setSetting } = useApp();

  const exportCsv = async () => {
    const res = await fetch("/api/export/flights");
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "logbook-flights.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="screen settings">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Account</div>
          <h1 className="display">Settings</h1>
          <div className="subtle">Tune how Logbook looks, measures, and behaves.</div>
        </div>
      </header>

      <div className="settings__body">
        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Profile</h3>
            <span className="subtle">Visible only to you</span>
          </div>
          <div className="profile-card">
            <div
              className="profile-card__avatar"
              style={{ background: theme.accent + "22", color: theme.accent }}
            >
              SK
            </div>
            <div className="profile-card__body">
              <div className="profile-card__name">Samira Khoury</div>
              <div className="subtle">samira@example.com · Joined Jan 2024</div>
            </div>
            <button className="btn btn--ghost">Edit</button>
          </div>
        </section>

        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Appearance</h3>
            <span className="subtle">Pick the aesthetic that suits you</span>
          </div>
          <div className="swatch-row">
            {(["editorial", "cockpit", "premium"] as const).map((k) => (
              <ThemeSwatch
                key={k}
                value={k}
                current={settings.theme}
                onChange={(v) => setSetting("theme", v)}
                palette={THEME_PREVIEWS[k]}
                label={k.charAt(0).toUpperCase() + k.slice(1)}
              />
            ))}
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Density</div>
              <div className="subtle">Spacing and font size across the app.</div>
            </div>
            <div className="seg seg--lg">
              <button
                data-on={settings.density === "regular"}
                onClick={() => setSetting("density", "regular")}
              >
                Regular
              </button>
              <button
                data-on={settings.density === "compact"}
                onClick={() => setSetting("density", "compact")}
              >
                Compact
              </button>
            </div>
          </div>
        </section>

        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Map</h3>
            <span className="subtle">Default view when you open the map</span>
          </div>
          <div className="mapmode-row">
            <MapModeCard
              value="globe"
              current={settings.mapStyle}
              onChange={(v) => setSetting("mapStyle", v)}
              label="Globe"
              sub="3D, drag-to-rotate · best for long-haul"
            >
              <svg viewBox="0 0 120 80" width="100%" height="100%">
                <circle cx="60" cy="40" r="32" fill="none" stroke={theme.fg} strokeOpacity="0.5" strokeWidth="0.8" />
                <ellipse cx="60" cy="40" rx="32" ry="10" fill="none" stroke={theme.fg} strokeOpacity="0.15" strokeWidth="0.6" />
                <ellipse cx="60" cy="40" rx="14" ry="32" fill="none" stroke={theme.fg} strokeOpacity="0.15" strokeWidth="0.6" />
                <path d="M40 30 Q60 8 80 30" stroke={theme.accent} fill="none" strokeWidth="1.2" />
                <circle cx="40" cy="30" r="1.5" fill={theme.accent} />
                <circle cx="80" cy="30" r="1.5" fill={theme.accent} />
              </svg>
            </MapModeCard>
            <MapModeCard
              value="flat"
              current={settings.mapStyle}
              onChange={(v) => setSetting("mapStyle", v)}
              label="Flat"
              sub="Equirectangular · whole world in one frame"
            >
              <svg viewBox="0 0 120 80" width="100%" height="100%">
                <rect x="6" y="14" width="108" height="52" fill="none" stroke={theme.fg} strokeOpacity="0.25" strokeWidth="0.6" />
                <path d="M14 36 Q30 28 50 34 L70 30 Q90 28 106 38" stroke={theme.fg} strokeOpacity="0.45" fill="none" strokeWidth="0.8" />
                <path d="M20 50 Q50 64 100 56" stroke={theme.fg} strokeOpacity="0.45" fill="none" strokeWidth="0.8" />
                <path d="M22 44 Q60 18 96 32" stroke={theme.accent} fill="none" strokeWidth="1.2" />
                <circle cx="22" cy="44" r="1.5" fill={theme.accent} />
                <circle cx="96" cy="32" r="1.5" fill={theme.accent} />
              </svg>
            </MapModeCard>
          </div>
        </section>

        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Units</h3>
            <span className="subtle">How distances and times are shown</span>
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Distance</div>
              <div className="subtle">Switches every figure across the app.</div>
            </div>
            <div className="seg seg--lg">
              <button data-on={settings.units === "mi"} onClick={() => setSetting("units", "mi")}>
                Miles
              </button>
              <button data-on={settings.units === "km"} onClick={() => setSetting("units", "km")}>
                Kilometres
              </button>
            </div>
          </div>
        </section>

        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Connected accounts</h3>
            <span className="subtle">Sources Logbook reads itineraries from</span>
          </div>
          <div className="settings__row">
            <div className="conn">
              <div className="conn__icon" style={{ background: theme.accent + "1a", color: theme.accent }}>
                <svg viewBox="0 0 24 18" width="22" height="16" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="1" y="1" width="22" height="16" rx="1.5" />
                  <path d="M1 2 L12 11 L23 2" />
                </svg>
              </div>
              <div>
                <div className="settings__row-lbl">Gmail</div>
                <div className="subtle">samira@example.com · last scanned 12 minutes ago</div>
              </div>
            </div>
            <button className="btn btn--ghost">Disconnect</button>
          </div>
          <div className="settings__row">
            <div className="conn">
              <div className="conn__icon" style={{ background: "var(--bg-2)", color: "var(--muted)" }}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M12 3v18M3 12h18" />
                </svg>
              </div>
              <div>
                <div className="settings__row-lbl">Add another account</div>
                <div className="subtle">Outlook, iCloud, or forward-to-address</div>
              </div>
            </div>
            <button className="btn btn--ghost">Add</button>
          </div>
        </section>

        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Account</h3>
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Export your data</div>
              <div className="subtle">Download a CSV of every flight Logbook has on file.</div>
            </div>
            <button className="btn btn--ghost" onClick={() => void exportCsv()}>
              Export CSV
            </button>
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Sign out</div>
              <div className="subtle">You can sign back in any time.</div>
            </div>
            <button
              className="btn btn--ghost"
              onClick={() => {
                void (async () => {
                  if (isDemoModeClient()) {
                    await completeDemoSignOut();
                  } else if (isAuthConfiguredClient()) {
                    await signOut({ callbackUrl: "/login" });
                  }
                  router.push("/login");
                  router.refresh();
                })();
              }}
            >
              Sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
