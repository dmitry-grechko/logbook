export type ThemeId = "editorial" | "cockpit" | "premium";
export type MapStyle = "globe" | "flat";
export type Units = "mi" | "km";
export type Density = "regular" | "compact";

export interface Airport {
  name: string;
  city: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
}

export interface Airline {
  name: string;
  color: string;
}

export interface Flight {
  id: string;
  date: string;
  from: string;
  to: string;
  airline: string;
  flight: string;
  miles: number;
  minutes: number;
  class: string;
}

export interface DetectedFlight {
  date: string;
  from: string;
  to: string;
  airline: string;
  flight: string;
}

export interface PendingImport {
  id: string;
  subject: string;
  from: string;
  detected: DetectedFlight | null;
  confidence: number;
}

export interface TravelStats {
  flights: number;
  miles: number;
  minutes: number;
  hours: number;
  airports: number;
  countries: number;
  airlines: number;
  topRoute: { pair: string; count: number } | null;
    longest: Flight | null;
    shortest: Flight | null;
}

export interface ThemePalette {
  name: string;
  fg: string;
  bg: string;
  accent: string;
  muted: string;
}

export interface UserSettings {
  theme: ThemeId;
  mapStyle: MapStyle;
  units: Units;
  density: Density;
}
