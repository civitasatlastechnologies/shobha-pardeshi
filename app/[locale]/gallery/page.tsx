import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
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

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <SectionHeading
        title={t("pages.galleryTitle")}
        subtitle={t("pages.gallerySubtitle")}
      />

      <div className="mx-auto w-full max-w-6xl space-y-16">
        {/* Photos */}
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
                  <div className="flex aspect-square w-full items-center justify-center border-b border-dashed border-white/25 bg-white/5 p-3 text-center text-[11px] leading-snug text-[var(--text-secondary)]">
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
                <figcaption className="p-3 text-xs text-[var(--text-secondary)]">
                  {captionFor(photo, locale)}
                </figcaption>
              </figure>
            ))}
          </div>
        </AnimatedSection>

        {/* Videos */}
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
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-[var(--text-secondary)]">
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
                <figcaption className="mt-3 text-xs text-[var(--text-secondary)]">
                  {captionFor(video, locale)}
                </figcaption>
              </figure>
            ))}
          </div>
        </AnimatedSection>

        {/* Facebook section */}
        <AnimatedSection>
          <GlassCard>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {t("gallerySections.facebookTitle")}
            </h3>
            <div className="mt-4">
              {/* Profile card */}
              <div className="mb-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div
                    className="overflow-hidden rounded-full ring-2 ring-[#1877F2]/60"
                    style={{ width: 56, height: 56 }}
                  >
                    <Image
                      src="/shobha-logo.jpg"
                      alt="Shobha Pardeshi"
                      width={56}
                      height={56}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-[var(--text-primary)]">
                      Shobha Pardeshi
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      facebook.com/shoba.pardeshi
                    </p>
                  </div>
                </div>
                <a
                  href="https://www.facebook.com/shoba.pardeshi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-6 py-2.5 text-sm font-semibold text-white shadow transition-opacity hover:opacity-90"
                >
                  <FaFacebookF />
                  {locale === "mr" ? "फेसबुक पेज पहा" : "Visit Facebook Page"}
                </a>
              </div>
              {/* Facebook Page iframe */}
              <div className="max-w-sm mx-auto rounded-2xl overflow-hidden">
                <iframe
                  src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fshoba.pardeshi&tabs=timeline&width=340&height=500&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false"
                  width="100%"
                  height="500"
                  style={{ border: "none", overflow: "hidden" }}
                  scrolling="no"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  title="Facebook Page"
                  loading="lazy"
                />
              </div>
              <p className="mt-2 text-xs text-center opacity-60 text-[var(--text-secondary)]">
                {locale === "mr"
                  ? "फीड लोड न झाल्यास वरील बटणावर क्लिक करा."
                  : "If the feed does not load, click the button above to visit the page directly."}
              </p>
            </div>
          </GlassCard>
        </AnimatedSection>

        {/* Instagram section */}
        <AnimatedSection>
          <GlassCard>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {t("gallerySections.instagramTitle")}
            </h3>
            <div className="mt-4">
              <div className="mb-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div
                    className="overflow-hidden rounded-full ring-2 ring-saffron/60"
                    style={{ width: 56, height: 56 }}
                  >
                    <Image
                      src="/shobha-logo.jpg"
                      alt="Shobha Pardeshi"
                      width={56}
                      height={56}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="font-bold text-[var(--text-primary)]">
                    @shobha_pardeshi
                  </span>
                </div>
                <a
                  href="https://www.instagram.com/shobha_pardeshi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white saffron-gradient shadow transition-opacity hover:opacity-90"
                >
                  {locale === "mr"
                    ? "इन्स्टाग्राम वर फॉलो करा"
                    : "Follow on Instagram"}
                </a>
              </div>
              {isPlaceholderUrl(instagramEmbed) ? (
                <div className="flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-white/30 bg-white/5 text-center text-sm text-[var(--text-secondary)]">
                  {t("gallerySections.embedPlaceholder")}
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden">
                  <iframe
                    src="https://www.instagram.com/shobha_pardeshi/embed/"
                    width="100%"
                    height="480"
                    frameBorder="0"
                    scrolling="no"
                    title="Instagram"
                    loading="lazy"
                    className="block w-full"
                  />
                </div>
              )}
              <p className="mt-2 text-xs text-center opacity-60 text-[var(--text-secondary)]">
                {locale === "mr"
                  ? "फीड लोड न झाल्यास वरील बटणावर क्लिक करा."
                  : "If the feed does not load, click the button above to visit the page directly."}
              </p>
            </div>
          </GlassCard>
        </AnimatedSection>

        {/* Social links bar */}
        <AnimatedSection>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={isPlaceholderUrl(socialFacebook) ? "#" : socialFacebook}
              className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-[#1877F2]"
            >
              <FaFacebookF /> {t("gallerySections.openFacebook")}
            </a>
            <a
              href={isPlaceholderUrl(socialInstagram) ? "#" : socialInstagram}
              className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-pink-400"
            >
              <FaInstagram /> {t("gallerySections.openInstagram")}
            </a>
            <a
              href={whatsappHref}
              className="glass-card flex items-center gap-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-bjpgreen"
            >
              <FaWhatsapp /> {t("gallerySections.openWhatsApp")}
            </a>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
