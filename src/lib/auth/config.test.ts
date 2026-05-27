import { afterEach, describe, expect, it, vi } from "vitest";
import { isAuthConfigured, isAuthEnforced } from "./config";

describe("auth config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("detects configured auth credentials", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    expect(isAuthConfigured()).toBe(true);
  });

  it("detects missing auth credentials", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "");
    vi.stubEnv("AUTH_SECRET", "");
    expect(isAuthConfigured()).toBe(false);
  });

  it("enforces auth when configured and demo mode is off", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    vi.stubEnv("LOGBOOK_DEMO", "false");
    expect(isAuthEnforced()).toBe(true);
  });

  it("does not enforce auth in demo mode", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "google-id");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "google-secret");
    vi.stubEnv("AUTH_SECRET", "auth-secret");
    vi.stubEnv("LOGBOOK_DEMO", "true");
    expect(isAuthEnforced()).toBe(false);
  });

  it("does not enforce auth when credentials are missing", () => {
    vi.stubEnv("AUTH_GOOGLE_ID", "");
    vi.stubEnv("AUTH_GOOGLE_SECRET", "");
    vi.stubEnv("AUTH_SECRET", "");
    vi.stubEnv("LOGBOOK_DEMO", "false");
    expect(isAuthEnforced()).toBe(false);
  });
});
