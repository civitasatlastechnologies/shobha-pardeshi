import { getLocale, getTranslations } from "next-intl/server";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { Link } from "@/i18n/navigation";
import { getSetting } from "@/src/lib/content";

const FOOTER_LINKS = [
  { href: "/", key: "home" },
  { href: "/gallery", key: "gallery" },
  { href: "/testimonials", key: "testimonials" },
  { href: "/journey", key: "journey" },
  { href: "/press", key: "press" },
  { href: "/contact", key: "contact" },
] as const;

function safeHref(url: string): string {
  if (!url || url.includes("PLACEHOLDER") || !/^https?:\/\//i.test(url))
    return "#";
  return url;
}

function settingOrMessage(value: string, fallback: string): string {
  return value && !value.includes("PLACEHOLDER") ? value : fallback;
}

export default async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");

  const [facebook, instagram, whatsapp, address, phone, officeHours, whatsappGroup] =
    await Promise.all([
      getSetting("social.facebook", locale),
      getSetting("social.instagram", locale),
      getSetting("contact.whatsapp", locale),
      getSetting("contact.address", locale),
      getSetting("contact.phone", locale),
      getSetting("contact.officeHours", locale),
      getSetting("social.whatsappGroup", locale),
    ]);

  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const whatsappHref =
    whatsappDigits.length >= 10 && !whatsapp.includes("PLACEHOLDER")
      ? `https://wa.me/${whatsappDigits}`
      : "#";

  const whatsappGroupHref = whatsappGroup.includes("PLACEHOLDER") ? "#" : whatsappGroup;

  return (
    <footer className="bg-navy text-white" style={{ borderTop: "1px solid rgba(201,168,76,0.2)" }}>
      {/* Gold gradient top bar */}
      <div
        className="h-1 w-full"
        style={{ background: "linear-gradient(90deg, #c9a84c 0%, #f0d080 50%, #c9a84c 100%)" }}
        aria-hidden
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        {/* Quick Links */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            {t("quickLinks")}
          </p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {FOOTER_LINKS.map(({ href, key }) => (
              <li key={key}>
                <Link href={href} className="hover:text-gold transition-colors">
                  {tNav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Connect & Contact */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            {t("connect")}
          </p>
          <div className="mt-3 flex gap-3">
            <a
              href={safeHref(facebook)}
              aria-label={t("facebook")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:bg-[#1877F2]/30 hover:text-[#1877F2]"
            >
              <FaFacebookF />
            </a>
            <a
              href={safeHref(instagram)}
              aria-label={t("instagram")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:bg-pink-500/30 hover:text-pink-400"
            >
              <FaInstagram />
            </a>
            <a
              href={whatsappHref}
              aria-label={t("whatsapp")}
              className="rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/20 transition-colors hover:bg-bjpgreen/30 hover:text-bjpgreen"
            >
              <FaWhatsapp />
            </a>
          </div>
          {whatsappGroupHref !== "#" && (
            <a
              href={whatsappGroupHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-bjpgreen/20 px-4 py-2 text-xs font-semibold text-bjpgreen ring-1 ring-bjpgreen/40 transition-colors hover:bg-bjpgreen hover:text-white"
            >
              <FaWhatsapp />
              {locale === "en"
                ? "Join WhatsApp Group"
                : "व्हॉट्सअ‍ॅप ग्रुपमध्ये सामील व्हा"}
            </a>
          )}
          <p className="mt-3 text-xs text-white/60">{t("office")}</p>
          <p className="mt-1 text-xs text-white/60">
            {settingOrMessage(address, t("address"))}
          </p>
          <p className="mt-1 text-xs text-white/60">
            {settingOrMessage(phone, t("phone"))}
          </p>
        </div>

        {/* About */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            {t("about")}
          </p>
          <p className="mt-3 text-xs text-white/70">{t("affiliation")}</p>

          {/* Roles */}
          <ul className="mt-3 space-y-1.5">
            {(t.raw("roles") as string[]).map((role: string, i: number) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-white/70">
                <span className="mt-0.5 text-gold shrink-0">▸</span>
                {role}
              </li>
            ))}
          </ul>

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
        <Link
          href="/admin"
          className="mt-2 inline-block text-white/20 hover:text-white/50 transition-colors text-xs"
          aria-label="Admin login"
        >
          🔒
        </Link>
      </div>
    </footer>
  );
}
