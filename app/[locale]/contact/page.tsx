import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaMapMarkerAlt, FaClock, FaWhatsapp } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import { getSetting, type Locale } from "@/src/lib/content";

export const dynamic = "force-dynamic";

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

function isPlaceholderUrl(value: string): boolean {
  return !value || value.includes("PLACEHOLDER");
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);
  const t = await getTranslations();

  const [address, officeHours, mapEmbed, whatsappNumber, whatsappGroup] = await Promise.all([
    getSetting("contact.address", locale),
    getSetting("contact.officeHours", locale),
    getSetting("embeds.map", locale),
    getSetting("contact.whatsapp", locale),
    getSetting("social.whatsappGroup", locale),
  ]);

  const whatsappHref = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`;
  const whatsappGroupHref = whatsappGroup.includes("PLACEHOLDER") ? "#" : whatsappGroup;

  const whatsappCtaHref =
    locale === "mr"
      ? `https://wa.me/917775950957?text=नमस्कार%20शोभाताई%2C%20मला%20तुमच्याशी%20बोलायचे%20आहे.`
      : `https://wa.me/917775950957?text=Hello%20Shobhatai%2C%20I%20would%20like%20to%20get%20in%20touch.`;

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16 pb-24">
      <SectionHeading
        title={t("pages.contactTitle")}
        subtitle={t("pages.contactSubtitle")}
      />

      {/* Address + Office Hours — 2 col on md+ */}
      <div className="mx-auto grid w-full max-w-6xl gap-6 md:grid-cols-2">
        <AnimatedSection>
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 text-saffron">
              <FaMapMarkerAlt />
              <h3 className="text-sm font-semibold uppercase tracking-widest">
                {t("contactPage.addressTitle")}
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
              {address}
            </p>
            <a
              href="https://maps.app.goo.gl/8ikrGv8pztz4uAiPA"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-medium text-saffron hover:underline"
            >
              {locale === "mr" ? "Google Maps वर पहा" : "View on Google Maps"} →
            </a>
          </GlassCard>
        </AnimatedSection>

        <AnimatedSection delay={0.05}>
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 text-saffron">
              <FaClock />
              <h3 className="text-sm font-semibold uppercase tracking-widest">
                {t("contactPage.officeHoursTitle")}
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
              {officeHours}
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]/70">
              {locale === "mr" ? "रविवार बंद" : "Closed on Sundays"}
            </p>
          </GlassCard>
        </AnimatedSection>
      </div>

      {/* WhatsApp CTA — full width */}
      <div className="mx-auto mt-6 w-full max-w-6xl">
        <AnimatedSection delay={0.08}>
          <GlassCard className="border-l-4 border-bjpgreen">
            <div className="flex flex-col items-center gap-5 text-center sm:items-start sm:text-left">
              <FaWhatsapp className="text-5xl text-bjpgreen" />
              <div>
                <h3 className="text-2xl font-bold text-[var(--text-primary)]">
                  {locale === "mr" ? "संपर्क करा" : "Get in Touch"}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {locale === "mr"
                    ? "व्हॉट्सअ‍ॅप वर थेट संदेश पाठवा"
                    : "Send a direct message on WhatsApp"}
                </p>
                <p className="mt-3 text-2xl font-bold text-saffron">
                  +91 77759 50957
                </p>
              </div>
              <a
                href={whatsappCtaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="green-gradient rounded-2xl px-8 py-4 text-lg font-bold text-white w-full flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
              >
                <FaWhatsapp className="text-2xl" />
                {locale === "mr"
                  ? "व्हॉट्सअ‍ॅप वर संदेश पाठवा"
                  : "Message on WhatsApp"}
              </a>
            </div>
          </GlassCard>
        </AnimatedSection>
      </div>

      {/* WhatsApp Group */}
      <div className="mx-auto mt-6 w-full max-w-6xl">
        <AnimatedSection delay={0.1}>
          <GlassCard className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                {locale === "mr"
                  ? "व्हॉट्सअ‍ॅप ग्रुपमध्ये सामील व्हा"
                  : "Join the WhatsApp Group"}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {locale === "mr"
                  ? "प्रभागातील अपडेट्स, घोषणा आणि महत्त्वाच्या बातम्या थेट आपल्या फोनवर मिळवा."
                  : "Get ward updates, announcements and important news directly on your phone."}
              </p>
            </div>
            {whatsappGroupHref !== "#" && (
              <a
                href={whatsappGroupHref}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 flex items-center gap-2 green-gradient rounded-full px-6 py-3 font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
              >
                <FaWhatsapp />
                {locale === "mr" ? "सामील व्हा" : "Join Group"}
              </a>
            )}
          </GlassCard>
        </AnimatedSection>
      </div>

      {/* Map */}
      <div className="mx-auto mt-10 w-full max-w-6xl">
        <AnimatedSection>
          <SectionHeading title={t("contactPage.mapTitle")} align="left" />
          <GlassCard>
            {isPlaceholderUrl(mapEmbed) ? (
              <div className="flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-[var(--text-secondary)]">
                {t("contactPage.mapPlaceholder")}
              </div>
            ) : (
              <iframe
                src={mapEmbed}
                title={t("contactPage.mapTitle")}
                width="100%"
                height="500"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block w-full rounded-2xl"
              />
            )}
          </GlassCard>
        </AnimatedSection>
      </div>

      {/* Floating WhatsApp button */}
      <a
        href={whatsappHref}
        aria-label={t("contactPage.whatsappCta")}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-bjpgreen text-2xl text-white shadow-lg shadow-black/30 ring-1 ring-white/30 transition-transform hover:scale-105"
      >
        <FaWhatsapp />
      </a>
    </section>
  );
}
