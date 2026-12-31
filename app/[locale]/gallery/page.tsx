import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaExternalLinkAlt } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import FloatingBackground from "@/components/FloatingBackground";
import GalleryWork from "@/components/GalleryWork";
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

  // Group items into "works" — photos section and videos section
  const photoWork: GalleryItemData[] = photos;
  const videoWork: GalleryItemData[] = videos;

  return (
    <section className="bjp-bg relative flex flex-1 flex-col overflow-hidden px-4 py-16">
      <FloatingBackground />

      <div className="relative z-10">
        <SectionHeading
          title={t("pages.galleryTitle")}
          subtitle={t("pages.gallerySubtitle")}
        />

        <div className="mx-auto w-full max-w-6xl">

          {/* ── Photos — cinematic horizontal scroll ── */}
          <AnimatedSection>
            <div className="mb-2 flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                {t("gallerySections.photosTitle")}
              </span>
            </div>

            {photoWork.length === 0 ? (
              <div className="glass-card flex h-40 items-center justify-center text-sm text-[var(--text-secondary)]">
                {t("gallerySections.photoPlaceholder")}
              </div>
            ) : (
              <GalleryWork
                title={t("gallerySections.photosTitle")}
                items={photoWork.map((p) => ({
                  id: p.id,
                  type: p.type,
                  url: p.url,
                  captionEn: p.captionEn,
                  captionMr: p.captionMr,
                }))}
                locale={locale}
              />
            )}
          </AnimatedSection>

          {/* ── Videos — cinematic horizontal scroll ── */}
          {videoWork.length > 0 && (
            <AnimatedSection>
              <GalleryWork
                title={t("gallerySections.videosTitle")}
                items={videoWork.map((v) => ({
                  id: v.id,
                  type: v.type,
                  url: v.url,
                  captionEn: v.captionEn,
                  captionMr: v.captionMr,
                }))}
                locale={locale}
              />
            </AnimatedSection>
          )}

          {/* ── Instagram ── */}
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
      </div>
    </section>
  );
}
