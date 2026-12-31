import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Image from "next/image";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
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
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <div className="mx-auto w-full max-w-3xl">
        <AnimatedSection>
          {/* Back link */}
          <div className="mb-6">
            <Link
              href="/press"
              className="inline-flex items-center gap-1 rounded-full border border-saffron/40 px-4 py-1.5 text-sm text-saffron hover:bg-saffron hover:text-white transition-colors"
            >
              ← {locale === "mr" ? "प्रेस प्रकाशनांकडे परत" : "Back to Press Releases"}
            </Link>
          </div>

          <GlassCard>
            {/* Date badge */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron/10 px-3 py-1 text-xs font-semibold text-saffron ring-1 ring-saffron/30">
                📅 {publishedDate.toLocaleDateString("en-IN", {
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

            {/* Summary */}
            <p className="mt-4 border-l-4 border-saffron pl-4 text-base italic text-[var(--text-secondary)]">
              {locale === "mr" ? pr.summaryMr : pr.summaryEn}
            </p>

            {/* Image */}
            {hasImage && (
              <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-saffron/20">
                <Image
                  src={pr.imageUrl as string}
                  alt={locale === "mr" ? pr.titleMr : pr.titleEn}
                  width={800}
                  height={450}
                  className="w-full object-cover"
                />
              </div>
            )}

            {/* Full content */}
            <div className="mt-6 text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
              {locale === "mr" ? pr.contentMr : pr.contentEn}
            </div>

            {/* Source link at bottom too */}
            {sourceUrl && (
              <div className="mt-8 border-t border-[var(--glass-border)] pt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                  {locale === "mr" ? "मूळ स्रोत" : "Original Source"}
                </p>
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-bjpgreen/50 bg-bjpgreen/10 px-5 py-2 text-sm font-semibold text-bjpgreen hover:bg-bjpgreen hover:text-white transition-colors"
                >
                  🔗 {locale === "mr" ? "येथे संपूर्ण बातमी वाचा" : "Read Full Article"}
                  <span aria-hidden>↗</span>
                </a>
              </div>
            )}
          </GlassCard>
        </AnimatedSection>
      </div>
    </section>
  );
}
