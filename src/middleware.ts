import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { edgeAuth } from "@/auth.edge";
import { evaluateAuthGuard, evaluateRouteGuard } from "@/lib/demo/guard";
import { isDemoMode } from "@/lib/demo/config";
import { isAuthEnforced } from "@/lib/auth/config";

function applyGuard(request: NextRequest, result: ReturnType<typeof evaluateRouteGuard>) {
  if (result.action === "allow") return NextResponse.next();
  if (result.action === "redirect") {
    return NextResponse.redirect(new URL(result.url, request.url));
  }
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isDemoMode()) {
    return applyGuard(request, evaluateRouteGuard(pathname, request.headers.get("cookie")));
  }

  if (isAuthEnforced()) {
    const session = await edgeAuth();
    const authed = Boolean((session?.user as { id?: string } | undefined)?.id);
    return applyGuard(request, evaluateAuthGuard(pathname, authed));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
