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
/**
 * Appends Prisma connection-pool tuning params to the DATABASE_URL without
 * clobbering any params already present (Neon pooled URLs carry their own
 * query string). Larger pool + longer timeouts survive Neon cold starts and
 * the connection resets (Windows error 10054) seen in local dev.
 */
function tunedUrl(url: string): string {
  const [base, existingQuery = ""] = url.split("?");
  const params = new URLSearchParams(existingQuery);
  // Sensible defaults; an explicit value already in the URL wins.
  if (!params.has("connection_limit")) params.set("connection_limit", "10");
  if (!params.has("pool_timeout")) params.set("pool_timeout", "30");
  if (!params.has("connect_timeout")) params.set("connect_timeout", "20");
  if (!params.has("socket_timeout")) params.set("socket_timeout", "30");
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function getDb(): PrismaClient | null {
  const url = process.env.DATABASE_URL;
  // Treat blank, whitespace-only, or obviously invalid URLs as "not configured"
  if (!url || url.trim() === "" || url.trim() === "undefined") return null;

  if (cachedClient) return cachedClient;

  try {
    const client =
      process.env.NODE_ENV === "development"
        ? (global.__prismaClient ??
           (global.__prismaClient = new PrismaClient({
             log: ["warn", "error"],
             datasources: { db: { url: tunedUrl(url) } },
           })))
        : new PrismaClient({
            log: ["error"],
            datasources: { db: { url: tunedUrl(url) } },
          });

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
