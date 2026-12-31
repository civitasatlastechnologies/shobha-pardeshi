import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDb } from "@/src/lib/db";
import { authConfig } from "./auth.config";

// NextAuth v5 Credentials provider — uses "email" as the field key
// because NextAuth v5 fully supports that field name without any
// sanitization. The login UI shows it as "Username" but submits
// it in the `email` slot. No DB needed for local dev — env vars work.

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email:    { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        // Log what we actually receive in dev to help diagnose
        if (process.env.NODE_ENV === "development") {
          console.log("[auth] authorize called, email field:", credentials?.email, "password present:", !!credentials?.password);
        }

        const username =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string"
            ? credentials.password
            : "";

        if (!username || !password) {
          console.log("[auth] empty username or password, returning null");
          return null;
        }

        // ── No DB → use env-var credentials ──────────────────────────────
        const db = getDb();
        if (!db) {
          const envUser = (process.env.ADMIN_USERNAME ?? "admin").trim().toLowerCase();
          const envPass = (process.env.ADMIN_PASSWORD ?? "ChangeMe#2025").trim();

          console.log("[auth] no DB, comparing:", { username, envUser, match: username === envUser && password === envPass });

          if (username === envUser && password === envPass) {
            return { id: "admin", name: "Admin", email: "admin@admin.local", role: "ADMIN" };
          }
          return null;
        }

        // ── DB available → look up by username or email ───────────────────
        try {
          const user = await db.user.findFirst({
            where: {
              OR: [
                { username },
                { email: username },
              ],
            },
          });

          console.log("[auth] DB user found:", !!user);
          if (!user) return null;

          const valid = await bcrypt.compare(password, user.passwordHash);
          console.log("[auth] password valid:", valid);
          if (!valid) return null;

          return {
            id: user.id,
            name: user.username,
            email: user.email ?? `${user.username}@admin.local`,
            role: user.role,
          };
        } catch (err) {
          console.error("[auth] DB error:", err);
          return null;
        }
      },
    }),
  ],
});
