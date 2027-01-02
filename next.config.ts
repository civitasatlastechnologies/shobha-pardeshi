import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // ── Image remote patterns ──────────────────────────────────────────────────
  images: {
    qualities: [95, 100],
    remotePatterns: [
      // Cloudinary CDN — the main upload target
      { protocol: "https", hostname: "res.cloudinary.com" },
      // Social embeds
      { protocol: "https", hostname: "**.instagram.com" },
      { protocol: "https", hostname: "**.facebook.com" },
      { protocol: "https", hostname: "**.cdninstagram.com" },
      // Google Maps / APIs
      { protocol: "https", hostname: "maps.google.com" },
      { protocol: "https", hostname: "maps.googleapis.com" },
      // Any other HTTPS source (admin-pasted URLs, Vercel previews, etc.)
      { protocol: "https", hostname: "**" },
    ],
  },

  // ── CSP + security headers ────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net https://www.googletagmanager.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http:",
              "media-src * data: blob:",
              "frame-src 'self' https://www.facebook.com https://web.facebook.com https://www.instagram.com https://maps.google.com https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com",
              "connect-src 'self' https:",
              "worker-src 'self' blob:",
            ].join("; "),
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
