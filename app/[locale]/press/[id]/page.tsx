import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import AnimatedSection from "@/components/AnimatedSection";
import FloatingBackground from "@/components/FloatingBackground";
import { Link } from "@/i18n/navigation";
import { getPressReleases, type Locale } from "@/src/lib/content";

export const dynamic = "force-dynamic";

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

export default async function PressDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);

  const all = await getPressReleases();
  const pr = all.find((item) => item.id === id && item.visible);
  if (!pr) notFound();

  const publishedDate =
    pr.publishedAt instanceof Date ? pr.publishedAt : new Date(pr.publishedAt);

  const sourceUrl = (pr as typeof pr & { sourceUrl?: string | null }).sourceUrl;
  const hasImage = pr.imageUrl && !pr.imageUrl.includes("PLACEHOLDER");

  return (
    <section className="bjp-bg relative flex flex-1 flex-col overflow-hidden px-4 py-16">
      <FloatingBackground />

      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <AnimatedSection>
          {/* Back button */}
          <div className="mb-8">
            <Link
              href="/press"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2 text-sm font-medium text-gold hover:bg-gold/10 transition-colors"
            >
              ← {locale === "mr" ? "प्रेस प्रकाशनांकडे परत" : "Back to Press Releases"}
            </Link>
          </div>

          {/* Full-width header image */}
          {hasImage && (
            <div className="mb-8 overflow-hidden rounded-2xl ring-1 ring-gold/30 shadow-gold-glow">
              <Image
                src={pr.imageUrl as string}
                alt={locale === "mr" ? pr.titleMr : pr.titleEn}
                width={900}
                height={506}
                className="w-full object-cover"
                priority
              />
            </div>
          )}

          {/* Glass card with content */}
          <div
            className="glass-card"
            style={{ borderTop: "2px solid rgba(201,168,76,0.5)" }}
          >
            {/* Meta badges */}
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 text-xs font-semibold text-gold ring-1 ring-gold/30">
                📅{" "}
                {publishedDate.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {sourceUrl && (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-bjpgreen/10 px-3 py-1 text-xs font-semibold text-bjpgreen ring-1 ring-bjpgreen/30 hover:bg-bjpgreen hover:text-white transition-colors"
                >
                  🔗 {locale === "mr" ? "स्रोत पाहा" : "View Source"}
                </a>
              )}
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
              {locale === "mr" ? pr.titleMr : pr.titleEn}
            </h1>

            {/* Summary with gold left border */}
            <p className="mt-5 border-l-4 border-gold/60 pl-4 text-base italic text-[var(--text-secondary)]">
              {locale === "mr" ? pr.summaryMr : pr.summaryEn}
            </p>

            {/* Divider */}
            <div className="my-6 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

            {/* Full content */}
            <div className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
              {locale === "mr" ? pr.contentMr : pr.contentEn}
            </div>

            {/* Source link at bottom */}
            {sourceUrl && (
              <div className="mt-8 border-t border-gold/20 pt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                  {locale === "mr" ? "मूळ स्रोत" : "Original Source"}
                </p>
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-5 py-2 text-sm font-semibold text-gold hover:bg-gold hover:text-[#0a0f2e] transition-colors"
                >
                  🔗 {locale === "mr" ? "येथे संपूर्ण बातमी वाचा" : "Read Full Article"}
                  <span aria-hidden>↗</span>
                </a>
              </div>
            )}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
