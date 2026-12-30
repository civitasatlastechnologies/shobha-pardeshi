import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPressReleases } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { createPressRelease, deletePressRelease, updatePressRelease } from "../../actions";
import ImageUpload from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

type PressReleaseFieldsProps = {
  locale: string;
  labels: Record<string, string>;
  pr?: {
    id: string;
    titleEn: string;
    titleMr: string;
    summaryEn: string;
    summaryMr: string;
    contentEn: string;
    contentMr: string;
    imageUrl: string | null;
    publishedAt: Date;
    order: number;
    visible: boolean;
  };
};

function PressReleaseFields({ locale, labels, pr }: PressReleaseFieldsProps) {
  const t = (key: string) => labels[key] ?? key;
  const publishedValue = pr?.publishedAt
    ? (pr.publishedAt instanceof Date ? pr.publishedAt : new Date(pr.publishedAt))
        .toISOString()
        .slice(0, 10)
    : "";
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {pr ? <input type="hidden" name="id" value={pr.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`title-en-${pr?.id ?? "new"}`}>{t("titleEn")}</Label>
          <Input
            id={`title-en-${pr?.id ?? "new"}`}
            name="titleEn"
            defaultValue={pr?.titleEn}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`title-mr-${pr?.id ?? "new"}`}>{t("titleMr")}</Label>
          <Input
            id={`title-mr-${pr?.id ?? "new"}`}
            name="titleMr"
            defaultValue={pr?.titleMr}
            required
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`summary-en-${pr?.id ?? "new"}`}>{t("summaryEn")}</Label>
          <Textarea
            id={`summary-en-${pr?.id ?? "new"}`}
            name="summaryEn"
            defaultValue={pr?.summaryEn}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`summary-mr-${pr?.id ?? "new"}`}>{t("summaryMr")}</Label>
          <Textarea
            id={`summary-mr-${pr?.id ?? "new"}`}
            name="summaryMr"
            defaultValue={pr?.summaryMr}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`content-en-${pr?.id ?? "new"}`}>{t("contentEn")}</Label>
          <Textarea
            id={`content-en-${pr?.id ?? "new"}`}
            name="contentEn"
            defaultValue={pr?.contentEn}
            rows={5}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`content-mr-${pr?.id ?? "new"}`}>{t("contentMr")}</Label>
          <Textarea
            id={`content-mr-${pr?.id ?? "new"}`}
            name="contentMr"
            defaultValue={pr?.contentMr}
            rows={5}
          />
        </div>
      </div>
      <ImageUpload
        name="imageUrl"
        label={t("imageUrl")}
        defaultValue={pr?.imageUrl ?? ""}
      />
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label htmlFor={`published-${pr?.id ?? "new"}`}>{t("publishedAt")}</Label>
          <Input
            id={`published-${pr?.id ?? "new"}`}
            name="publishedAt"
            type="date"
            defaultValue={publishedValue}
            className="w-40"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`order-${pr?.id ?? "new"}`}>{t("order")}</Label>
          <Input
            id={`order-${pr?.id ?? "new"}`}
            name="order"
            type="number"
            defaultValue={pr?.order ?? 0}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch
            name="visible"
            defaultChecked={pr ? pr.visible : true}
            id={`visible-${pr?.id ?? "new"}`}
          />
          <Label htmlFor={`visible-${pr?.id ?? "new"}`}>{t("visible")}</Label>
        </div>
      </div>
    </div>
  );
}

export default async function AdminPressPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { error, saved } = await searchParams;
  const t = await getTranslations("admin");

  const pressReleases = await getPressReleases();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    titleEn: t("titleEn"),
    titleMr: t("titleMr"),
    summaryEn: "Summary (English)",
    summaryMr: "Summary (Marathi)",
    contentEn: "Content (English)",
    contentMr: "Content (Marathi)",
    imageUrl: t("imageUrl"),
    publishedAt: "Published Date",
    order: t("order"),
    visible: t("visible"),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("nav.press")}</h1>
        <p className="text-sm text-white/60">
          Manage press releases shown on the site.
        </p>
        {!dbAvailable ? (
          <p className="text-xs text-amber-300">{t("dbUnavailable")}</p>
        ) : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createPressRelease} className="space-y-4">
            <PressReleaseFields locale={locale} labels={labels} />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {pressReleases.map((pr) => (
        <Card key={pr.id}>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{pr.titleEn}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={pr.visible ? "success" : "warning"}>
                {pr.visible ? t("visible") : t("hidden")}
              </Badge>
              <Badge variant="secondary">#{pr.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={updatePressRelease} className="space-y-4">
              <PressReleaseFields locale={locale} labels={labels} pr={pr} />
              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deletePressRelease}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={pr.id} />
              <Button type="submit" variant="destructive" size="sm">
                {t("delete")}
              </Button>
            </form>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
