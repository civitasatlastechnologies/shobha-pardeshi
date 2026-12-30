import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import StatsBar from "@/components/StatsBar";
import {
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
  ]);

  const works = (await getWorks()).filter((work) => work.visible);
  const testimonials = (await getTestimonials()).filter(
    (testimonial) => testimonial.visible,
  );

  return (
    <>
      {/* ── Hero ── */}
      <section className="bjp-bg relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-20 min-h-screen">
        {/* Geometric decorative circles */}
        <span
          aria-hidden
          className="geo-circle border-saffron"
          style={{ width: 400, height: 400, top: "-100px", right: "-100px" }}
        />
        <span
          aria-hidden
          className="geo-circle border-bjpgreen"
          style={{ width: 300, height: 300, bottom: "-80px", left: "-80px" }}
        />

        <div
          aria-hidden
          className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-saffron/10 blur-3xl"
        />

        <AnimatedSection className="relative z-10 w-full max-w-4xl">
          <GlassCard className="text-center">
            <div
              className="mx-auto mb-6 overflow-hidden rounded-full ring-4 ring-saffron shadow-xl shadow-saffron/30"
              style={{ width: 140, height: 140 }}
            >
              <Image
                src="/hero-photo.jpg"
                alt="Shobha Sunil Pardeshi"
                width={140}
                height={140}
                className="h-full w-full object-cover"
                priority
              />
            </div>

            {/* Marathi name first (larger), English below (smaller muted) */}
            <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              {heroNameMr}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-primary)]/50">
              {heroNameEn}
            </p>

            {/* Marathi title first */}
            <p className="mt-3 text-xl font-medium text-saffron">
              {heroTitleMr}
            </p>
            <p className="text-xs text-[var(--text-primary)]/50">{heroTitleEn}</p>

            {/* Marathi party name first */}
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-bjpgreen">
              {heroPartyMr}
            </p>
            <p className="text-xs uppercase tracking-[0.15em] text-[var(--text-primary)]/50">
              {heroPartyEn}
            </p>

            {/* BJP tricolor bar */}
            <div
              aria-hidden
              className="mt-6 flex h-2 w-full overflow-hidden rounded-full"
            >
              <span className="h-full flex-1 bg-saffron" />
              <span className="h-full flex-1 bg-white" />
              <span className="h-full flex-1 bg-bjpgreen" />
            </div>

            <p className="mt-6 text-lg text-[var(--text-secondary)]">
              {t("home.heroTagline")}
            </p>

            {/* CTA buttons */}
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
            </div>
          </GlassCard>
        </AnimatedSection>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bjp-bg relative px-4 pb-16 pt-8">
        <div className="mx-auto max-w-6xl">
          <AnimatedSection delay={0.1}>
            <StatsBar
              items={[
                { label: t("stats.ward"), value: statsWard },
                { label: t("stats.yearElected"), value: statsYearElected },
                {
                  label: t("stats.worksCompleted"),
                  value: statsWorksCompleted,
                },
              ]}
            />
          </AnimatedSection>
        </div>
      </section>

      {/* ── Works ── */}
      <section id="works" className="relative bg-saffron/5 px-4 pb-16 pt-8">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={t("works.title")}
            subtitle={t("works.subtitle")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work, index) => (
              <AnimatedSection key={work.id} delay={index * 0.05}>
                <div className="glass-card relative overflow-hidden border-l-4 border-saffron hover:-translate-y-1 transition-transform h-full">
                  <span
                    aria-hidden
                    className="saffron-gradient absolute inset-x-0 top-0 h-1"
                  />
                  {isPlaceholderUrl(work.imageUrl) ? null : (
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

      {/* ── Testimonials ── */}
      <section className="relative bg-bjpgreen/5 px-4 pb-20 pt-8">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={t("testimonials.title")}
            subtitle={t("testimonials.subtitle")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <AnimatedSection key={testimonial.id} delay={index * 0.05}>
                <GlassCard className="h-full">
                  <span className="text-5xl font-serif leading-none text-saffron/60 select-none">
                    &ldquo;
                  </span>
                  <p className="mt-1 text-sm italic leading-relaxed text-[var(--text-secondary)]">
                    {locale === "mr"
                      ? testimonial.quoteMr
                      : testimonial.quoteEn}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-saffron">
                    {locale === "mr"
                      ? testimonial.nameMr
                      : testimonial.nameEn}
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
