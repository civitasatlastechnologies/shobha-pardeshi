import { PrismaClient } from "@prisma/client";

// Global singleton — avoids "too many connections" in dev hot-reloads and
// reuses the connection across Vercel serverless warm invocations.
declare global {
  var __prismaClient: PrismaClient | undefined;
}

let cachedClient: PrismaClient | null = null;

/**
 * Returns a Prisma client when DATABASE_URL is a non-empty string, null
 * otherwise. All callers (content layer, API routes, admin actions) check for
 * null and fall back to static content gracefully — no 500s on missing DB.
 *
 * Neon: scales to zero after 5 min idle, resumes in ~300ms on first request.
 * Add ?connection_limit=5&pool_timeout=10 to DATABASE_URL under heavy load.
 */
export function getDb(): PrismaClient | null {
  const url = process.env.DATABASE_URL;
  // Treat blank, whitespace-only, or obviously invalid URLs as "not configured"
  if (!url || url.trim() === "" || url.trim() === "undefined") return null;

  if (cachedClient) return cachedClient;

  try {
    const client =
      process.env.NODE_ENV === "development"
        ? (global.__prismaClient ??
           (global.__prismaClient = new PrismaClient({ log: ["warn", "error"] })))
        : new PrismaClient({ log: ["error"] });

    cachedClient = client;
    return cachedClient;
  } catch {
    return null;
  }
}

/**
 * Returns the Prisma client or throws. Use only on write paths where a live
 * database is strictly required (seed, admin actions, contact submission).
 */
export function prisma(): PrismaClient {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured.");
  return db;
}
