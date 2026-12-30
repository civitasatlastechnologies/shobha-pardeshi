import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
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

function EmbedFrame({
  src,
  title,
}: {
  src: string;
  title: string;
}) {
  if (isPlaceholderUrl(src)) {
    return (
      <div className="flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-white/60">
        {title}
      </div>
    );
  }
  return (
    <iframe
      src={src}
      title={title}
      className="h-80 w-full rounded-xl border border-white/10"
      loading="lazy"
      allowFullScreen
    />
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

  const items = (await getGallery()).filter((item) => item.visible);
  const photos = items.filter((item) => item.type === "PHOTO");
  const videos = items.filter((item) => item.type === "VIDEO");

  const [instagramEmbed, facebookEmbed, socialFacebook, socialInstagram, contactWhatsapp] =
    await Promise.all([
      getSetting("embeds.instagram", locale),
      getSetting("embeds.facebook", locale),
      getSetting("social.facebook", locale),
      getSetting("social.instagram", locale),
      getSetting("contact.whatsapp", locale),
    ]);

  const whatsappHref = `https://wa.me/${contactWhatsapp.replace(/\D/g, "")}`;

  return (
    <section className="flex flex-1 flex-col px-4 py-16">
      <SectionHeading
        title={t("pages.galleryTitle")}
        subtitle={t("pages.gallerySubtitle")}
      />

      <div className="mx-auto w-full max-w-6xl space-y-16">
        <AnimatedSection>
          <SectionHeading
            title={t("gallerySections.photosTitle")}
            subtitle={t("gallerySections.photosSubtitle")}
            align="left"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="glass-card group overflow-hidden p-0"
              >
                {isPlaceholderUrl(photo.url) ? (
                  <div className="flex aspect-square w-full items-center justify-center border-b border-dashed border-white/25 bg-white/5 p-3 text-center text-[11px] leading-snug text-white/60">
                    {t("gallerySections.photoPlaceholder")}
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.url}
                    alt={captionFor(photo, locale)}
                    className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                )}
                <figcaption className="p-3 text-xs text-white/75">
                  {captionFor(photo, locale)}
                </figcaption>
              </figure>
            ))}
          </div>
        </AnimatedSection>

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
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-white/60">
                    {t("gallerySections.videoPlaceholder")}
                  </div>
                ) : (
                  <iframe
                    src={video.url}
                    title={captionFor(video, locale)}
                    className="aspect-video w-full rounded-xl border border-white/10"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
                <figcaption className="mt-3 text-xs text-white/75">
                  {captionFor(video, locale)}
                </figcaption>
              </figure>
            ))}
          </div>
        </AnimatedSection>

        <AnimatedSection>
          <GlassCard>
            <h3 className="text-lg font-semibold text-white">
              {t("gallerySections.instagramTitle")}
            </h3>
            <div className="mt-4">
              <EmbedFrame
                src={instagramEmbed}
                title={t("gallerySections.embedPlaceholder")}
              />
            </div>
          </GlassCard>
        </AnimatedSection>

        <AnimatedSection>
          <GlassCard>
            <h3 className="text-lg font-semibold text-white">
              {t("gallerySections.facebookTitle")}
            </h3>
            <div className="mt-4">
              <EmbedFrame
                src={facebookEmbed}
                title={t("gallerySections.embedPlaceholder")}
              />
            </div>
          </GlassCard>
        </AnimatedSection>

        <AnimatedSection>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={isPlaceholderUrl(socialFacebook) ? "#" : socialFacebook}
              className="glass-card flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-saffron"
            >
              <FaFacebookF /> {t("gallerySections.openFacebook")}
            </a>
            <a
              href={isPlaceholderUrl(socialInstagram) ? "#" : socialInstagram}
              className="glass-card flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-saffron"
            >
              <FaInstagram /> {t("gallerySections.openInstagram")}
            </a>
            <a
              href={whatsappHref}
              className="glass-card flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-saffron"
            >
              <FaWhatsapp /> {t("gallerySections.openWhatsApp")}
            </a>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
