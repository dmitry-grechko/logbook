import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

/** Edge-safe auth helper for middleware (no database imports). */
export const { auth: edgeAuth } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as { id?: string }).id = token.sub;
      }
      return session;
    },
  },
});
