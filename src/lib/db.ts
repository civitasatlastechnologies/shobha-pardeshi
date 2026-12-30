import { PrismaClient } from "@prisma/client";

// Global singleton to avoid "too many connections" in development hot-reloads.
declare global {
  var __prismaClient: PrismaClient | undefined;
}

let cachedClient: PrismaClient | null = null;

/**
 * Returns a Prisma client only when DATABASE_URL is configured, and null
 * otherwise so callers (content layer, API routes, admin actions) can degrade
 * gracefully instead of attempting a database connection.
 */
export function getDb(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  if (cachedClient) return cachedClient;
  try {
    if (process.env.NODE_ENV === "development") {
      if (!global.__prismaClient) {
        global.__prismaClient = new PrismaClient();
      }
      cachedClient = global.__prismaClient;
    } else {
      cachedClient = new PrismaClient();
    }
    return cachedClient;
  } catch {
    return null;
  }
}

/**
 * Returns the Prisma client or throws a clear error when the database is not
 * configured. Use for write paths (seed, admin mutations, contact submissions)
 * that genuinely require a live database.
 */
export function prisma(): PrismaClient {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  return db;
}
