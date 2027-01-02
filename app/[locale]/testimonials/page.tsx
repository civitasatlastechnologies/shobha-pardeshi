import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import FloatingBackground from "@/components/FloatingBackground";
import { getTestimonials } from "@/src/lib/content";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const testimonials = (await getTestimonials()).filter((t) => t.visible);
  const isMr = locale === "mr";

  return (
    <>
      <section className="bjp-bg relative overflow-hidden px-4 pt-12 pb-4">
        <FloatingBackground />
        <div className="relative z-10">
          <SectionHeading
            title={t("pages.testimonialsTitle")}
            subtitle={t("pages.testimonialsSubtitle")}
          />
        </div>
      </section>

      <section className="bjp-bg relative overflow-hidden px-4 py-10">
        <FloatingBackground />
        <div className="relative z-10 mx-auto w-full max-w-5xl">
          {testimonials.length === 0 ? (
            <GlassCard>
              <p className="text-center text-sm text-[var(--text-secondary)]">No testimonials yet.</p>
            </GlassCard>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item) => {
                const name = isMr ? item.nameMr : item.nameEn;
                const quote = isMr ? item.quoteMr : item.quoteEn;
                return (
                  <AnimatedSection key={item.id}>
                    <GlassCard>
                      <div className="flex flex-col gap-4">
                        {item.mediaUrl && item.mediaType === "Video" ? (
                          <video
                            src={item.mediaUrl}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full rounded-xl object-cover"
                            style={{maxHeight: 240}}
                          />
                        ) : item.mediaUrl && item.mediaType === "Photo" ? (
                          <div className="relative w-full overflow-hidden rounded-xl" style={{height: 200}}>
                            <Image
                              src={item.mediaUrl}
                              alt={name}
                              fill
                              className="object-cover"
                              sizes="(max-width: 640px) 100vw, 400px"
                            />
                          </div>
                        ) : null}
                        <blockquote className="text-base italic leading-relaxed text-[var(--text-primary)]">
                          &ldquo;{quote}&rdquo;
                        </blockquote>
                        <p className="text-sm font-semibold text-saffron">{name}</p>
                      </div>
                    </GlassCard>
                  </AnimatedSection>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
