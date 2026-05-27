/** Client-side hint that real Google sign-in is available. */
export function isAuthConfiguredClient(): boolean {
  return process.env.NEXT_PUBLIC_AUTH_ENABLED === "true";
}
