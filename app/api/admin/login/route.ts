import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { setAdminSession, type AdminUser } from "@/src/lib/custom-auth";
import { getDb } from "@/src/lib/db";
import { checkRateLimit, resetRateLimit } from "@/src/lib/rate-limit";

/**
 * Validates admin credentials against the User table (bcrypt hashes only).
 * Returns null on unknown user, wrong password or missing database — the
 * caller reports a single generic "invalid credentials" error so logins never
 * reveal which usernames exist.
 */
async function validateCredentials(
  username: string,
  password: string,
): Promise<AdminUser | null> {
  const db = getDb();
  if (!db) return null;

  const normalised = username.trim().toLowerCase();
  if (!normalised) return null;

  try {
    const user = await db.user.findUnique({ where: { username: normalised } });
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;
    return { username: normalised, role: user.role === "SUPER" ? "SUPER" : "ADMIN" };
  } catch {
    return null;
  }
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "127.0.0.1"
  );
}

export async function POST(req: NextRequest) {
  const ip = getIp(req);
  const rl = checkRateLimit(ip);

  if (!rl.allowed) {
    const mins = Math.ceil((rl.lockedUntilMs - Date.now()) / 60000);
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${mins} minute${mins !== 1 ? "s" : ""}.`, code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(mins * 60) } },
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";

  const user = await validateCredentials(username, password);

  if (!user) {
    checkRateLimit(ip); // count the failure
    return NextResponse.json(
      { error: "Invalid username or password.", code: "INVALID_CREDENTIALS", remaining: rl.remaining - 1 },
      { status: 401 },
    );
  }

  // Success — set cookie and reset rate limit
  try {
    await setAdminSession(user);
  } catch {
    return NextResponse.json(
      { error: "Login is unavailable: ADMIN_JWT_SECRET is not configured.", code: "SERVER_CONFIG" },
      { status: 500 },
    );
  }
  resetRateLimit(ip);

  return NextResponse.json({ ok: true, username: user.username, role: user.role });
}
