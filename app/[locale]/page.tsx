import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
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

  const [heroName, heroTitle, heroParty, statsWard, statsYearElected, statsWorksCompleted] =
    await Promise.all([
      getSetting("hero.name", locale),
      getSetting("hero.title", locale),
      getSetting("hero.party", locale),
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
      <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-20">
        <div
          aria-hidden
          className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-saffron/20 blur-3xl"
        />

        <AnimatedSection className="relative w-full max-w-3xl">
          <GlassCard className="text-center">
            <div className="mx-auto mb-6 overflow-hidden rounded-full ring-4 ring-saffron/60 shadow-lg" style={{width: 96, height: 96}}>
              <Image
                src="/hero-photo.jpg"
                alt="Shobha Sunil Pardeshi"
                width={96}
                height={96}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {heroName}
            </h1>
            <p className="mt-3 text-lg font-medium text-saffron">{heroTitle}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
              {heroParty}
            </p>

            {/* BJP tricolor gradient bar */}
            <div
              aria-hidden
              className="mt-6 flex h-1.5 w-full overflow-hidden rounded-full"
            >
              <span className="h-full flex-1 bg-saffron" />
              <span className="h-full flex-1 bg-white" />
              <span className="h-full flex-1 bg-green-600" />
            </div>

            <p className="mt-6 text-white/80">{t("home.heroTagline")}</p>
          </GlassCard>
        </AnimatedSection>
      </section>

      <section className="px-4 pb-16">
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

      <section className="px-4 pb-16">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={t("works.title")}
            subtitle={t("works.subtitle")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work, index) => (
              <AnimatedSection key={work.id} delay={index * 0.05}>
                <GlassCard className="h-full">
                  {isPlaceholderUrl(work.imageUrl) ? null : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={work.imageUrl as string}
                      alt={locale === "mr" ? work.titleMr : work.titleEn}
                      className="mb-4 aspect-video w-full rounded-xl object-cover"
                    />
                  )}
                  <h3 className="text-lg font-semibold text-white">
                    {locale === "mr" ? work.titleMr : work.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">
                    {locale === "mr" ? work.descriptionMr : work.descriptionEn}
                  </p>
                </GlassCard>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={t("testimonials.title")}
            subtitle={t("testimonials.subtitle")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <AnimatedSection key={testimonial.id} delay={index * 0.05}>
                <GlassCard className="h-full">
                  <p className="text-sm italic leading-relaxed text-white/85">
                    “{locale === "mr" ? testimonial.quoteMr : testimonial.quoteEn}”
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
