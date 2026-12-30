import { PrismaClient } from "@prisma/client";

let cachedClient: PrismaClient | null = null;

/**
 * Returns a Prisma client only when DATABASE_URL is configured, and null
 * otherwise so callers (content layer, API routes, admin actions) can degrade
 * gracefully instead of attempting a database connection.
 */
export function getDb(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  if (!cachedClient) cachedClient = new PrismaClient();
  return cachedClient;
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
