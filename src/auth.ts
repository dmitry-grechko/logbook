import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { upsertGoogleUser } from "@/lib/services/users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google" || !profile?.email) return true;
      const userId = await upsertGoogleUser({
        email: profile.email,
        displayName: profile.name ?? user.name ?? profile.email,
        googleId: account.providerAccountId,
      });
      user.id = userId;
      return true;
    },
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
