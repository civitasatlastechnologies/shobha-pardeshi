import type { NextAuthConfig } from "next-auth";

// Edge-safe NextAuth configuration shared by the middleware. It deliberately
// avoids importing Prisma or bcryptjs so it can run in the edge runtime; the
// full Credentials provider lives in src/auth.ts (Node runtime only).
export const authConfig = {
  trustHost: true,
  // Fallback keeps builds and local development from crashing when the secret
  // is unset; production must always set NEXTAUTH_SECRET (see .env.example).
  secret:
    process.env.NEXTAUTH_SECRET ??
    process.env.AUTH_SECRET ??
    "development-only-placeholder-secret",
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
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
  },
} satisfies NextAuthConfig;
