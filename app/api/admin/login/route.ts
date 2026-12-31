import { NextRequest, NextResponse } from "next/server";
import { validateCredentials, setAdminSession } from "@/src/lib/custom-auth";
import { checkRateLimit, resetRateLimit } from "@/src/lib/rate-limit";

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

  const user = validateCredentials(username, password);

  if (!user) {
    checkRateLimit(ip); // count the failure
    return NextResponse.json(
      { error: "Invalid username or password.", code: "INVALID_CREDENTIALS", remaining: rl.remaining - 1 },
      { status: 401 },
    );
  }

  // Success — set cookie and reset rate limit
  await setAdminSession(user);
  resetRateLimit(ip);

  return NextResponse.json({ ok: true, username: user.username, role: user.role });
}
