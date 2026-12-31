/**
 * Custom JWT-based admin authentication.
 * Completely replaces NextAuth Credentials provider.
 *
 * Cookie: admin_session (httpOnly, secure, sameSite=lax, 8h expiry)
 * JWT signed with ADMIN_JWT_SECRET using HS256 via jose.
 */

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const COOKIE_NAME = "admin_session";
const EXPIRY_HOURS = 8;

export interface AdminUser {
  username: string;
  role: "ADMIN" | "SUPER";
}

// ── Static admin list (no DB needed) ────────────────────────────────────────
// username → { password, role }
export const STATIC_ADMINS: Record<string, { password: string; role: "ADMIN" | "SUPER" }> = {
  sushant:  { password: "Sushant@2025",     role: "ADMIN" },
  om:       { password: "Om@Ward13",         role: "SUPER" },
  tanmay1:  { password: "Tanmay1#BJP",       role: "ADMIN" },
  tanmay2:  { password: "Tanmay2#BJP",       role: "ADMIN" },
  shobha:   { password: "Shobha@Pardeshi1",  role: "SUPER" },
};

// ── JWT helpers ──────────────────────────────────────────────────────────────
function getSecret(): Uint8Array {
  const raw = process.env.ADMIN_JWT_SECRET ?? "fallback-dev-secret-change-in-prod";
  return new TextEncoder().encode(raw);
}

export async function signAdminToken(user: AdminUser): Promise<string> {
  return new SignJWT({ username: user.username, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${EXPIRY_HOURS}h`)
    .setAudience("admin-panel")
    .setIssuer("shobha-pardeshi")
    .sign(getSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      audience: "admin-panel",
      issuer: "shobha-pardeshi",
    });
    if (typeof payload.username !== "string" || typeof payload.role !== "string") return null;
    return { username: payload.username, role: payload.role as "ADMIN" | "SUPER" };
  } catch {
    return null;
  }
}

// ── Credential validation ────────────────────────────────────────────────────
export function validateCredentials(
  username: string,
  password: string,
): AdminUser | null {
  const normalised = username.trim().toLowerCase();
  const admin = STATIC_ADMINS[normalised];
  if (!admin) return null;
  if (admin.password !== password.trim()) return null;
  return { username: normalised, role: admin.role };
}

// ── Server-side session helpers (use in server components / route handlers) ──

/** Read and verify the session cookie. Returns null if missing/invalid/expired. */
export async function getAdminSession(): Promise<AdminUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyAdminToken(token);
  } catch {
    return null;
  }
}

/** Set the session cookie after successful login. */
export async function setAdminSession(user: AdminUser): Promise<void> {
  const token = await signAdminToken(user);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: EXPIRY_HOURS * 60 * 60,
  });
}

/** Clear the session cookie on logout. */
export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, maxAge: 0, path: "/" });
}

// ── Edge-compatible session check (use in middleware) ────────────────────────
export async function getSessionFromRequest(req: NextRequest): Promise<AdminUser | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
