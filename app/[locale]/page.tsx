import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import StatsBar from "@/components/StatsBar";
import { Link } from "@/i18n/navigation";
import {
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

  const works = (await getWorks()).filter((work) => work.visible);
  const testimonials = (await getTestimonials()).filter(
    (testimonial) => testimonial.visible,
  );
  const pressReleases = (await getPressReleases())
    .filter((p) => p.visible)
    .slice(0, 3);

  const whatsappGroupHref = whatsappGroup.includes("PLACEHOLDER")
    ? "#"
    : whatsappGroup;

  return (
    <>
      {/* ── Hero ── */}
      <section className="bjp-bg relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-20 min-h-screen">
        {/* Large saffron circle top-right — BJP dominant color */}
        <span
          aria-hidden
          className="geo-circle border-saffron"
          style={{ width: 500, height: 500, top: "-150px", right: "-150px", opacity: 0.18 }}
        />
        {/* Smaller saffron ring mid-left */}
        <span
          aria-hidden
          className="geo-circle border-saffron"
          style={{ width: 200, height: 200, top: "30%", left: "-60px", opacity: 0.10 }}
        />
        {/* Green accent circle bottom-left — 30% feel */}
        <span
          aria-hidden
          className="geo-circle border-bjpgreen"
          style={{ width: 280, height: 280, bottom: "-80px", left: "-80px", opacity: 0.12 }}
        />
        {/* Saffron hexagon top-left */}
        <div aria-hidden className="geo-hex bg-saffron" style={{width:220, height:220, top:'-40px', left:'-40px'}} />
        {/* Green diamond bottom-right */}
        <div aria-hidden className="geo-diamond bg-bjpgreen" style={{width:180, height:180, bottom:'-30px', right:'5%'}} />

        {/* Saffron glow blob behind card */}
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron/8 blur-3xl pointer-events-none"
        />

        <AnimatedSection className="relative z-10 w-full max-w-4xl">
          <GlassCard className="text-center">
            {/* Animated glow ring behind photo */}
            <div
              aria-hidden
              className="hero-glow absolute left-1/2 -translate-x-1/2"
              style={{
                width: 220,
                height: 220,
                top: 'calc(20px)',
                background: 'radial-gradient(circle, rgba(255,107,0,0.3) 0%, transparent 70%)',
              }}
            />
            <div
              className="mx-auto mb-6 overflow-hidden rounded-full ring-4 ring-saffron shadow-2xl"
              style={{ width: 180, height: 180 }}
            >
              <Image
                src="/hero-photo.jpg"
                alt="Shobha Sunil Pardeshi"
                width={180}
                height={180}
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

            {/* BJP tricolor bar — 70% saffron, 30% green */}
            <div
              aria-hidden
              className="mt-6 flex h-2 w-full overflow-hidden rounded-full"
            >
              <span className="h-full bg-saffron" style={{ width: "70%" }} />
              <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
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
              {whatsappGroupHref !== "#" && (
                <a
                  href={whatsappGroupHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full border-2 border-bjpgreen bg-bjpgreen/10 px-6 py-3 font-semibold text-bjpgreen shadow transition-colors hover:bg-bjpgreen hover:text-white"
                >
                  <FaWhatsapp />
                  {locale === "mr"
                    ? "व्हॉट्सअ‍ॅप ग्रुपमध्ये सामील व्हा"
                    : "Join WhatsApp Group"}
                </a>
              )}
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
      <section id="works" className="relative section-saffron px-4 pb-16 pt-8">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={t("works.title")}
            subtitle={t("works.subtitle")}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work, index) => (
              <AnimatedSection key={work.id} delay={index * 0.05}>
                <div className="glass-card card-hover relative overflow-hidden border-l-4 border-saffron h-full">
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

      {/* ── Press Releases ── */}
      <section className="relative section-saffron px-4 pb-16 pt-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <SectionHeading
              title={
                locale === "mr"
                  ? "प्रेस प्रकाशने"
                  : "Press Releases & Updates"
              }
              subtitle={
                locale === "mr"
                  ? "महत्त्वाच्या घोषणा आणि अपडेट्स"
                  : "Important announcements and latest updates from the ward."
              }
            />
            <Link
              href="/press"
              className="shrink-0 rounded-full border border-saffron px-4 py-1.5 text-sm text-saffron hover:bg-saffron hover:text-white transition-all"
            >
              {locale === "mr" ? "सर्व पहा" : "View All"}
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pressReleases.map((pr, index) => (
              <AnimatedSection key={pr.id} delay={index * 0.05}>
                <Link
                  href={`/press/${pr.id}`}
                  className="glass-card border-l-4 border-bjpgreen hover:-translate-y-1 transition-transform h-full flex flex-col block"
                >
                  <p className="text-xs text-bjpgreen font-medium mb-2">
                    {pr.publishedAt instanceof Date
                      ? pr.publishedAt.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : new Date(pr.publishedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                  </p>
                  <h3 className="font-semibold text-[var(--text-primary)] line-clamp-2">
                    {locale === "mr" ? pr.titleMr : pr.titleEn}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2 flex-1">
                    {locale === "mr" ? pr.summaryMr : pr.summaryEn}
                  </p>
                  <span className="mt-3 text-xs text-saffron font-medium">
                    {locale === "mr" ? "अधिक वाचा →" : "Read more →"}
                  </span>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="relative section-green px-4 pb-20 pt-8">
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
