import { getTranslations, setRequestLocale } from "next-intl/server";
import { getWorks } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { createWork, deleteWork, updateWork } from "../../actions";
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

type WorkFieldsProps = {
  locale: string;
  labels: Record<string, string>;
  work?: {
    id: string;
    titleEn: string;
    titleMr: string;
    descriptionEn: string;
    descriptionMr: string;
    imageUrl: string | null;
    order: number;
    visible: boolean;
  };
};

function WorkFields({ locale, labels, work }: WorkFieldsProps) {
  const t = (key: string) => labels[key];
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {work ? <input type="hidden" name="id" value={work.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`title-en-${work?.id ?? "new"}`}>{t("titleEn")}</Label>
          <Input
            id={`title-en-${work?.id ?? "new"}`}
            name="titleEn"
            defaultValue={work?.titleEn}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`title-mr-${work?.id ?? "new"}`}>{t("titleMr")}</Label>
          <Input
            id={`title-mr-${work?.id ?? "new"}`}
            name="titleMr"
            defaultValue={work?.titleMr}
            required
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`description-en-${work?.id ?? "new"}`}>{t("descriptionEn")}</Label>
          <Textarea
            id={`description-en-${work?.id ?? "new"}`}
            name="descriptionEn"
            defaultValue={work?.descriptionEn}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`description-mr-${work?.id ?? "new"}`}>{t("descriptionMr")}</Label>
          <Textarea
            id={`description-mr-${work?.id ?? "new"}`}
            name="descriptionMr"
            defaultValue={work?.descriptionMr}
          />
        </div>
      </div>
      <ImageUpload
        name="imageUrl"
        label={t("imageUrl")}
        defaultValue={work?.imageUrl ?? ""}
      />
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label htmlFor={`order-${work?.id ?? "new"}`}>{t("order")}</Label>
          <Input
            id={`order-${work?.id ?? "new"}`}
            name="order"
            type="number"
            defaultValue={work?.order ?? 0}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch
            name="visible"
            defaultChecked={work ? work.visible : true}
            id={`visible-${work?.id ?? "new"}`}
          />
          <Label htmlFor={`visible-${work?.id ?? "new"}`}>{t("visible")}</Label>
        </div>
      </div>
    </div>
  );
}

export default async function AdminWorksPage({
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

  const works = await getWorks();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    titleEn: t("titleEn"),
    titleMr: t("titleMr"),
    descriptionEn: t("descriptionEn"),
    descriptionMr: t("descriptionMr"),
    imageUrl: t("imageUrl"),
    order: t("order"),
    visible: t("visible"),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("worksTitle")}</h1>
        <p className="text-sm text-white/60">{t("worksSubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createWork} className="space-y-4">
            <WorkFields locale={locale} labels={labels} />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {works.map((work) => (
        <Card key={work.id}>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{work.titleEn}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={work.visible ? "success" : "warning"}>
                {work.visible ? t("visible") : t("hidden")}
              </Badge>
              <Badge variant="secondary">#{work.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={updateWork} className="space-y-4">
              <WorkFields locale={locale} labels={labels} work={work} />
              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deleteWork}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={work.id} />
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
