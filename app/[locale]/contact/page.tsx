import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaMapMarkerAlt, FaClock, FaWhatsapp } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import ContactForm from "@/components/ContactForm";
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

  const [address, officeHours, mapEmbed, whatsappNumber] = await Promise.all([
    getSetting("contact.address", locale),
    getSetting("contact.officeHours", locale),
    getSetting("embeds.map", locale),
    getSetting("contact.whatsapp", locale),
  ]);

  const whatsappHref = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`;

  return (
    <section className="relative flex flex-1 flex-col px-4 py-16 pb-24">
      <SectionHeading
        title={t("pages.contactTitle")}
        subtitle={t("pages.contactSubtitle")}
      />

      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-3">
        <AnimatedSection>
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 text-saffron">
              <FaMapMarkerAlt />
              <h3 className="text-sm font-semibold uppercase tracking-widest">
                {t("contactPage.addressTitle")}
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              {address}
            </p>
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
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              {officeHours}
            </p>
          </GlassCard>
        </AnimatedSection>

        <AnimatedSection delay={0.1}>
          <GlassCard className="h-full">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-saffron">
              {t("contactPage.formTitle")}
            </h3>
            <p className="mt-2 mb-4 text-xs text-white/60">
              {t("contactPage.formSubtitle")}
            </p>
            <ContactForm />
          </GlassCard>
        </AnimatedSection>
      </div>

      <div className="mx-auto mt-10 w-full max-w-6xl">
        <AnimatedSection>
          <SectionHeading title={t("contactPage.mapTitle")} align="left" />
          <GlassCard>
            {isPlaceholderUrl(mapEmbed) ? (
              <div className="flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-white/60">
                {t("contactPage.mapPlaceholder")}
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <iframe
                  src={mapEmbed}
                  title={t("contactPage.mapTitle")}
                  width="100%"
                  height="400"
                  style={{border: 0}}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block w-full"
                />
              </div>
            )}
          </GlassCard>
        </AnimatedSection>
      </div>

      <a
        href={whatsappHref}
        aria-label={t("contactPage.whatsappCta")}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white shadow-lg shadow-black/30 ring-1 ring-white/30 transition-transform hover:scale-105"
      >
        <FaWhatsapp />
      </a>
    </section>
  );
}
