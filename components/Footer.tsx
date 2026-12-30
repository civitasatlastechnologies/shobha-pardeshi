import { getLocale, getTranslations } from "next-intl/server";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { getSetting } from "@/src/lib/content";

// Server component so the footer reads social/contact values from the content
// layer (database rows or fallback constants) instead of hard-coded hrefs.
const FOOTER_LINKS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/journey", key: "journey" },
  { href: "/contact", key: "contact" },
  { href: "/admin", key: "admin" },
] as const;

// Placeholder values (containing the PLACEHOLDER marker) intentionally render
// as inert '#' links until real URLs are entered in the admin settings.
function safeHref(url: string): string {
  if (!url || url.includes("PLACEHOLDER") || !/^https?:\/\//i.test(url)) return "#";
  return url;
}

function settingOrMessage(value: string, fallback: string): string {
  return value && !value.includes("PLACEHOLDER") ? value : fallback;
}

export default async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");

  const [facebook, instagram, whatsapp, address, phone, officeHours] =
    await Promise.all([
      getSetting("social.facebook", locale),
      getSetting("social.instagram", locale),
      getSetting("contact.whatsapp", locale),
      getSetting("contact.address", locale),
      getSetting("contact.phone", locale),
      getSetting("contact.officeHours", locale),
    ]);

  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const whatsappHref =
    whatsappDigits.length >= 10 && !whatsapp.includes("PLACEHOLDER")
      ? `https://wa.me/${whatsappDigits}`
      : "#";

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
              href={safeHref(facebook)}
              aria-label={t("facebook")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaFacebookF />
            </a>
            <a
              href={safeHref(instagram)}
              aria-label={t("instagram")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaInstagram />
            </a>
            <a
              href={whatsappHref}
              aria-label={t("whatsapp")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:text-saffron"
            >
              <FaWhatsapp />
            </a>
          </div>
          <p className="mt-3 text-xs text-white/60">{t("office")}</p>
          <p className="mt-1 text-xs text-white/60">
            {settingOrMessage(address, t("address"))}
          </p>
          <p className="mt-1 text-xs text-white/60">
            {settingOrMessage(phone, t("phone"))}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
            {t("about")}
          </p>
          <p className="mt-3 text-xs text-white/70">{t("affiliation")}</p>
          <p className="mt-3 text-xs text-white/70">
            {settingOrMessage(officeHours, t("officeHours"))}
          </p>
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
