import { getTranslations, setRequestLocale } from "next-intl/server";
import AnimatedSection from "@/components/AnimatedSection";
import GlassCard from "@/components/GlassCard";
import SectionHeading from "@/components/SectionHeading";
import {
  getMilestones,
  getSetting,
  type JourneyMilestoneData,
  type Locale,
  type MilestoneType,
} from "@/src/lib/content";

export const dynamic = "force-dynamic";

function isPlaceholderUrl(value: string | null): boolean {
  return !value || value.includes("PLACEHOLDER");
}

function resolveLocale(locale: string): Locale {
  return locale === "mr" ? "mr" : "en";
}

const YEAR_BADGE_STYLES: Record<MilestoneType, string> = {
  LOSS: "bg-gray-500/20 text-gray-300",
  WORK: "bg-saffron/20 text-saffron",
  WIN: "bjp-gradient text-white",
  ROLE: "bg-bjpgreen/20 text-bjpgreen",
};

const DOT_STYLES: Record<MilestoneType, string> = {
  LOSS: "bg-gray-500",
  WORK: "bg-saffron",
  WIN: "bg-saffron ring-4 ring-saffron/30",
  ROLE: "bg-bjpgreen",
};

const CARD_BORDER_STYLES: Record<MilestoneType, string> = {
  LOSS: "border-l-4 border-gray-500",
  WORK: "border-l-4 border-saffron",
  WIN: "",
  ROLE: "border-l-4 border-bjpgreen",
};

function isWin(milestone: JourneyMilestoneData): boolean {
  return milestone.type === "WIN";
}

export default async function JourneyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  setRequestLocale(rawLocale);
  const t = await getTranslations();

  const milestones = (await getMilestones())
    .slice()
    .sort((a, b) => a.order - b.order);
  const currentRoles = await getSetting("currentRoles", locale);

  return (
    <section className="bjp-bg relative flex flex-1 flex-col px-4 py-16">
      <div aria-hidden className="geo-hex bg-saffron" style={{width:300, height:300, top:'-60px', right:'-60px', position:'absolute', opacity:0.06}} />
      <div aria-hidden className="geo-diamond bg-bjpgreen" style={{width:200, height:200, bottom:'10%', left:'-40px', position:'absolute', opacity:0.06}} />
      <SectionHeading
        title={t("pages.journeyTitle")}
        subtitle={t("pages.journeySubtitle")}
      />

      <div className="mx-auto w-full max-w-4xl">
        <SectionHeading
          title={t("journeySections.timelineTitle")}
          align="left"
        />
        <ol className="relative">
          {/* Timeline line: saffron to green gradient */}
          <span
            aria-hidden
            className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-saffron to-bjpgreen md:left-1/2"
          />
          {milestones.map((milestone, index) => (
            <li key={milestone.id} className="relative mb-10 pl-12 md:pl-0">
              <span
                aria-hidden
                className={`absolute left-4 top-6 h-3 w-3 -translate-x-1/2 rounded-full md:left-1/2 ${
                  DOT_STYLES[milestone.type]
                }`}
              />
              <AnimatedSection
                delay={index * 0.05}
                className={
                  index % 2 === 0
                    ? "md:mr-[52%] md:w-[48%]"
                    : "md:ml-[52%] md:w-[48%]"
                }
              >
                {isWin(milestone) ? (
                  /* WIN: full bjp-gradient card */
                  <div className="bjp-gradient relative overflow-hidden rounded-2xl p-6 text-white shadow-xl ring-2 ring-saffron/40">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${YEAR_BADGE_STYLES.WIN}`}
                      >
                        {isPlaceholderUrl(milestone.year)
                          ? t("common.placeholder")
                          : milestone.year}
                      </span>
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-white/80">
                        {t(
                          `journeySections.milestoneTypes.${milestone.type}`,
                        )}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-white">
                      ⭐{" "}
                      {locale === "mr"
                        ? milestone.titleMr
                        : milestone.titleEn}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      {locale === "mr"
                        ? milestone.descriptionMr
                        : milestone.descriptionEn}
                    </p>
                    {isPlaceholderUrl(milestone.imageUrl) ? null : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={milestone.imageUrl as string}
                        alt={
                          locale === "mr"
                            ? milestone.titleMr
                            : milestone.titleEn
                        }
                        className="mt-4 aspect-video w-full rounded-xl object-cover"
                      />
                    )}
                  </div>
                ) : (
                  <GlassCard className={CARD_BORDER_STYLES[milestone.type]}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          YEAR_BADGE_STYLES[milestone.type]
                        }`}
                      >
                        {isPlaceholderUrl(milestone.year)
                          ? t("common.placeholder")
                          : milestone.year}
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        {t(
                          `journeySections.milestoneTypes.${milestone.type}`,
                        )}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">
                      {locale === "mr"
                        ? milestone.titleMr
                        : milestone.titleEn}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {locale === "mr"
                        ? milestone.descriptionMr
                        : milestone.descriptionEn}
                    </p>
                    {isPlaceholderUrl(milestone.imageUrl) ? null : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={milestone.imageUrl as string}
                        alt={
                          locale === "mr"
                            ? milestone.titleMr
                            : milestone.titleEn
                        }
                        className="mt-4 aspect-video w-full rounded-xl object-cover"
                      />
                    )}
                  </GlassCard>
                )}
              </AnimatedSection>
            </li>
          ))}
        </ol>

        <AnimatedSection>
          <SectionHeading
            title={t("journeySections.currentRolesTitle")}
            align="left"
          />
          <GlassCard>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {currentRoles}
            </p>
          </GlassCard>
        </AnimatedSection>
      </div>
    </section>
  );
}
