/**
 * In-memory rate limiter for the admin login endpoint.
 * Tracks failed attempts per IP. After 5 failures within 15 min,
 * the IP is locked out for 30 minutes.
 *
 * Works in both Node runtime (API routes) and Edge (middleware).
 * On Vercel serverless, each function instance has its own store —
 * this is intentional: even partial rate-limiting is better than none.
 */

interface Attempt {
  count: number;
  firstAt: number;
  lockedUntil: number;
}

const store = new Map<string, Attempt>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;   // 15 minutes
const LOCKOUT_MS = 30 * 60 * 1000;  // 30 minutes

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  lockedUntilMs: number;   // 0 if not locked
  resetMs: number;
}

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const existing = store.get(ip);

  // Locked out?
  if (existing && existing.lockedUntil > now) {
    return { allowed: false, remaining: 0, lockedUntilMs: existing.lockedUntil, resetMs: existing.lockedUntil };
  }

  // Window expired — reset
  if (existing && now - existing.firstAt > WINDOW_MS) {
    store.delete(ip);
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, lockedUntilMs: 0, resetMs: now + WINDOW_MS };
  }

  const count = existing ? existing.count + 1 : 1;
  const firstAt = existing ? existing.firstAt : now;

  if (count >= MAX_ATTEMPTS) {
    const lockedUntil = now + LOCKOUT_MS;
    store.set(ip, { count, firstAt, lockedUntil });
    return { allowed: false, remaining: 0, lockedUntilMs: lockedUntil, resetMs: lockedUntil };
  }

  store.set(ip, { count, firstAt, lockedUntil: 0 });
  return { allowed: true, remaining: MAX_ATTEMPTS - count, lockedUntilMs: 0, resetMs: firstAt + WINDOW_MS };
}

export function resetRateLimit(ip: string): void {
  store.delete(ip);
}

/** Prune stale entries to prevent unbounded memory growth. Call periodically. */
export function pruneRateLimitStore(): void {
  const now = Date.now();
  for (const [ip, entry] of store.entries()) {
    if (entry.lockedUntil > 0 && entry.lockedUntil < now) {
      store.delete(ip);
    } else if (now - entry.firstAt > WINDOW_MS * 2) {
      store.delete(ip);
    }
  }
}
