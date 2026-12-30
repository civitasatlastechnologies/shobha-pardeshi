import { NextResponse, type NextRequest } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import NextAuth from "next-auth";
import { authConfig } from "@/src/auth.config";
import { routing } from "@/i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);
// Edge-safe NextAuth instance built from the shared config (no Prisma here).
const { auth } = NextAuth(authConfig);

// Strips the optional /en or /mr prefix so admin detection is prefix-agnostic.
function withoutLocale(pathname: string): string {
  const match = /^\/(?:en|mr)(\/.*)?$/.exec(pathname);
  return match ? match[1] ?? "/" : pathname;
}

function detectLocale(pathname: string): string {
  return pathname.startsWith("/mr") ? "mr" : routing.defaultLocale;
}

function isAdminPage(pathname: string): boolean {
  const path = withoutLocale(pathname);
  return path === "/admin" || path.startsWith("/admin/");
}

function isAdminLoginPage(pathname: string): boolean {
  const path = withoutLocale(pathname);
  return path === "/admin/login" || path.startsWith("/admin/login/");
}

export default auth((request) => {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;

  // Admin API routes: JSON 401 instead of a redirect, and never handed to the
  // next-intl middleware (which only deals with page routes).
  if (pathname.startsWith("/api/admin")) {
    if (!request.auth) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (
    isAdminPage(pathname) &&
    !isAdminLoginPage(pathname) &&
    !request.auth
  ) {
    const locale = detectLocale(pathname);
    return NextResponse.redirect(new URL(`/${locale}/admin/login`, nextUrl));
  }

  return intlMiddleware(request as NextRequest);
});

export const config = {
  // Match every page pathname except Next.js internals and files with an
  // extension, plus the admin API routes that need auth enforcement.
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
    "/api/admin/:path*",
  ],
};
