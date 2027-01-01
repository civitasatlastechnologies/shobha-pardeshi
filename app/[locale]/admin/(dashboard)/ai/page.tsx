import { setRequestLocale } from "next-intl/server";
import AiFullPage from "@/components/admin/AiFullPage";

export const dynamic = "force-dynamic";

export default async function AdminAiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AiFullPage locale={locale} />;
}
