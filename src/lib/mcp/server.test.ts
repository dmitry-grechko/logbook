import { afterEach, describe, expect, it, vi } from "vitest";

const toolHandlers = new Map<string, (args: Record<string, unknown>) => Promise<unknown>>();

vi.mock("@modelcontextprotocol/sdk/server/mcp.js", () => ({
  McpServer: class MockMcpServer {
    registerTool = vi.fn((name: string, _meta: unknown, handler: (args: Record<string, unknown>) => Promise<unknown>) => {
      toolHandlers.set(name, handler);
    });
    connect = vi.fn();
    constructor(opts: unknown) {
      void opts;
    }
  },
}));

vi.mock("@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js", () => ({
  WebStandardStreamableHTTPServerTransport: class MockTransport {
    handleRequest = vi.fn(async () => new Response("ok", { status: 200 }));
  },
}));

vi.mock("@/lib/services/flights", () => ({
  listFlights: vi.fn(async () => [{ id: "f1" }]),
  listPendingImports: vi.fn(async () => []),
  getStats: vi.fn(async () => ({ flights: 1 })),
  getYearReview: vi.fn(async () => ({ year: "2024", flights: [], stats: {} })),
  deleteFlight: vi.fn(async () => true),
}));

vi.mock("@/lib/services/imports", () => ({
  acceptImport: vi.fn(async () => ({ id: "accepted" })),
  rejectImport: vi.fn(async () => true),
  acceptAllImports: vi.fn(async () => []),
  enqueueGmailScan: vi.fn(async () => ({ jobId: "j1", queued: 1 })),
}));

vi.mock("@/lib/services/users", () => ({
  getUserProfile: vi.fn(async () => ({ email: "test@example.com" })),
}));

describe("MCP server", () => {
  afterEach(() => {
    toolHandlers.clear();
    vi.resetModules();
  });

  it("returns server info", async () => {
    const { mcpServerInfo } = await import("./server");
    const info = await mcpServerInfo();
    expect(info.name).toBe("logbook");
  });

  it("handles MCP requests and exposes tools", async () => {
    const { handleMcpRequest } = await import("./server");
    const res = await handleMcpRequest(new Request("http://localhost/api/mcp"), "user-1");
    expect(res.status).toBe(200);

    const tools = [
      "list_flights",
      "get_travel_stats",
      "get_year_review",
      "list_pending_imports",
      "get_profile",
      "accept_import",
      "reject_import",
      "accept_all_imports",
      "trigger_gmail_scan",
      "delete_flight",
    ];

    for (const name of tools) {
      const handler = toolHandlers.get(name);
      expect(handler).toBeDefined();
      const args =
        name === "get_year_review"
          ? { year: "2024" }
          : name === "accept_import" || name === "reject_import" || name === "delete_flight"
            ? { importId: "p1", flightId: "f1" }
            : name === "list_flights" || name === "get_travel_stats"
              ? { year: "2024" }
              : {};
      const result = await handler!(args);
      expect(result).toHaveProperty("content");
    }
  });
});
