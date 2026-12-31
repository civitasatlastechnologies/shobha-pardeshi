import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaExternalLinkAlt } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import SmartImage from "@/components/SmartImage";
import {
  getGallery,
  getSetting,
  type GalleryItemData,
  type Locale,
} from "@/src/lib/content";

export const dynamic = "force-dynamic";

function isPlaceholderUrl(value: string): boolean {
  return !value || value.includes("PLACEHOLDER");
}

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

function captionFor(item: GalleryItemData, locale: Locale): string {
  if (locale === "mr") return item.captionMr ?? item.captionEn ?? "";
  return item.captionEn ?? item.captionMr ?? "";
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

  const items = (await getGallery()).filter((item) => item.visible);
  const photos = items.filter((item) => item.type === "PHOTO");
  const videos = items.filter((item) => item.type === "VIDEO");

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
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <SectionHeading
        title={t("pages.galleryTitle")}
        subtitle={t("pages.gallerySubtitle")}
      />

      <div className="mx-auto w-full max-w-6xl space-y-16">

        {/* ── Photos — masonry-style responsive grid, natural aspect ratios ── */}
        <AnimatedSection>
          <SectionHeading
            title={t("gallerySections.photosTitle")}
            subtitle={t("gallerySections.photosSubtitle")}
            align="left"
          />
          {photos.length === 0 ? (
            <div className="glass-card flex h-40 items-center justify-center text-sm text-[var(--text-secondary)]">
              {t("gallerySections.photoPlaceholder")}
            </div>
          ) : (
            /* CSS columns give natural masonry — no JS layout needed */
            <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
              {photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="break-inside-avoid mb-3 overflow-hidden rounded-lg border border-white/10 bg-white/5 shadow-sm"
                >
                  {isPlaceholderUrl(photo.url) ? (
                    <div className="flex aspect-square w-full items-center justify-center border-b border-dashed border-saffron/20 bg-saffron/5 p-3 text-center text-[11px] leading-snug text-[var(--text-secondary)]">
                      {t("gallerySections.photoPlaceholder")}
                    </div>
                  ) : (
                    <SmartImage
                      src={photo.url}
                      alt={captionFor(photo, locale)}
                      containerClassName="rounded-t-lg"
                    />
                  )}
                  {captionFor(photo, locale) && (
                    <figcaption className="px-2 py-1.5 text-[11px] text-[var(--text-secondary)]">
                      {captionFor(photo, locale)}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </AnimatedSection>

        {/* ── Videos ── */}
        <AnimatedSection>
          <SectionHeading
            title={t("gallerySections.videosTitle")}
            subtitle={t("gallerySections.videosSubtitle")}
            align="left"
          />
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((video) => (
              <figure key={video.id} className="glass-card">
                {isPlaceholderUrl(video.url) ? (
                  <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-dashed border-saffron/20 bg-saffron/5 text-center text-sm text-[var(--text-secondary)]">
                    {t("gallerySections.videoPlaceholder")}
                  </div>
                ) : (
                  <iframe
                    src={video.url}
                    title={captionFor(video, locale)}
                    className="aspect-video w-full rounded-lg border border-white/10"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
                {captionFor(video, locale) && (
                  <figcaption className="mt-3 text-xs text-[var(--text-secondary)]">
                    {captionFor(video, locale)}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </AnimatedSection>

        {/* ── Instagram ── */}
        <AnimatedSection>
          <GlassCard>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="overflow-hidden rounded-full ring-2 ring-pink-500/60 shadow-lg" style={{ width: 52, height: 52 }}>
                  <Image
                    src="/shobha-logo.jpg"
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
              <div className="flex h-64 w-full items-center justify-center rounded-lg border border-dashed border-pink-400/30 bg-pink-500/5 text-center text-sm text-[var(--text-secondary)]">
                {t("gallerySections.embedPlaceholder")}
              </div>
            ) : (
              <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-pink-500/20 shadow-lg">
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

            <p className="mt-3 rounded-lg border border-pink-500/20 bg-pink-500/5 px-3 py-2 text-xs text-[var(--text-secondary)]">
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
  );
}
