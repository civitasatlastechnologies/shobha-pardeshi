"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/testimonials", key: "testimonials" },
  { href: "/journey", key: "journey" },
  { href: "/press", key: "press" },
  { href: "/contact", key: "contact" },
] as const;

export default function Header() {
  const t = useTranslations("nav");
  const tLanguage = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`glass-nav fixed left-4 right-4 top-3 z-50 rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3 transition-shadow duration-300 ${
        scrolled ? "shadow-xl shadow-saffron/20" : "shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Logo + name */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3">
          <Image
            src="https://res.cloudinary.com/bqzribzw/image/upload/v1798730405/shobha-pardeshi/shobha-logo.jpg"
            alt="Shobha Pardeshi"
            width={44}
            height={44}
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-full ring-2 ring-saffron/60 object-cover"
          />
          <span className="hidden sm:block text-sm font-semibold leading-tight text-[var(--text-primary)]">
            {t("siteName")}
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {NAV_ITEMS.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                isActive(href)
                  ? "saffron-gradient text-white font-semibold"
                  : "text-[var(--text-primary)] hover:text-saffron hover:bg-saffron/10"
              }`}
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              router.replace(pathname, {
                locale: locale === "en" ? "mr" : "en",
              })
            }
            className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 sm:px-3 text-xs font-medium text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-saffron/60 hover:text-saffron"
            aria-label={tLanguage("toggleLabel")}
          >
            {/* Abbreviated on mobile, full on sm+ */}
            <span className="sm:hidden">
              {locale === "en" ? "मरा" : "EN"}
            </span>
            <span className="hidden sm:inline">
              {locale === "en" ? tLanguage("marathi") : tLanguage("english")}
            </span>
          </button>
          <ThemeToggle />

          {/* Admin login — small discreet lock icon */}
          <Link
            href="/admin"
            className="rounded-full border border-white/20 bg-white/10 p-2 text-[var(--text-primary)] transition-colors hover:border-saffron/60 hover:text-saffron"
            aria-label="Admin login"
            title="Admin"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
            </svg>
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-full border border-white/20 bg-white/10 p-2 text-[var(--text-primary)] transition-colors hover:border-saffron/60 md:hidden"
            aria-label="Toggle menu"
          >
            <span className="block h-0.5 w-4 bg-current transition-transform" />
            <span className="mt-1 block h-0.5 w-4 bg-current" />
            <span className="mt-1 block h-0.5 w-4 bg-current transition-transform" />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav className="mt-3 flex flex-col gap-1 border-t border-white/10 pt-3 md:hidden">
          {NAV_ITEMS.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                isActive(href)
                  ? "saffron-gradient text-white font-semibold"
                  : "text-[var(--text-primary)] hover:text-saffron hover:bg-saffron/10"
              }`}
            >
              {t(key)}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
