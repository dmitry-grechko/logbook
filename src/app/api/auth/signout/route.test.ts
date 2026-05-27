import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/auth/signout", () => {
  it("clears session cookie", async () => {
    const res = await POST();
    expect(res.status).toBe(200);
    expect(res.headers.get("Set-Cookie")).toContain("Max-Age=0");
  });
});
