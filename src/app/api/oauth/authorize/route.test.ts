import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /api/oauth/authorize", () => {
  it("redirects to login with oauth params", async () => {
    const res = await GET(
      new Request("http://localhost/api/oauth/authorize?redirect_uri=https://claude.ai&state=abc"),
    );
    expect(res.status).toBe(307);
    const location = res.headers.get("location") ?? "";
    expect(location).toContain("/login");
    expect(location).toContain("oauth=mcp");
  });

  it("uses default redirect and state when omitted", async () => {
    const res = await GET(new Request("http://localhost/api/oauth/authorize"));
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location") ?? "http://localhost/login");
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("redirect_uri")).toBe("/");
    expect(location.searchParams.get("state")).toBeTruthy();
  });
});
