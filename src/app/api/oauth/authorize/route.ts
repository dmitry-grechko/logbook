import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const redirectUri = url.searchParams.get("redirect_uri") ?? "/";
  const state = url.searchParams.get("state") ?? crypto.randomUUID();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("oauth", "mcp");
  loginUrl.searchParams.set("state", state);
  loginUrl.searchParams.set("redirect_uri", redirectUri);

  return NextResponse.redirect(loginUrl);
}
