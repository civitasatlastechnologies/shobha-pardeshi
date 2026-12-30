import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.instagram.com" },
      { protocol: "https", hostname: "**.facebook.com" },
      { protocol: "https", hostname: "maps.google.com" },
      { protocol: "https", hostname: "**.cdninstagram.com" },
    ],
  },
  async headers() {
    return [
      {
        // Apply to all public pages
        source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
        headers: [
          {
            // Allow our pages to embed Facebook and Instagram iframes,
            // Google Maps, and YouTube. The 'self' entry covers same-origin
            // iframes (e.g. admin previews).
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net https://www.googletagmanager.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http:",
              // frame-src: domains whose pages we embed in <iframe>
              "frame-src 'self' https://www.facebook.com https://web.facebook.com https://www.instagram.com https://maps.google.com https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com",
              "connect-src 'self' https:",
              "worker-src 'self' blob:",
            ].join("; "),
          },
          {
            // Prevent our own pages from being iframed by third parties
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
