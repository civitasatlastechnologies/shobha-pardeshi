import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import StatsBar from "@/components/StatsBar";
import FloatingBackground from "@/components/FloatingBackground";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import HomePressReleases from "@/components/HomePressReleases";
import { Link } from "@/i18n/navigation";
import {
  getFeaturedWorks,
  getPressReleases,
  getSetting,
  getTestimonials,
  getWorks,
  type Locale,
} from "@/src/lib/content";

export const dynamic = "force-dynamic";

function isPlaceholderUrl(value: string | null): boolean {
  return !value || value.includes("PLACEHOLDER");
}

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);
  const t = await getTranslations();

  const [
    heroNameEn,
    heroNameMr,
    heroTitleEn,
    heroTitleMr,
    heroPartyEn,
    heroPartyMr,
    statsWard,
    statsYearElected,
    statsWorksCompleted,
    whatsappGroup,
  ] = await Promise.all([
    getSetting("hero.name", "en"),
    getSetting("hero.name", "mr"),
    getSetting("hero.title", "en"),
    getSetting("hero.title", "mr"),
    getSetting("hero.party", "en"),
    getSetting("hero.party", "mr"),
    getSetting("stats.ward", locale),
    getSetting("stats.yearElected", locale),
    getSetting("stats.worksCompleted", locale),
    getSetting("social.whatsappGroup", locale),
  ]);

  const works = (await getWorks()).filter((w) => w.visible);
  const testimonials = (await getTestimonials()).filter((t) => t.visible);
  const pressReleases = (await getPressReleases()).filter((p) => p.visible).slice(0, 4);
  const featuredWorks = await getFeaturedWorks();
  const featuredItems = featuredWorks
    .flatMap((work) =>
      work.media.map((media) => ({
        id: media.id,
        type: media.type,
        url: media.url,
        captionEn: media.captionEn ?? work.captionEn,
        captionMr: media.captionMr ?? work.captionMr,
      })),
    )
    .filter((item) => item.url && !item.url.includes("PLACEHOLDER"));

  const whatsappGroupHref = whatsappGroup.includes("PLACEHOLDER") ? "#" : whatsappGroup;

  return (
    <>

      {/* ══════════════════════════════════════════
          HERO — featured media carousel sits directly
          below the header, inside the hero section
          ══════════════════════════════════════════ */}
      <section
        className={`bjp-bg relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 min-h-[90vh] ${
          featuredItems.length > 0 ? "pt-28 pb-16" : "py-20"
        }`}
      >
        <FloatingBackground />

        {/* Deep glow behind card */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: "rgba(255,107,0,0.06)" }}
        />

        {featuredItems.length > 0 && (
          <div className="relative z-10 mx-auto mb-10 w-full max-w-6xl">
            <div className="mb-3 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-saffron">
                {locale === "mr" ? "निवडक फोटो व व्हिडिओ" : "Featured Gallery"}
              </p>
            </div>
            <FeaturedCarousel items={featuredItems} locale={locale} />
          </div>
        )}

        <AnimatedSection className="relative z-10 w-full max-w-4xl">
          <GlassCard className="text-center">
            {/* Animated glow behind photo */}
            <div
              aria-hidden
              className="hero-glow absolute left-1/2 -translate-x-1/2"
              style={{
                width: 220, height: 220, top: "20px",
                background: "radial-gradient(circle, rgba(255,107,0,0.28) 0%, transparent 70%)",
              }}
            />

            <div
              className="relative mx-auto mb-6 overflow-hidden rounded-full ring-4 ring-saffron shadow-2xl"
              style={{ width: 180, height: 180 }}
            >
              <Image
                src="https://res.cloudinary.com/bqzribzw/image/upload/v1798730406/shobha-pardeshi/hero-photo.jpg"
                alt="Shobha Sunil Pardeshi"
                width={180}
                height={180}
                className="h-full w-full object-cover"
                priority
              />
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              {heroNameMr}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-primary)]/50">{heroNameEn}</p>

            <p className="mt-3 text-xl font-medium text-saffron">{heroTitleMr}</p>
            <p className="text-xs text-[var(--text-primary)]/50">{heroTitleEn}</p>

            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-bjpgreen">
              {heroPartyMr}
            </p>
            <p className="text-xs uppercase tracking-[0.15em] text-[var(--text-primary)]/50">
              {heroPartyEn}
            </p>

            {/* BJP tri-color bar */}
            <div aria-hidden className="mt-6 flex h-2 w-full overflow-hidden rounded-full">
              <span className="h-full bg-saffron" style={{ width: "70%" }} />
              <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
            </div>

            <p className="mt-6 text-lg text-[var(--text-secondary)]">
              {t("home.heroTagline")}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href="#works"
                className="saffron-gradient rounded-full px-8 py-3 font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
              >
                {locale === "mr" ? "माझ्या कामाबद्दल जाणून घ्या" : "View My Work"}
              </a>
              <Link
                href="/contact"
                className="green-gradient rounded-full px-8 py-3 font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
              >
                {locale === "mr" ? "संपर्क करा" : "Contact Me"}
              </Link>
              {whatsappGroupHref !== "#" && (
                <a
                  href={whatsappGroupHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full border-2 border-bjpgreen bg-bjpgreen/10 px-6 py-3 font-semibold text-bjpgreen shadow transition-colors hover:bg-bjpgreen hover:text-white"
                >
                  <FaWhatsapp />
                  {locale === "mr" ? "व्हॉट्सअ‍ॅप ग्रुपमध्ये सामील व्हा" : "Join WhatsApp Group"}
                </a>
              )}
            </div>
          </GlassCard>
        </AnimatedSection>
      </section>

      {/* ══════════════════════════════════════════
          STATS
          ══════════════════════════════════════════ */}
      <section className="bjp-bg relative px-4 pb-16 pt-8">
        <div className="mx-auto max-w-6xl">
          <AnimatedSection delay={0.1}>
            <StatsBar
              items={[
                { label: t("stats.ward"), value: statsWard },
                { label: t("stats.yearElected"), value: statsYearElected },
                { label: t("stats.worksCompleted"), value: statsWorksCompleted },
              ]}
            />
          </AnimatedSection>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PRESS RELEASES
          ══════════════════════════════════════════ */}
      <section className="bjp-bg relative overflow-hidden">
        <FloatingBackground />
        <div className="relative z-10">
          <HomePressReleases items={pressReleases} locale={locale} />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WORKS
          ══════════════════════════════════════════ */}
      <section id="works" className="bjp-bg relative overflow-hidden px-4 pb-16 pt-8">
        <FloatingBackground />
        <div className="relative z-10 mx-auto max-w-6xl">
          <SectionHeading title={t("works.title")} subtitle={t("works.subtitle")} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work, index) => (
              <AnimatedSection key={work.id} delay={index * 0.05}>
                <div className="glass-card card-hover relative overflow-hidden h-full border-l-4 border-saffron">
                  <span aria-hidden className="saffron-gradient absolute inset-x-0 top-0 h-1" />
                  {!isPlaceholderUrl(work.imageUrl) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={work.imageUrl as string}
                      alt={locale === "mr" ? work.titleMr : work.titleEn}
                      className="mb-4 aspect-video w-full rounded-xl object-cover"
                    />
                  )}
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {locale === "mr" ? work.titleMr : work.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {locale === "mr" ? work.descriptionMr : work.descriptionEn}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          TESTIMONIALS
          ══════════════════════════════════════════ */}
      <section className="bjp-bg relative overflow-hidden px-4 pb-20 pt-8">
        <FloatingBackground />
        <div className="relative z-10 mx-auto max-w-6xl">
          <SectionHeading title={t("testimonials.title")} subtitle={t("testimonials.subtitle")} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <AnimatedSection key={testimonial.id} delay={index * 0.05}>
                <GlassCard className="h-full">
                  <span className="text-5xl font-serif leading-none text-saffron/60 select-none">&ldquo;</span>
                  <p className="mt-1 text-sm italic leading-relaxed text-[var(--text-secondary)]">
                    {locale === "mr" ? testimonial.quoteMr : testimonial.quoteEn}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-saffron">
                    {locale === "mr" ? testimonial.nameMr : testimonial.nameEn}
                  </p>
                </GlassCard>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
