import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/mcp/server", () => ({
  handleMcpRequest: vi.fn(async () => new Response(JSON.stringify({ jsonrpc: "2.0", result: {} }), { status: 200 })),
  mcpServerInfo: vi.fn(async () => ({
    name: "logbook",
    version: "0.1.0",
    transport: "streamable-http",
    oauth: {
      authorization_endpoint: "/api/oauth/authorize",
      token_endpoint: "/api/oauth/token",
    },
  })),
}));

import { GET, POST } from "./route";

describe("GET /api/mcp", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns MCP scaffold info", async () => {
    const res = await GET(new Request("http://localhost/api/mcp"));
    const data = await res.json();
    expect(data.name).toBe("logbook");
    expect(data.transport).toBe("streamable-http");
    expect(data.oauth.authorization_endpoint).toBe("/api/oauth/authorize");
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await GET(new Request("http://localhost/api/mcp"));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/mcp", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("delegates to MCP handler", async () => {
    const res = await POST(new Request("http://localhost/api/mcp", { method: "POST" }));
    expect(res.status).toBe(200);
  });

  it("returns 401 without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const res = await POST(new Request("http://localhost/api/mcp", { method: "POST" }));
    expect(res.status).toBe(401);
  });

  it("handles DELETE requests", async () => {
    const { DELETE } = await import("./route");
    const res = await DELETE(new Request("http://localhost/api/mcp", { method: "DELETE" }));
    expect(res.status).toBe(200);
  });

  it("returns 401 for DELETE without session in demo mode", async () => {
    vi.stubEnv("LOGBOOK_DEMO", "true");
    const { DELETE } = await import("./route");
    const res = await DELETE(new Request("http://localhost/api/mcp", { method: "DELETE" }));
    expect(res.status).toBe(401);
  });
});
