import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  secret:
    process.env.NEXTAUTH_SECRET ??
    process.env.AUTH_SECRET ??
    "development-only-placeholder-secret",
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  // Declare username here so NextAuth v5 doesn't strip it from credentials
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "ADMIN";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string | undefined) ?? "";
        session.user.role = (token.role as string | undefined) ?? "ADMIN";
      }
      return session;
    },
    authorized({ auth }) {
      // Used by middleware — just check session exists
      return !!auth;
    },
  },
} satisfies NextAuthConfig;
