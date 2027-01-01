import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaExternalLinkAlt } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import FloatingBackground from "@/components/FloatingBackground";
import WorkMediaStrip from "@/components/WorkMediaStrip";
import {
  getGalleryWorks,
  getSetting,
  type Locale,
  type WorkGalleryData,
} from "@/src/lib/content";

export const dynamic = "force-dynamic";

function isPlaceholderUrl(value: string): boolean {
  return !value || value.includes("PLACEHOLDER");
}

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

function formatDate(date: Date | string | null, locale: Locale): string | null {
  if (!date) return null;
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(locale === "mr" ? "mr-IN" : "en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// Rewrite a Cloudinary URL to use auto format + quality for best performance.
function optimizeCloudinaryUrl(url: string): string {
  if (!url || !url.includes("res.cloudinary.com")) return url;
  // Insert f_auto,q_auto into the upload path if not already there
  return url.replace(
    /\/upload\/((?!f_auto|q_auto)[^/]+\/)?/,
    "/upload/f_auto,q_auto/$1",
  );
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);
  const t = await getTranslations();
  const tWorks = await getTranslations("worksGallery");

  const works = (await getGalleryWorks()).filter(
    (work) => work.visible && work.media.length > 0,
  );

  const [instagramEmbed, socialFacebook, socialInstagram, contactWhatsapp] =
    await Promise.all([
      getSetting("embeds.instagram", locale),
      getSetting("social.facebook", locale),
      getSetting("social.instagram", locale),
      getSetting("contact.whatsapp", locale),
    ]);

  const whatsappHref = `https://wa.me/${contactWhatsapp.replace(/\D/g, "")}`;
  const isMr = locale === "mr";

  return (
    <>
      {/* Page heading */}
      <section className="bjp-bg relative overflow-hidden px-4 pt-16 pb-8">
        <FloatingBackground />
        <div className="relative z-10">
          <SectionHeading
            title={t("pages.galleryTitle")}
            subtitle={t("pages.gallerySubtitle")}
          />
        </div>
      </section>

      {/* ── Serial works flow: one full-screen presentation per work ── */}
      {works.length === 0 ? (
        <section className="bjp-bg relative flex min-h-[60vh] items-center justify-center px-4 py-16">
          <FloatingBackground />
          <div className="glass-card relative z-10 max-w-xl text-center text-sm text-[var(--text-secondary)]">
            {tWorks("empty")}
          </div>
        </section>
      ) : (
        works.map((work: WorkGalleryData, index: number) => {
          const dateLabel = formatDate(work.date, locale);
          const caption =
            (isMr ? work.captionMr ?? work.captionEn : work.captionEn ?? work.captionMr) ?? null;
          const description = (
            isMr ? work.descriptionMr ?? work.descriptionEn : work.descriptionEn ?? work.descriptionMr
          )?.trim();
          const media = work.media
            .filter((item) => !isPlaceholderUrl(item.url))
            .map((item) => ({
              id: item.id,
              type: item.type,
              url: item.type === "PHOTO" ? optimizeCloudinaryUrl(item.url) : item.url,
              captionEn: item.captionEn,
              captionMr: item.captionMr,
            }));

          return (
            <section
              key={work.id}
              id={`work-${work.id}`}
              className="bjp-bg relative flex min-h-[calc(100vh-8rem)] snap-start flex-col items-center justify-center overflow-hidden px-4 py-16"
            >
              <FloatingBackground />

              <AnimatedSection className="relative z-10 w-full max-w-5xl">
                {/* Work header block */}
                <div className="mb-8 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                    {isMr ? `काम ${index + 1}` : `Work ${index + 1}`}
                  </p>

                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span aria-hidden className="h-px w-12 bg-gradient-to-r from-transparent to-saffron/60" />
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-saffron" />
                    <span aria-hidden className="h-px w-12 bg-gradient-to-l from-transparent to-saffron/60" />
                  </div>

                  <h2 className="mt-4 text-3xl font-bold tracking-tight text-saffron sm:text-4xl">
                    {isMr ? work.titleMr : work.titleEn}
                  </h2>

                  {dateLabel && (
                    <p className="mt-2 text-sm font-medium uppercase tracking-[0.2em] text-gold">
                      🗓 {dateLabel}
                    </p>
                  )}

                  {caption && (
                    <p className="mx-auto mt-3 max-w-2xl text-base italic text-[var(--text-secondary)]">
                      {caption}
                    </p>
                  )}

                  {description && (
                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                      {description}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-center gap-2">
                    <span className="rounded-full border border-saffron/30 bg-saffron/10 px-3 py-1 text-xs font-semibold text-saffron">
                      {isMr
                        ? `${media.length} मीडिया`
                        : `${media.length} ${media.length === 1 ? "media item" : "media items"}`}
                    </span>
                  </div>

                  <div aria-hidden className="mx-auto mt-5 h-0.5 w-24 rounded-full bg-gradient-to-r from-saffron via-gold to-bjpgreen" />
                </div>

                {/* Instagram-style media strip */}
                {media.length > 0 && (
                  <WorkMediaStrip
                    media={media}
                    locale={locale}
                    swipeHint={tWorks("swipeHint")}
                    priority={index === 0}
                  />
                )}
              </AnimatedSection>
            </section>
          );
        })
      )}

      {/* ── Instagram ── */}
      <section className="bjp-bg relative overflow-hidden px-4 py-16">
        <FloatingBackground />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <AnimatedSection>
            <GlassCard>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="overflow-hidden rounded-full ring-2 ring-gold/60 shadow-lg" style={{ width: 52, height: 52 }}>
                    <Image
                      src="https://res.cloudinary.com/bqzribzw/image/upload/v1798730405/shobha-pardeshi/shobha-logo.jpg"
                      alt="Shobha Pardeshi"
                      width={52}
                      height={52}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-base text-[var(--text-primary)]">@shobha_pardeshi</p>
                    <p className="text-xs text-[var(--text-secondary)]">instagram.com/shobha_pardeshi</p>
                  </div>
                </div>
                <a
                  href="https://www.instagram.com/shobha_pardeshi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888] px-5 py-2 text-sm font-semibold text-white shadow transition-opacity hover:opacity-90"
                >
                  <FaInstagram />
                  {isMr ? "फॉलो करा" : "Follow on Instagram"}
                  <FaExternalLinkAlt className="text-[10px]" />
                </a>
              </div>

              {isPlaceholderUrl(instagramEmbed) ? (
                <div className="flex h-64 w-full items-center justify-center rounded-lg border border-dashed border-gold/20 bg-gold/5 text-center text-sm text-[var(--text-secondary)]">
                  {t("gallerySections.embedPlaceholder")}
                </div>
              ) : (
                <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-gold/20 shadow-lg">
                  <iframe
                    src="https://www.instagram.com/shobha_pardeshi/embed/"
                    width="100%"
                    height="480"
                    frameBorder="0"
                    scrolling="no"
                    title="Shobha Pardeshi – Instagram"
                    loading="lazy"
                    className="block w-full"
                  />
                </div>
              )}

              <p className="mt-3 rounded-lg border border-gold/20 bg-gold/5 px-3 py-2 text-xs text-[var(--text-secondary)]">
                {isMr
                  ? "Instagram embed काही ब्राउझर्समध्ये कार्य करत नाही. थेट प्रोफाइल पाहण्यासाठी वरील बटण वापरा."
                  : "Instagram embeds may not load in browsers with strict cookie settings. Use the button above to view her profile directly."}
              </p>
            </GlassCard>
          </AnimatedSection>

          {/* ── Social quick-links bar ── */}
          <AnimatedSection>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={isPlaceholderUrl(socialFacebook) ? "https://www.facebook.com/shoba.pardeshi" : socialFacebook}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-[#1877F2]"
              >
                <FaFacebookF className="text-[#1877F2]" />
                {t("gallerySections.openFacebook")}
              </a>
              <a
                href={isPlaceholderUrl(socialInstagram) ? "https://www.instagram.com/shobha_pardeshi/" : socialInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-pink-400"
              >
                <FaInstagram className="text-pink-400" />
                {t("gallerySections.openInstagram")}
              </a>
              <a
                href={whatsappHref}
                className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-bjpgreen"
              >
                <FaWhatsapp className="text-bjpgreen" />
                {t("gallerySections.openWhatsApp")}
              </a>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  );
}
