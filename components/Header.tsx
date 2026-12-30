"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const NAV_ITEMS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/journey", key: "journey" },
  { href: "/contact", key: "contact" },
  { href: "/admin", key: "admin" },
] as const;

export default function Header() {
  const t = useTranslations("nav");
  const tLanguage = useTranslations("language");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="glass-nav sticky top-0 z-50 border-b border-white/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/shobha-logo.jpg"
            alt="Shobha Pardeshi"
            width={48}
            height={48}
            className="h-12 w-auto object-contain rounded-full ring-1 ring-saffron/60"
          />
          <span className="text-sm font-semibold leading-tight text-white">
            {t("siteName")}
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {NAV_ITEMS.map(({ href, key }) => (
            <Link
              key={key}
              href={href}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                isActive(href)
                  ? "bg-saffron/20 text-saffron"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() =>
            router.replace(pathname, { locale: locale === "en" ? "mr" : "en" })
          }
          className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-saffron/60 hover:text-saffron"
          aria-label={tLanguage("toggleLabel")}
        >
          {locale === "en" ? tLanguage("marathi") : tLanguage("english")}
        </button>
      </div>
    </header>
  );
}
