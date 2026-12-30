"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/journey", key: "journey" },
  { href: "/press", key: "press" },
  { href: "/contact", key: "contact" },
  { href: "/admin", key: "admin" },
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
      className={`glass-nav fixed left-4 right-4 top-3 z-50 rounded-2xl px-5 py-3 transition-shadow duration-300 ${
        scrolled ? "shadow-xl shadow-saffron/20" : "shadow-sm"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Logo + name */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/shobha-logo.jpg"
            alt="Shobha Pardeshi"
            width={40}
            height={40}
            className="h-10 w-auto rounded-full ring-2 ring-saffron/60 object-cover"
          />
          <span className="text-sm font-semibold leading-tight text-[var(--text-primary)]">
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
                  ? "saffron-gradient text-white"
                  : "text-[var(--text-primary)] hover:bg-saffron/10"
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
            className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-saffron/60 hover:text-saffron"
            aria-label={tLanguage("toggleLabel")}
          >
            {locale === "en" ? tLanguage("marathi") : tLanguage("english")}
          </button>
          <ThemeToggle />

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
                  ? "saffron-gradient text-white"
                  : "text-[var(--text-primary)] hover:bg-saffron/10"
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
