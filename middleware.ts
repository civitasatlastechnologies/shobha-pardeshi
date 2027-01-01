import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { getSessionFromRequest } from "@/src/lib/custom-auth";

const intlMiddleware = createIntlMiddleware(routing);

function withoutLocale(pathname: string): string {
  const match = /^\/(?:en|mr)(\/.*)?$/.exec(pathname);
  return match ? (match[1] ?? "/") : pathname;
}

function detectLocale(pathname: string): string {
  return pathname.startsWith("/mr") ? "mr" : routing.defaultLocale;
}

function isAdminPage(pathname: string): boolean {
  const p = withoutLocale(pathname);
  return p === "/admin" || p.startsWith("/admin/");
}

function isLoginPage(pathname: string): boolean {
  const p = withoutLocale(pathname);
  return p === "/admin/login" || p.startsWith("/admin/login");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── API routes: never touch with intl middleware ──────────────────────────
  if (pathname.startsWith("/api/")) {
    // Protect admin API routes (except login/logout which are public)
    if (
      pathname.startsWith("/api/admin/") &&
      !pathname.startsWith("/api/admin/login") &&
      !pathname.startsWith("/api/admin/logout")
    ) {
      const session = await getSessionFromRequest(request);
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }
    return NextResponse.next();
  }

  // ── Admin pages: guard with session check ─────────────────────────────────
  if (isAdminPage(pathname)) {
    // Admin pages always render with the fixed dark palette: mark the request
    // so the locale layout can set html class "dark" on the server (no flash).
    request.headers.set("x-admin-theme", "dark");
    if (isLoginPage(pathname)) {
      // Already logged in? redirect to dashboard
      const session = await getSessionFromRequest(request);
      if (session) {
        const locale = detectLocale(pathname);
        return NextResponse.redirect(new URL(`/${locale}/admin`, request.nextUrl));
      }
      // Not logged in — allow through (run intl for locale prefix handling)
      return intlMiddleware(request);
    }

    // Protected admin page
    const session = await getSessionFromRequest(request);
    if (!session) {
      const locale = detectLocale(pathname);
      return NextResponse.redirect(new URL(`/${locale}/admin/login`, request.nextUrl));
    }
    return intlMiddleware(request);
  }

  // ── Everything else: normal intl routing ─────────────────────────────────
  return intlMiddleware(request);
}

export const config = {
  // Match all pages + API admin routes, skip Next internals and static files
  matcher: [
    "/((?!_next|_vercel|.*\\..*).*)",
    "/api/admin/:path*",
  ],
};
