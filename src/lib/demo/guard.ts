import { isDemoMode } from "@/lib/demo/config";
import { hasValidSessionCookie } from "@/lib/demo/session";
import { isAuthEnforced } from "@/lib/auth/config";

const PUBLIC_PATHS = ["/", "/login", "/terms", "/privacy"];
const PUBLIC_API_PREFIXES = ["/api/auth"];

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  if (PUBLIC_API_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
  return false;
}

export function isProtectedAppPath(pathname: string): boolean {
  if (pathname.startsWith("/api")) return true;
  const appPaths = ["/overview", "/map", "/timeline", "/wrap", "/import", "/settings"];
  return appPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export type GuardResult =
  | { action: "allow" }
  | { action: "redirect"; url: "/login" | "/overview" }
  | { action: "unauthorized" };

function evaluateProtectedAccess(pathname: string, authed: boolean): GuardResult {
  if (pathname.startsWith("/login") && authed) {
    return { action: "redirect", url: "/overview" };
  }

  if (isPublicPath(pathname)) return { action: "allow" };
  if (!isProtectedAppPath(pathname)) return { action: "allow" };

  if (!authed) {
    if (pathname.startsWith("/api")) return { action: "unauthorized" };
    return { action: "redirect", url: "/login" };
  }

  return { action: "allow" };
}

export function evaluateRouteGuard(
  pathname: string,
  cookieHeader: string | null | undefined,
): GuardResult {
  if (!isDemoMode()) return { action: "allow" };
  const authed = hasValidSessionCookie(cookieHeader);
  return evaluateProtectedAccess(pathname, authed);
}

export function evaluateAuthGuard(pathname: string, authed: boolean): GuardResult {
  if (!isAuthEnforced()) return { action: "allow" };
  return evaluateProtectedAccess(pathname, authed);
}

/** @deprecated Use authorizeApiRequest from @/lib/auth/resolve */
export { authorizeApiRequest } from "@/lib/auth/resolve";
