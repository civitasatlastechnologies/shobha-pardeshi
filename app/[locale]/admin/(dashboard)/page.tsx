import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getGallery, getMilestones, getTestimonials, getWorks } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  // Awaiting searchParams (and connection) keeps this entry out of the static
  // prerender manifest so the auth-guarded dashboard renders per request.
  await searchParams;
  await connection();
  setRequestLocale(locale);
  const t = await getTranslations("admin");

  const [works, milestones, gallery, testimonials] = await Promise.all([
    getWorks(),
    getMilestones(),
    getGallery(),
    getTestimonials(),
  ]);

  // Submissions only ever come from the database; without one the dashboard
  // reports zero together with the DB-unavailable notice below.
  const db = getDb();
  let dbAvailable = db !== null;
  let submissions = 0;
  if (db) {
    try {
      submissions = await db.contactSubmission.count();
    } catch {
      dbAvailable = false;
    }
  }

  const counts = [
    { key: "works", value: works.length },
    { key: "milestones", value: milestones.length },
    { key: "gallery", value: gallery.length },
    { key: "testimonials", value: testimonials.length },
    { key: "submissions", value: submissions },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("dashboardTitle")}</h1>
        <p className="text-sm text-white/60">{t("dashboardSubtitle")}</p>
        {!dbAvailable ? (
          <p className="text-xs text-amber-300">{t("dbUnavailable")}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {counts.map(({ key, value }) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle>
                <span className="text-2xl font-bold text-saffron">{value}</span>
              </CardTitle>
              <CardDescription>{t(`counts.${key}`)}</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">{key}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
