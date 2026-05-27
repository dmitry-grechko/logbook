import { DEFAULT_DEMO_SETTINGS, DEMO_PROFILE } from "./constants";

export function getDemoProfile() {
  return {
    ...DEMO_PROFILE,
    settings: { ...DEFAULT_DEMO_SETTINGS },
  };
}
