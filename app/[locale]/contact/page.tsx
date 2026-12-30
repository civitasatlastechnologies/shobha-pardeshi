import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");

  return (
    <section className="flex flex-1 flex-col items-center px-4 py-16">
      <h1 className="text-3xl font-bold text-white">{t("contactTitle")}</h1>
      <p className="mt-4 text-white/70">{t("contactSubtitle")}</p>
      <p className="glass-card mt-10 text-sm text-white/60">
        {t("placeholder")}
      </p>
    </section>
  );
}
