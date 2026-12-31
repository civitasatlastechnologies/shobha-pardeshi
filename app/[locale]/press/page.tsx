import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import AnimatedSection from "@/components/AnimatedSection";
import SectionHeading from "@/components/SectionHeading";
import FloatingBackground from "@/components/FloatingBackground";
import { Link } from "@/i18n/navigation";
import { getPressReleases, type Locale } from "@/src/lib/content";

export const dynamic = "force-dynamic";

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

function hasImage(url?: string | null): url is string {
  return !!url && !url.includes("PLACEHOLDER");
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
  const isMr = locale === "mr";

  return (
    <section className="bjp-bg relative flex flex-1 flex-col overflow-hidden px-4 py-16">
      <FloatingBackground />

      <div className="relative z-10">
        <SectionHeading
          title={isMr ? "प्रेस प्रकाशने" : "Press Releases"}
          subtitle={
            isMr
              ? "महत्त्वाच्या घोषणा आणि प्रभागातील अपडेट्स."
              : "Important announcements and latest updates from the ward."
          }
        />

        <div className="mx-auto w-full max-w-6xl">
          {pressReleases.length === 0 ? (
            <AnimatedSection>
              <div className="glass-card text-center text-[var(--text-secondary)]">
                {isMr
                  ? "प्रेस प्रकाशने लवकरच येतील."
                  : "Press releases coming soon."}
              </div>
            </AnimatedSection>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pressReleases.map((pr, index) => (
                <AnimatedSection key={pr.id} delay={index * 0.05}>
                  <Link
                    href={`/press/${pr.id}`}
                    className="glass-card card-hover flex flex-col h-full group block"
                    style={{ borderTop: "2px solid rgba(201,168,76,0.4)" }}
                  >
                    {/* Cover image */}
                    {hasImage(pr.imageUrl) && (
                      <div className="relative -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-xl" style={{ height: 160 }}>
                        <Image
                          src={pr.imageUrl}
                          alt={isMr ? pr.titleMr : pr.titleEn}
                          fill
                          className="object-cover transition-transform group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, 350px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0a0f2e]/70" />
                      </div>
                    )}

                    <p className="text-xs text-gold/80 font-medium mb-2">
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
                    <h3 className="font-bold text-[var(--text-primary)] line-clamp-2 group-hover:text-gold transition-colors">
                      {isMr ? pr.titleMr : pr.titleEn}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2 flex-1">
                      {isMr ? pr.summaryMr : pr.summaryEn}
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center rounded-full border border-gold/40 px-4 py-1.5 text-sm text-gold group-hover:bg-gold/10 transition-colors">
                        {isMr ? "अधिक वाचा" : "Read more"} →
                      </span>
                    </div>
                  </Link>
                </AnimatedSection>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
