// screens.jsx — Overview, Timeline, Wrap, Importer
// Uses globals: AIRPORTS, AIRLINES, FLIGHTS, totals, GlobeMap, FlatMap

const { AIRPORTS, AIRLINES, FLIGHTS, PENDING_IMPORTS, totals } = window.FT_DATA;

// ── Helpers ────────────────────────────────────────────────────────────────
function fmtMiles(m, units = "mi") {
  const v = units === "km" ? Math.round(m * 1.60934) : m;
  return v.toLocaleString();
}
function unitLabel(units) { return units === "km" ? "km" : "mi"; }
function fmtHours(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return `${h}h ${m.toString().padStart(2, "0")}m`;
}
function fmtDate(iso, opts = {}) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: opts.short ? undefined : "numeric" });
}
function monthLabel(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

// ── StatTile — flexible stat card ──────────────────────────────────────────
function StatTile({ label, value, unit, sub, big, theme }) {
  return (
    <div className={`stat-tile ${big ? "stat-tile--big" : ""}`}>
      <div className="stat-tile__label">{label}</div>
      <div className="stat-tile__value">
        <span className="stat-tile__num">{value}</span>
        {unit && <span className="stat-tile__unit">{unit}</span>}
      </div>
      {sub && <div className="stat-tile__sub">{sub}</div>}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Overview
// ────────────────────────────────────────────────────────────────────────
function Overview({ theme, units, mapStyle, onNavigate, onFocusFlight }) {
  const t = React.useMemo(() => totals(FLIGHTS), []);
  const recent = [...FLIGHTS].slice(-5).reverse();
  const accent = theme.accent;
  const fg = theme.fg, bg = theme.bg;

  // Monthly miles for sparkline
  const byMonth = {};
  for (const f of FLIGHTS) {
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
          <h1 className="display">{fmtMiles(t.miles, units)}<span className="display__unit"> {unitLabel(units)}</span></h1>
          <div className="subtle">Across {t.flights} flights, {t.countries} countries, {t.airports} airports</div>
        </div>
        <div className="overview__earth">
          <span>≈ {(t.miles / 24901).toFixed(2)}× around Earth</span>
        </div>
      </header>

      <div className="overview__grid">
        <section className="card card--map">
          <div className="card__hd">
            <h3>Where you've been</h3>
            <button className="link" onClick={() => onNavigate("map")}>Open map →</button>
          </div>
          <div className="card__map">
            {mapStyle === "flat" ? (
              <FlatMap flights={FLIGHTS} airports={AIRPORTS} accent={accent} fg={fg} bg={bg} />
            ) : (
              <GlobeMap flights={FLIGHTS} airports={AIRPORTS} accent={accent} fg={fg} bg={bg} />
            )}
          </div>
        </section>

        <section className="card card--stats">
          <div className="card__hd"><h3>By the numbers</h3></div>
          <div className="stat-grid">
            <StatTile label="In the air" value={t.hours.toLocaleString()} unit="hrs" sub={`${Math.round(t.hours / 24)} days`} />
            <StatTile label="Countries" value={t.countries} />
            <StatTile label="Airports" value={t.airports} />
            <StatTile label="Airlines" value={t.airlines} />
          </div>
          <div className="hl">
            <div className="hl__row">
              <span className="hl__lbl">Longest</span>
              <span className="hl__val">{t.longest.from} → {t.longest.to}</span>
              <span className="hl__num">{fmtMiles(t.longest.miles, units)} {unitLabel(units)}</span>
            </div>
            <div className="hl__row">
              <span className="hl__lbl">Shortest</span>
              <span className="hl__val">{t.shortest.from} → {t.shortest.to}</span>
              <span className="hl__num">{fmtMiles(t.shortest.miles, units)} {unitLabel(units)}</span>
            </div>
            <div className="hl__row">
              <span className="hl__lbl">Most-flown</span>
              <span className="hl__val">{t.topRoute.pair}</span>
              <span className="hl__num">{t.topRoute.count}×</span>
            </div>
          </div>
        </section>

        <section className="card card--sparkline">
          <div className="card__hd"><h3>Miles per month</h3><span className="subtle">{months.length} months</span></div>
          <div className="spark">
            {monthVals.map((v, i) => (
              <div key={i} className="spark__bar" title={`${months[i]}: ${fmtMiles(v, units)}`}>
                <div className="spark__fill" style={{ height: `${(v / maxM) * 100}%`, background: accent }} />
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
            <button className="link" onClick={() => onNavigate("timeline")}>All flights →</button>
          </div>
          <ul className="flight-list">
            {recent.map((f) => (
              <li key={f.id} className="flight-row" onClick={() => onFocusFlight(f)}>
                <div className="flight-row__date">
                  <div className="flight-row__day">{new Date(f.date).getDate()}</div>
                  <div className="flight-row__mon">{new Date(f.date).toLocaleDateString("en-US", { month: "short" })}</div>
                </div>
                <div className="flight-row__route">
                  <div className="flight-row__codes">{f.from} <span className="arrow">→</span> {f.to}</div>
                  <div className="flight-row__cities subtle">{AIRPORTS[f.from].city} to {AIRPORTS[f.to].city}</div>
                </div>
                <div className="flight-row__meta">
                  <div>{AIRLINES[f.airline]?.name || f.airline} · {f.flight}</div>
                  <div className="subtle">{fmtMiles(f.miles, units)} {unitLabel(units)} · {fmtHours(f.minutes)}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Map screen — full bleed, with side detail panel
// ────────────────────────────────────────────────────────────────────────
function MapScreen({ theme, units, mapStyle, onSetMapStyle, focusFlight, onFocusFlight }) {
  const [filter, setFilter] = React.useState("all");
  const flights = React.useMemo(() => {
    if (filter === "all") return FLIGHTS;
    if (filter === "2024") return FLIGHTS.filter((f) => f.date.startsWith("2024"));
    if (filter === "2025") return FLIGHTS.filter((f) => f.date.startsWith("2025"));
    return FLIGHTS;
  }, [filter]);
  const tot = totals(flights);

  return (
    <div className="screen map-screen">
      <div className="map-screen__map">
        <div className="map-screen__chrome">
          <div className="seg">
            <button data-on={mapStyle === "globe"} onClick={() => onSetMapStyle("globe")}>Globe</button>
            <button data-on={mapStyle === "flat"} onClick={() => onSetMapStyle("flat")}>Flat</button>
          </div>
          <div className="seg">
            <button data-on={filter === "all"} onClick={() => setFilter("all")}>All</button>
            <button data-on={filter === "2024"} onClick={() => setFilter("2024")}>2024</button>
            <button data-on={filter === "2025"} onClick={() => setFilter("2025")}>2025</button>
          </div>
        </div>
        {mapStyle === "flat" ? (
          <FlatMap flights={flights} airports={AIRPORTS} accent={theme.accent} fg={theme.fg} bg={theme.bg} focusFlight={focusFlight} />
        ) : (
          <GlobeMap flights={flights} airports={AIRPORTS} accent={theme.accent} fg={theme.fg} bg={theme.bg} focusFlight={focusFlight} />
        )}
      </div>
      <aside className="map-screen__panel">
        <div className="panel-stats">
          <div><b>{tot.flights}</b><span>flights</span></div>
          <div><b>{fmtMiles(tot.miles, units)}</b><span>{unitLabel(units)}</span></div>
          <div><b>{tot.countries}</b><span>countries</span></div>
        </div>
        <div className="panel-list-hd">
          {focusFlight ? "Focused" : "Tap any flight"}
          {focusFlight && <button className="link" onClick={() => onFocusFlight(null)}>Clear</button>}
        </div>
        <ul className="flight-list flight-list--compact">
          {flights.slice().reverse().map((f) => (
            <li key={f.id}
                className={`flight-row ${focusFlight?.id === f.id ? "flight-row--active" : ""}`}
                onClick={() => onFocusFlight(f)}>
              <div className="flight-row__route">
                <div className="flight-row__codes">{f.from} <span className="arrow">→</span> {f.to}</div>
                <div className="flight-row__cities subtle">{fmtDate(f.date, { short: true })} · {AIRLINES[f.airline]?.name}</div>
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

// ────────────────────────────────────────────────────────────────────────
// Timeline — chronological list, grouped by month
// ────────────────────────────────────────────────────────────────────────
function Timeline({ theme, units, onFocusFlight }) {
  const groups = React.useMemo(() => {
    const g = {};
    for (const f of [...FLIGHTS].reverse()) {
      const k = f.date.slice(0, 7);
      (g[k] = g[k] || []).push(f);
    }
    return g;
  }, []);
  const keys = Object.keys(groups).sort().reverse();

  return (
    <div className="screen timeline">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Timeline</div>
          <h1 className="display">{FLIGHTS.length} <span className="display__unit">flights</span></h1>
          <div className="subtle">Grouped by month · newest first</div>
        </div>
      </header>

      <div className="timeline__body">
        {keys.map((k) => {
          const flights = groups[k];
          const monthMiles = flights.reduce((s, f) => s + f.miles, 0);
          return (
            <section key={k} className="month-block">
              <div className="month-block__hd">
                <h3>{monthLabel(k + "-01")}</h3>
                <span className="subtle">{flights.length} flights · {fmtMiles(monthMiles, units)} {unitLabel(units)}</span>
              </div>
              <ul className="flight-list flight-list--cards">
                {flights.map((f) => (
                  <li key={f.id} className="flight-card" onClick={() => onFocusFlight(f)}>
                    <div className="flight-card__top">
                      <div className="flight-card__codes">
                        <span>{f.from}</span>
                        <svg viewBox="0 0 24 8" width="22" height="8" aria-hidden="true">
                          <path d="M0 4 L18 4 M14 1 L18 4 L14 7" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{f.to}</span>
                      </div>
                      <div className="flight-card__date">{fmtDate(f.date)}</div>
                    </div>
                    <div className="flight-card__cities">
                      {AIRPORTS[f.from].city} → {AIRPORTS[f.to].city}
                    </div>
                    <div className="flight-card__btm">
                      <span className="chip" style={{ borderColor: theme.accent + "44" }}>
                        <i style={{ background: AIRLINES[f.airline]?.color || theme.accent }} />
                        {AIRLINES[f.airline]?.name || f.airline}
                      </span>
                      <span className="chip subtle">{f.flight}</span>
                      <span className="chip subtle">{f.class}</span>
                      <span className="spacer" />
                      <span className="num">{fmtMiles(f.miles, units)} {unitLabel(units)}</span>
                      <span className="num subtle">{fmtHours(f.minutes)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Wrap — year in review
// ────────────────────────────────────────────────────────────────────────
function Wrap({ theme, units }) {
  const [year, setYear] = React.useState("2024");
  const flights = React.useMemo(() => FLIGHTS.filter((f) => f.date.startsWith(year)), [year]);
  const t = React.useMemo(() => totals(flights), [flights]);

  // Top airlines / countries / airports
  const counts = (key) => {
    const m = {};
    for (const f of flights) {
      if (key === "airline") m[f.airline] = (m[f.airline] || 0) + 1;
      if (key === "country") {
        m[AIRPORTS[f.from].country] = (m[AIRPORTS[f.from].country] || 0) + 1;
        m[AIRPORTS[f.to].country] = (m[AIRPORTS[f.to].country] || 0) + 1;
      }
      if (key === "airport") {
        m[f.from] = (m[f.from] || 0) + 1;
        m[f.to] = (m[f.to] || 0) + 1;
      }
    }
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  const topAirlines = counts("airline").slice(0, 3);
  const topCountries = counts("country").slice(0, 5);
  const topAirports = counts("airport").slice(0, 5);

  return (
    <div className="screen wrap">
      <header className="wrap__hd">
        <div className="eyebrow">Year in review</div>
        <div className="wrap__year-picker">
          {["2024", "2025"].map((y) => (
            <button key={y} data-on={year === y} onClick={() => setYear(y)}>{y}</button>
          ))}
        </div>
      </header>

      <div className="wrap__hero">
        <div className="wrap__giant">{fmtMiles(t.miles, units)}</div>
        <div className="wrap__label">{unitLabel(units)} flown in {year}</div>
        <div className="wrap__sub">
          {t.flights} flights · {fmtHours(t.minutes)} aloft · {t.countries} countries
        </div>
      </div>

      <div className="wrap__grid">
        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Top airline</div>
          <div className="wrap__card-big">{AIRLINES[topAirlines[0]?.[0]]?.name || "—"}</div>
          <div className="wrap__card-sub">{topAirlines[0]?.[1]} flights</div>
          <ol className="wrap__list">
            {topAirlines.slice(1).map(([code, n]) => (
              <li key={code}><span>{AIRLINES[code]?.name}</span><span>{n}</span></li>
            ))}
          </ol>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Furthest reach</div>
          <div className="wrap__card-big">{t.longest.from} → {t.longest.to}</div>
          <div className="wrap__card-sub">{fmtMiles(t.longest.miles, units)} {unitLabel(units)} · {fmtHours(t.longest.minutes)}</div>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Most-visited airports</div>
          <ol className="wrap__list wrap__list--rank">
            {topAirports.map(([code, n], i) => (
              <li key={code}>
                <span className="wrap__rank">{i + 1}</span>
                <span>{code} <span className="subtle">— {AIRPORTS[code].city}</span></span>
                <span>{n}×</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="wrap__card">
          <div className="wrap__card-eyebrow">Countries</div>
          <div className="wrap__chips">
            {topCountries.map(([c, n]) => (
              <span key={c} className="chip" style={{ background: theme.accent + "12", borderColor: theme.accent + "30" }}>
                {c} <span className="subtle">· {n}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="wrap__card wrap__card--wide">
          <div className="wrap__card-eyebrow">Your flight paths</div>
          <div className="wrap__minimap">
            <FlatMap flights={flights} airports={AIRPORTS} accent={theme.accent} fg={theme.fg} bg={theme.bg} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Importer — Gmail connect + review queue
// ────────────────────────────────────────────────────────────────────────
function Importer({ theme, units }) {
  const [connected, setConnected] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);
  const [scanProgress, setScanProgress] = React.useState(0);
  const [queue, setQueue] = React.useState(PENDING_IMPORTS);
  const [accepted, setAccepted] = React.useState([]);
  const [rejected, setRejected] = React.useState([]);
  const [activeIdx, setActiveIdx] = React.useState(0);

  const connect = () => {
    setConnected(true);
    setScanning(true);
    const start = Date.now();
    const dur = 2200;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / dur);
      setScanProgress(p);
      if (p < 1) requestAnimationFrame(tick);
      else setScanning(false);
    };
    requestAnimationFrame(tick);
  };

  const pending = queue.filter((q) => q.detected);
  const reviewIdx = Math.min(activeIdx, pending.length - 1);
  const cur = pending[reviewIdx];

  const accept = () => {
    if (!cur) return;
    setAccepted((a) => [...a, cur.id]);
    setQueue((q) => q.filter((x) => x.id !== cur.id));
  };
  const reject = () => {
    if (!cur) return;
    setRejected((r) => [...r, cur.id]);
    setQueue((q) => q.filter((x) => x.id !== cur.id));
  };

  return (
    <div className="screen importer">
      <header className="screen__hd">
        <div>
          <div className="eyebrow">Import</div>
          <h1 className="display">Add flights from Gmail</h1>
          <div className="subtle">We scan your inbox for itineraries. Nothing is added without your approval.</div>
        </div>
      </header>

      {!connected && (
        <div className="connect-card">
          <div className="connect-card__icon">
            <svg viewBox="0 0 48 36" width="48" height="36">
              <rect x="1" y="1" width="46" height="34" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M2 3 L24 22 L46 3" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </div>
          <div className="connect-card__body">
            <h3>Connect Gmail</h3>
            <p className="subtle">Read-only access to messages matching airline confirmation patterns. You can disconnect anytime.</p>
            <ul className="bullet-list">
              <li>Detects airline itineraries automatically</li>
              <li>You approve every detected flight before it's saved</li>
              <li>Past 2 years scanned · future arrivals streamed</li>
            </ul>
            <button className="btn btn--primary" onClick={connect}>
              Connect Gmail
            </button>
          </div>
        </div>
      )}

      {connected && scanning && (
        <div className="scan">
          <div className="scan__lbl">Scanning your inbox…</div>
          <div className="scan__bar"><div style={{ width: `${scanProgress * 100}%`, background: theme.accent }} /></div>
          <div className="subtle">Looking through ~3,400 messages · checked {Math.round(scanProgress * 3400)}</div>
        </div>
      )}

      {connected && !scanning && (
        <div className="review">
          <div className="review__hd">
            <div>
              <h3>{pending.length} flights need review</h3>
              <div className="subtle">{accepted.length} added · {rejected.length} dismissed</div>
            </div>
            <button className="btn btn--secondary" onClick={() => {
              const all = pending.map((p) => p.id);
              setAccepted((a) => [...a, ...all]);
              setQueue((q) => q.filter((x) => !all.includes(x.id)));
            }}>Approve all</button>
          </div>

          {cur ? (
            <div className="review__card">
              <div className="review__email">
                <div className="email-hd">
                  <div className="email-from">
                    <i className="dot" style={{ background: theme.accent }} />
                    <span>{cur.from}</span>
                  </div>
                  <span className="confidence">{Math.round(cur.confidence * 100)}% match</span>
                </div>
                <div className="email-subj">{cur.subject}</div>
                <div className="email-snippet subtle">
                  Dear traveler, this is your booking confirmation. Your flight {cur.detected.flight} from {AIRPORTS[cur.detected.from].city} ({cur.detected.from}) to {AIRPORTS[cur.detected.to].city} ({cur.detected.to}) is scheduled for {fmtDate(cur.detected.date)}. Please arrive at least 2 hours before departure…
                </div>
              </div>

              <div className="review__detected">
                <div className="eyebrow">Detected flight</div>
                <div className="detected-route">
                  <div className="detected-side">
                    <div className="detected-code">{cur.detected.from}</div>
                    <div className="subtle">{AIRPORTS[cur.detected.from].city}</div>
                  </div>
                  <div className="detected-arrow">
                    <svg viewBox="0 0 80 12" width="100%" height="12">
                      <path d="M0 6 L70 6 M64 1 L72 6 L64 11" fill="none" stroke="currentColor" strokeWidth="1" />
                    </svg>
                  </div>
                  <div className="detected-side">
                    <div className="detected-code">{cur.detected.to}</div>
                    <div className="subtle">{AIRPORTS[cur.detected.to].city}</div>
                  </div>
                </div>
                <div className="detected-meta">
                  <span>{fmtDate(cur.detected.date)}</span>
                  <span>·</span>
                  <span>{AIRLINES[cur.detected.airline]?.name || cur.detected.airline}</span>
                  <span>·</span>
                  <span>{cur.detected.flight}</span>
                </div>
                <div className="review__actions">
                  <button className="btn btn--ghost" onClick={reject}>Not a flight</button>
                  <button className="btn btn--primary" onClick={accept}>Add to my log</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="review__empty">
              <div className="review__empty-icon">✓</div>
              <h3>Queue cleared</h3>
              <p className="subtle">{accepted.length} flights added to your log.</p>
            </div>
          )}

          <div className="review__rest">
            <div className="eyebrow">Coming up next</div>
            <ul className="upcoming">
              {pending.slice(1, 4).map((p) => (
                <li key={p.id}>
                  <span className="upcoming__route">{p.detected.from} → {p.detected.to}</span>
                  <span className="subtle">{fmtDate(p.detected.date, { short: true })}</span>
                  <span className="subtle">{AIRLINES[p.detected.airline]?.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Settings — account + preferences
// ────────────────────────────────────────────────────────────────────────
function ThemeSwatch({ value, current, onChange, palette, label }) {
  const active = value === current;
  return (
    <button
      type="button"
      className={"swatch" + (active ? " swatch--active" : "")}
      onClick={() => onChange(value)}
      aria-pressed={active}
    >
      <div className="swatch__preview" style={{ background: palette.bg, color: palette.fg, borderColor: palette.line || "transparent" }}>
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

function MapModeCard({ value, current, onChange, label, sub, children }) {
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

function Settings({ theme, t, setTweak, onSignOut }) {
  const themePreviews = {
    editorial: { bg: "#f6f3ec", fg: "#1a1714", accent: "#c2603a", line: "#d8d0bf" },
    cockpit:   { bg: "#0a0e14", fg: "#d6dde6", accent: "#bfe24a", line: "#1d2532" },
    premium:   { bg: "#faf8f5", fg: "#15130f", accent: "#4a5a7c", line: "#e1dccf" },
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
        {/* Profile */}
        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Profile</h3>
            <span className="subtle">Visible only to you</span>
          </div>
          <div className="profile-card">
            <div className="profile-card__avatar" style={{ background: theme.accent + "22", color: theme.accent }}>SK</div>
            <div className="profile-card__body">
              <div className="profile-card__name">Samira Khoury</div>
              <div className="subtle">samira@example.com · Joined Jan 2024</div>
            </div>
            <button className="btn btn--ghost">Edit</button>
          </div>
        </section>

        {/* Theme */}
        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Appearance</h3>
            <span className="subtle">Pick the aesthetic that suits you</span>
          </div>
          <div className="swatch-row">
            {["editorial", "cockpit", "premium"].map((k) => (
              <ThemeSwatch
                key={k}
                value={k}
                current={t.theme}
                onChange={(v) => setTweak("theme", v)}
                palette={themePreviews[k]}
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
              <button data-on={t.density === "regular"} onClick={() => setTweak("density", "regular")}>Regular</button>
              <button data-on={t.density === "compact"} onClick={() => setTweak("density", "compact")}>Compact</button>
            </div>
          </div>
        </section>

        {/* Map */}
        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Map</h3>
            <span className="subtle">Default view when you open the map</span>
          </div>
          <div className="mapmode-row">
            <MapModeCard
              value="globe"
              current={t.mapStyle}
              onChange={(v) => setTweak("mapStyle", v)}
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
              current={t.mapStyle}
              onChange={(v) => setTweak("mapStyle", v)}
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

        {/* Units */}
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
              <button data-on={t.units === "mi"} onClick={() => setTweak("units", "mi")}>Miles</button>
              <button data-on={t.units === "km"} onClick={() => setTweak("units", "km")}>Kilometres</button>
            </div>
          </div>
        </section>

        {/* Connected accounts */}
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

        {/* Danger zone */}
        <section className="settings__section">
          <div className="settings__section-hd">
            <h3>Account</h3>
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Export your data</div>
              <div className="subtle">Download a CSV of every flight Logbook has on file.</div>
            </div>
            <button className="btn btn--ghost">Export CSV</button>
          </div>
          <div className="settings__row">
            <div>
              <div className="settings__row-lbl">Sign out</div>
              <div className="subtle">You can sign back in any time.</div>
            </div>
            <button className="btn btn--ghost" onClick={onSignOut}>Sign out</button>
          </div>
        </section>
      </div>
    </div>
  );
}

Object.assign(window, { Overview, MapScreen, Timeline, Wrap, Importer, Settings });
