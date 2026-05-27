/** True when Google OAuth credentials are configured (production auth). */
export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.AUTH_SECRET);
}

/** Auth enforced on routes when demo mode is off and Google OAuth is configured. */
export function isAuthEnforced(): boolean {
  return isAuthConfigured() && process.env.LOGBOOK_DEMO !== "true";
}
