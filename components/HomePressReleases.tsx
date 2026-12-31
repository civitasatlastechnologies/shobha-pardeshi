import Image from "next/image";
import { Link } from "@/i18n/navigation";

export type PressItem = {
  id: string;
  titleEn: string;
  titleMr: string;
  summaryEn: string;
  summaryMr: string;
  imageUrl?: string | null;
  publishedAt: Date | string;
};

type Props = {
  items: PressItem[];
  locale: string;
};

function formatDate(date: Date | string): string {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function hasImage(url?: string | null): url is string {
  return !!url && !url.includes("PLACEHOLDER");
}

export default function HomePressReleases({ items, locale }: Props) {
  if (items.length === 0) return null;
  const isMr = locale === "mr";

  return (
    <section className="relative px-4 pb-16 pt-8">
      <div className="mx-auto max-w-6xl">

        {/* Section header */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-saffron">
              {isMr ? "ताज्या बातम्या" : "Latest News"}
            </p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {isMr ? "प्रेस प्रकाशने" : "Press Releases"}
            </h2>
          </div>
          <Link
            href="/press"
            className="shrink-0 rounded-full border border-saffron/50 px-5 py-2 text-sm font-medium text-saffron hover:bg-saffron/10 transition-colors"
          >
            {isMr ? "सर्व पहा →" : "View All →"}
          </Link>
        </div>

        {/* Cards — 2-column grid */}
        <div className="grid gap-5 sm:grid-cols-2">
          {items.map((pr) => (
            <Link
              key={pr.id}
              href={`/press/${pr.id}`}
              className="glass-card card-hover flex gap-4 group"
              style={{
                borderLeft: "3px solid rgba(255,107,0,0.6)",
                borderTop: "1px solid rgba(255,107,0,0.15)",
              }}
            >
              {/* Thumbnail */}
              {hasImage(pr.imageUrl) && (
                <div
                  className="relative shrink-0 overflow-hidden rounded-lg"
                  style={{ width: 96, height: 72 }}
                >
                  <Image
                    src={pr.imageUrl}
                    alt={isMr ? pr.titleMr : pr.titleEn}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                    sizes="96px"
                  />
                </div>
              )}

              {/* Text */}
              <div className="flex min-w-0 flex-col justify-between">
                <div>
                  <p className="mb-1 text-xs font-medium text-saffron/80">
                    {formatDate(pr.publishedAt)}
                  </p>
                  <h3 className="font-semibold text-[var(--text-primary)] line-clamp-2 leading-snug group-hover:text-saffron transition-colors">
                    {isMr ? pr.titleMr : pr.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {isMr ? pr.summaryMr : pr.summaryEn}
                  </p>
                </div>
                <span className="mt-2 text-xs font-medium text-saffron/70 group-hover:text-saffron transition-colors">
                  {isMr ? "अधिक वाचा →" : "Read more →"}
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
