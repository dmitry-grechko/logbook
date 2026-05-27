import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import {
  acceptAllImports,
  acceptImport,
  enqueueGmailScan,
  rejectImport,
} from "@/lib/services/imports";
import {
  deleteFlight,
  getStats,
  getYearReview,
  listFlights,
  listPendingImports,
} from "@/lib/services/flights";
import { getUserProfile } from "@/lib/services/users";

function createLogbookMcpServer(userId: string) {
  const server = new McpServer({ name: "logbook", version: "0.1.0" });

  server.registerTool(
    "list_flights",
    {
      description: "List accepted flights; optional year filter (YYYY)",
      inputSchema: { year: z.string().optional() },
    },
    async ({ year }) => ({
      content: [{ type: "text", text: JSON.stringify(await listFlights(userId, year), null, 2) }],
    }),
  );

  server.registerTool(
    "get_travel_stats",
    {
      description: "Aggregate travel statistics",
      inputSchema: { year: z.string().optional() },
    },
    async ({ year }) => ({
      content: [{ type: "text", text: JSON.stringify(await getStats(userId, year), null, 2) }],
    }),
  );

  server.registerTool(
    "get_year_review",
    {
      description: "Year-in-review summary",
      inputSchema: { year: z.string() },
    },
    async ({ year }) => ({
      content: [{ type: "text", text: JSON.stringify(await getYearReview(userId, year), null, 2) }],
    }),
  );

  server.registerTool(
    "list_pending_imports",
    {
      description: "Gmail-detected flights awaiting approval",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(await listPendingImports(userId), null, 2) }],
    }),
  );

  server.registerTool(
    "get_profile",
    {
      description: "Profile and settings summary",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(await getUserProfile(userId), null, 2) }],
    }),
  );

  server.registerTool(
    "accept_import",
    {
      description: "Add a detected flight to the logbook",
      inputSchema: { importId: z.string() },
    },
    async ({ importId }) => ({
      content: [{ type: "text", text: JSON.stringify(await acceptImport(userId, importId), null, 2) }],
    }),
  );

  server.registerTool(
    "reject_import",
    {
      description: "Dismiss a detected flight",
      inputSchema: { importId: z.string() },
    },
    async ({ importId }) => ({
      content: [{ type: "text", text: JSON.stringify({ ok: await rejectImport(userId, importId) }) }],
    }),
  );

  server.registerTool(
    "accept_all_imports",
    {
      description: "Approve all pending imports",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(await acceptAllImports(userId), null, 2) }],
    }),
  );

  server.registerTool(
    "trigger_gmail_scan",
    {
      description: "Start or resume a Gmail inbox scan",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: JSON.stringify(await enqueueGmailScan(userId)) }],
    }),
  );

  server.registerTool(
    "delete_flight",
    {
      description: "Remove a flight from the logbook",
      inputSchema: { flightId: z.string() },
    },
    async ({ flightId }) => ({
      content: [{ type: "text", text: JSON.stringify({ ok: await deleteFlight(userId, flightId) }) }],
    }),
  );

  return server;
}

export async function handleMcpRequest(request: Request, userId: string): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport();
  const server = createLogbookMcpServer(userId);
  await server.connect(transport);
  return transport.handleRequest(request);
}

export async function mcpServerInfo() {
  return {
    name: "logbook",
    version: "0.1.0",
    transport: "streamable-http",
    oauth: {
      authorization_endpoint: "/api/oauth/authorize",
      token_endpoint: "/api/oauth/token",
    },
  };
}
