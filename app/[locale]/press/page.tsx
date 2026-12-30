import { setRequestLocale } from "next-intl/server";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "@/i18n/navigation";
import { getPressReleases, type Locale } from "@/src/lib/content";

export const dynamic = "force-dynamic";

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

export default async function PressPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);

  const pressReleases = (await getPressReleases()).filter((p) => p.visible);

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <SectionHeading
        title={locale === "mr" ? "प्रेस प्रकाशने" : "Press Releases"}
        subtitle={
          locale === "mr"
            ? "महत्त्वाच्या घोषणा आणि प्रभागातील अपडेट्स."
            : "Important announcements and latest updates from the ward."
        }
      />

      <div className="mx-auto w-full max-w-6xl">
        {pressReleases.length === 0 ? (
          <AnimatedSection>
            <GlassCard className="text-center text-[var(--text-secondary)]">
              {locale === "mr"
                ? "प्रेस प्रकाशने लवकरच येतील."
                : "Press releases coming soon."}
            </GlassCard>
          </AnimatedSection>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pressReleases.map((pr, index) => (
              <AnimatedSection key={pr.id} delay={index * 0.05}>
                <GlassCard className="border-l-4 border-saffron hover:-translate-y-1 transition-transform h-full flex flex-col">
                  <p className="text-xs text-saffron font-medium mb-2">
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
                  <h3 className="font-bold text-[var(--text-primary)] line-clamp-2">
                    {locale === "mr" ? pr.titleMr : pr.titleEn}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2 flex-1">
                    {locale === "mr" ? pr.summaryMr : pr.summaryEn}
                  </p>
                  <div className="mt-4">
                    <Link
                      href={`/press/${pr.id}`}
                      className="rounded-full border border-saffron px-4 py-1.5 text-sm text-saffron hover:bg-saffron hover:text-white transition-colors"
                    >
                      {locale === "mr" ? "अधिक वाचा" : "Read more"}
                    </Link>
                  </div>
                </GlassCard>
              </AnimatedSection>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
