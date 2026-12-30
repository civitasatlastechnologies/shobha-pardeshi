import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDb } from "@/src/lib/db";
import { authConfig } from "./auth.config";

// Full NextAuth instance for the Node runtime (API routes, admin layout,
// server actions, upload route). The Credentials provider only resolves users
// from PostgreSQL when DATABASE_URL is configured; otherwise authorize()
// returns null so sign-in simply fails and the site keeps rendering fallback
// content.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;

        const db = getDb();
        if (!db) return null;

        try {
          const user = await db.user.findUnique({ where: { email } });
          if (!user) return null;
          const valid = await bcrypt.compare(password, user.passwordHash);
          if (!valid) return null;
          return { id: user.id, email: user.email, role: user.role };
        } catch {
          return null;
        }
      },
    }),
  ],
});
