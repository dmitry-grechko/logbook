"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { Flight, UserSettings } from "@/lib/types";
import { THEMES } from "@/lib/themes";

const STORAGE_KEY = "logbook.settings";

const DEFAULT_SETTINGS: UserSettings = {
  theme: "editorial",
  mapStyle: "globe",
  units: "mi",
  density: "regular",
};

interface AppContextValue {
  settings: UserSettings;
  setSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  theme: (typeof THEMES)[UserSettings["theme"]];
  focusFlight: Flight | null;
  setFocusFlight: (f: Flight | null) => void;
  goToFlight: (f: Flight) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [focusFlight, setFocusFlight] = useState<Flight | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    document.documentElement.setAttribute("data-theme", settings.theme);
    document.documentElement.setAttribute("data-density", settings.density);
  }, [settings, hydrated]);

  const setSetting = useCallback(<K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  const theme = THEMES[settings.theme];

  const goToFlight = useCallback(
    (f: Flight) => {
      setFocusFlight(f);
      router.push("/map");
    },
    [router],
  );

  const value = useMemo(
    () => ({ settings, setSetting, theme, focusFlight, setFocusFlight, goToFlight }),
    [settings, setSetting, theme, focusFlight, goToFlight],
  );

  if (!hydrated) return null;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
