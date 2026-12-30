import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="glass-card animate-fade-in-up max-w-2xl text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full saffron-gradient text-2xl font-bold text-navy ring-2 ring-saffron/60">
          BJP
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white">
          {t("heroName")}
        </h1>
        <p className="mt-3 text-lg text-saffron">{t("heroRole")}</p>
        <p className="mt-2 text-sm uppercase tracking-widest text-white/70">
          {t("heroParty")}
        </p>
        <p className="mt-6 text-white/80">{t("heroTagline")}</p>
      </div>
    </section>
  );
}
