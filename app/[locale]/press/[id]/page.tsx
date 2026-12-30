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
    pr.publishedAt instanceof Date
      ? pr.publishedAt
      : new Date(pr.publishedAt);

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <div className="mx-auto w-full max-w-3xl">
        <AnimatedSection>
          <div className="mb-6">
            <Link
              href="/press"
              className="text-sm text-saffron hover:underline"
            >
              ← {locale === "mr" ? "प्रेस प्रकाशनांकडे परत" : "Back to Press Releases"}
            </Link>
          </div>

          <GlassCard>
            <p className="text-xs font-medium text-saffron mb-3">
              {publishedDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>

            <h1 className="text-3xl font-bold text-[var(--text-primary)] leading-snug">
              {locale === "mr" ? pr.titleMr : pr.titleEn}
            </h1>

            <p className="mt-4 text-base text-[var(--text-secondary)] italic border-l-4 border-saffron pl-4">
              {locale === "mr" ? pr.summaryMr : pr.summaryEn}
            </p>

            {pr.imageUrl && !pr.imageUrl.includes("PLACEHOLDER") && (
              <div className="mt-6 overflow-hidden rounded-2xl">
                <Image
                  src={pr.imageUrl}
                  alt={locale === "mr" ? pr.titleMr : pr.titleEn}
                  width={800}
                  height={450}
                  className="w-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
              {locale === "mr" ? pr.contentMr : pr.contentEn}
            </div>
          </GlassCard>
        </AnimatedSection>
      </div>
    </section>
  );
}
