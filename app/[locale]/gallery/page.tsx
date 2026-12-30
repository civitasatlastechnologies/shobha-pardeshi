import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaExternalLinkAlt } from "react-icons/fa";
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

  const isMr = locale === "mr";

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <SectionHeading
        title={t("pages.galleryTitle")}
        subtitle={t("pages.gallerySubtitle")}
      />

      <div className="mx-auto w-full max-w-6xl space-y-16">

        {/* ── Photos ── */}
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
                  <div className="flex aspect-square w-full items-center justify-center border-b border-dashed border-saffron/20 bg-saffron/5 p-3 text-center text-[11px] leading-snug text-[var(--text-secondary)]">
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
                  <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-saffron/20 bg-saffron/5 text-center text-sm text-[var(--text-secondary)]">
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

        {/* ── Facebook ── */}
        {/* FACEBOOK_HIDDEN_START */}
        {false && (
        <AnimatedSection>
          <GlassCard>
            {/* Section header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="overflow-hidden rounded-full ring-2 ring-[#1877F2]/60 shadow-lg"
                  style={{ width: 60, height: 60 }}
                >
                  <Image
                    src="/shobha-logo.jpg"
                    alt="Shobha Pardeshi"
                    width={60}
                    height={60}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-lg text-[var(--text-primary)]">
                    {isMr ? "शोभा परदेशी" : "Shobha Pardeshi"}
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
                className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#1565d8] hover:shadow-[#1877F2]/30 hover:shadow-xl"
              >
                <FaFacebookF />
                {isMr ? "फेसबुक पेज पहा" : "Open Facebook Page"}
                <FaExternalLinkAlt className="text-[10px]" />
              </a>
            </div>

            {/* Facebook Page Plugin iframe.
                NOTE: Facebook's Page Plugin requires a registered App ID in
                production. Without one the iframe loads a login wall or blank
                page. See the note below the iframe for user instructions. */}
            <div className="relative mx-auto max-w-md rounded-2xl overflow-hidden border border-[#1877F2]/20 shadow-xl">
              <iframe
                src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fshoba.pardeshi&tabs=timeline&width=500&height=600&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false&appid="
                width="100%"
                height="600"
                style={{ border: "none", overflow: "hidden" }}
                scrolling="no"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation"
                allowFullScreen
                title="Shobha Pardeshi – Facebook Page"
                loading="lazy"
              />
            </div>

            {/* Fallback notice */}
            <div className="mt-4 rounded-xl border border-[#1877F2]/20 bg-[#1877F2]/5 px-4 py-3 text-xs text-[var(--text-secondary)]">
              <p className="font-semibold text-[#1877F2] mb-1">
                {isMr ? "फीड दिसत नाही?" : "Feed not loading?"}
              </p>
              <p>
                {isMr
                  ? "काही ब्राउझर्समध्ये Facebook Plugin CSP किंवा कुकी सेटिंगमुळे ब्लॉक होतो. थेट पेज पाहण्यासाठी वरील 'Open Facebook Page' बटण वापरा."
                  : "Some browsers block the Facebook Page Plugin due to cookie or CSP settings. Use the \"Open Facebook Page\" button above to view her latest posts directly on Facebook."}
              </p>
            </div>
          </GlassCard>
        </AnimatedSection>
        )}
        {/* FACEBOOK_HIDDEN_END */}

        {/* ── Instagram ── */}
        <AnimatedSection>
          <GlassCard>
            {/* Section header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div
                  className="overflow-hidden rounded-full ring-2 ring-pink-500/60 shadow-lg"
                  style={{ width: 60, height: 60 }}
                >
                  <Image
                    src="/shobha-logo.jpg"
                    alt="Shobha Pardeshi"
                    width={60}
                    height={60}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-lg text-[var(--text-primary)]">
                    @shobha_pardeshi
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    instagram.com/shobha_pardeshi
                  </p>
                </div>
              </div>
              <a
                href="https://www.instagram.com/shobha_pardeshi/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f09433] via-[#e6683c] via-[#dc2743] via-[#cc2366] to-[#bc1888] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
              >
                <FaInstagram />
                {isMr ? "फॉलो करा" : "Follow on Instagram"}
                <FaExternalLinkAlt className="text-[10px]" />
              </a>
            </div>

            {isPlaceholderUrl(instagramEmbed) ? (
              <div className="flex h-80 w-full items-center justify-center rounded-xl border border-dashed border-pink-400/30 bg-pink-500/5 text-center text-sm text-[var(--text-secondary)]">
                {t("gallerySections.embedPlaceholder")}
              </div>
            ) : (
              <div className="mx-auto max-w-md rounded-2xl overflow-hidden border border-pink-500/20 shadow-xl">
                <iframe
                  src="https://www.instagram.com/shobha_pardeshi/embed/"
                  width="100%"
                  height="500"
                  frameBorder="0"
                  scrolling="no"
                  title="Shobha Pardeshi – Instagram"
                  loading="lazy"
                  className="block w-full"
                />
              </div>
            )}

            {/* Fallback notice */}
            <div className="mt-4 rounded-xl border border-pink-500/20 bg-pink-500/5 px-4 py-3 text-xs text-[var(--text-secondary)]">
              <p className="font-semibold text-pink-400 mb-1">
                {isMr ? "फीड दिसत नाही?" : "Feed not loading?"}
              </p>
              <p>
                {isMr
                  ? "Instagram embed काही ब्राउझर्समध्ये कार्य करत नाही. थेट प्रोफाइल पाहण्यासाठी वरील बटण वापरा."
                  : "Instagram embeds may not work in browsers with strict cookie settings. Use the button above to view her profile directly."}
              </p>
            </div>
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
