// app.jsx — root component: shell, nav, theme, Tweaks

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "editorial",
  "mapStyle": "globe",
  "units": "mi",
  "density": "regular",
  "heroStat": "miles"
}/*EDITMODE-END*/;

const THEMES = {
  editorial: {
    name: "Editorial",
    fg: "#1a1714",
    bg: "#f6f3ec",
    accent: "#c2603a",
    muted: "#8a7d6a",
  },
  cockpit: {
    name: "Cockpit",
    fg: "#d6dde6",
    bg: "#0a0e14",
    accent: "#bfe24a",
    muted: "#5a6577",
  },
  premium: {
    name: "Premium",
    fg: "#15130f",
    bg: "#faf8f5",
    accent: "#4a5a7c",
    muted: "#8b8576",
  },
};

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "map", label: "Map" },
  { id: "timeline", label: "Timeline" },
  { id: "wrap", label: "Year" },
  { id: "import", label: "Import" },
  { id: "settings", label: "Settings" },
];

const NavIcon = ({ id }) => {
  const common = { width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };
  if (id === "overview") return <svg viewBox="0 0 20 20" {...common}><rect x="2" y="2" width="7" height="9" /><rect x="11" y="2" width="7" height="5" /><rect x="11" y="9" width="7" height="9" /><rect x="2" y="13" width="7" height="5" /></svg>;
  if (id === "map") return <svg viewBox="0 0 20 20" {...common}><circle cx="10" cy="10" r="8" /><path d="M2 10h16M10 2c2.5 2.5 2.5 13.5 0 16M10 2c-2.5 2.5-2.5 13.5 0 16" /></svg>;
  if (id === "timeline") return <svg viewBox="0 0 20 20" {...common}><path d="M4 5h12M4 10h12M4 15h7" /></svg>;
  if (id === "wrap") return <svg viewBox="0 0 20 20" {...common}><path d="M10 2v3M10 15v3M2 10h3M15 10h3M4.5 4.5l2 2M13.5 13.5l2 2M4.5 15.5l2-2M13.5 6.5l2-2" /><circle cx="10" cy="10" r="3" /></svg>;
  if (id === "import") return <svg viewBox="0 0 20 20" {...common}><rect x="2" y="4" width="16" height="12" rx="1" /><path d="M2 6l8 6 8-6" /></svg>;
  if (id === "settings") return <svg viewBox="0 0 20 20" {...common}><circle cx="10" cy="10" r="2.5" /><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.5 1.5M14.5 14.5L16 16M4 16l1.5-1.5M14.5 5.5L16 4" /></svg>;
  return null;
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [screen, setScreen] = React.useState("overview");
  const [focusFlight, setFocusFlight] = React.useState(null);

  const theme = THEMES[t.theme] || THEMES.editorial;

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", t.theme);
    document.documentElement.setAttribute("data-density", t.density);
  }, [t.theme, t.density]);

  // When user taps a flight from overview/timeline, focus it and navigate to map
  const goToFlight = (f) => {
    setFocusFlight(f);
    setScreen("map");
  };

  return (
    <div className="app">
      <nav className="nav" aria-label="Primary">
        <div className="nav__brand">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M2 12 L9 9 L11 2 L13 3 L12 9 L18 12 L17 14 L11 12 L10 17 L12 18 L11 19 L7 17 L8 13 L3 14 Z" strokeLinejoin="round" />
          </svg>
          <span>Logbook</span>
        </div>
        <div className="nav__list" role="tablist">
          {NAV.map((n) => (
            <button
              key={n.id}
              role="tab"
              aria-selected={screen === n.id}
              className={"nav__item" + (screen === n.id ? " nav__item--active" : "")}
              onClick={() => setScreen(n.id)}
            >
              <NavIcon id={n.id} />
              <span>{n.label}</span>
            </button>
          ))}
        </div>
        <div className="nav__foot">v0.4 · {t.theme}</div>
      </nav>

      <main className="app__main">
        {screen === "overview" && (
          <Overview
            theme={theme}
            units={t.units}
            mapStyle={t.mapStyle}
            onNavigate={setScreen}
            onFocusFlight={goToFlight}
          />
        )}
        {screen === "map" && (
          <MapScreen
            theme={theme}
            units={t.units}
            mapStyle={t.mapStyle}
            onSetMapStyle={(v) => setTweak("mapStyle", v)}
            focusFlight={focusFlight}
            onFocusFlight={setFocusFlight}
          />
        )}
        {screen === "timeline" && (
          <Timeline theme={theme} units={t.units} onFocusFlight={goToFlight} />
        )}
        {screen === "wrap" && (
          <Wrap theme={theme} units={t.units} />
        )}
        {screen === "import" && (
          <Importer theme={theme} units={t.units} />
        )}
        {screen === "settings" && (
          <Settings
            theme={theme}
            t={t}
            setTweak={setTweak}
            onSignOut={() => { window.location.href = "Login.html"; }}
          />
        )}
      </main>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Aesthetic" />
        <TweakRadio
          label="Theme"
          value={t.theme}
          options={[
            { value: "editorial", label: "Editorial" },
            { value: "cockpit", label: "Cockpit" },
            { value: "premium", label: "Premium" },
          ]}
          onChange={(v) => setTweak("theme", v)}
        />
        <TweakRadio
          label="Density"
          value={t.density}
          options={["compact", "regular"]}
          onChange={(v) => setTweak("density", v)}
        />

        <TweakSection label="Map" />
        <TweakRadio
          label="Style"
          value={t.mapStyle}
          options={[
            { value: "globe", label: "Globe" },
            { value: "flat", label: "Flat" },
          ]}
          onChange={(v) => setTweak("mapStyle", v)}
        />

        <TweakSection label="Units" />
        <TweakRadio
          label="Distance"
          value={t.units}
          options={[
            { value: "mi", label: "Miles" },
            { value: "km", label: "Kilometres" },
          ]}
          onChange={(v) => setTweak("units", v)}
        />
      </TweaksPanel>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
