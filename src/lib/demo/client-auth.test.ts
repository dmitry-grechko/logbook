import { afterEach, describe, expect, it, vi } from "vitest";
import { completeDemoSignIn, completeDemoSignOut } from "./client-auth";

describe("demo client auth", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("skips network call outside demo mode", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    await expect(completeDemoSignIn()).resolves.toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("calls demo sign-in endpoint in demo mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_LOGBOOK_DEMO", "true");
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    await expect(completeDemoSignIn()).resolves.toBe(true);
    expect(global.fetch).toHaveBeenCalledWith("/api/auth/demo/signin", { method: "POST" });
  });

  it("signs out via API", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    await completeDemoSignOut();
    expect(global.fetch).toHaveBeenCalledWith("/api/auth/signout", { method: "POST" });
  });
});
