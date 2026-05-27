import { authorizeApiRequest } from "@/lib/auth/resolve";
import { handleMcpRequest, mcpServerInfo } from "@/lib/mcp/server";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;
  void auth;

  return Response.json(await mcpServerInfo());
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  return handleMcpRequest(request, auth.userId);
}

export async function DELETE(request: Request) {
  const auth = await authorizeApiRequest(request);
  if (auth instanceof Response) return auth;

  return handleMcpRequest(request, auth.userId);
}
