"use client";

import { useTranslations } from "next-intl";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";

const FOOTER_LINKS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/journey", key: "journey" },
  { href: "/contact", key: "contact" },
  { href: "/admin", key: "admin" },
] as const;

export default function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");

  return (
    <footer className="border-t border-white/10 bg-navy/80 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
            {t("quickLinks")}
          </p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {FOOTER_LINKS.map(({ href, key }) => (
              <li key={key}>
                <Link href={href} className="hover:text-saffron">
                  {tNav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
            {t("connect")}
          </p>
          <div className="mt-3 flex gap-3">
            <a
              href="#PLACEHOLDER"
              aria-label={t("facebook")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaFacebookF />
            </a>
            <a
              href="#PLACEHOLDER"
              aria-label={t("instagram")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaInstagram />
            </a>
            <a
              href="#PLACEHOLDER"
              aria-label={t("whatsapp")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaWhatsapp />
            </a>
          </div>
          <p className="mt-3 text-xs text-white/60">{t("office")}</p>
          <p className="mt-1 text-xs text-white/60">{t("address")}</p>
          <p className="mt-1 text-xs text-white/60">{t("phone")}</p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
            {t("about")}
          </p>
          <p className="mt-3 text-xs text-white/70">{t("affiliation")}</p>
          <p className="mt-3 text-xs text-white/70">{t("officeHours")}</p>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/70">
        <p>{t("copyright")}</p>
        <p className="mt-1 font-medium text-white">
          {t("credit")} — {t("affiliationNote")}
        </p>
      </div>
    </footer>
  );
}
