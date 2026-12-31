import { getTranslations, setRequestLocale } from "next-intl/server";
import { getGalleryWorks, type WorkGalleryData } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import {
  createGalleryWork,
  deleteGalleryWork,
  updateGalleryWork,
} from "../../actions";
import WorkMediaManager from "@/components/admin/WorkMediaManager";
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
  work?: WorkGalleryData;
  withMediaManager?: boolean;
};

function workDateValue(date: Date | string | null): string {
  if (!date) return "";
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function WorkFields({ locale, labels, work, withMediaManager }: WorkFieldsProps) {
  const t = (key: string) => labels[key];
  const suffix = work?.id ?? "new";
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {work ? <input type="hidden" name="id" value={work.id} /> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`title-en-${suffix}`}>{t("titleEn")}</Label>
          <Input id={`title-en-${suffix}`} name="titleEn" defaultValue={work?.titleEn ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`title-mr-${suffix}`}>{t("titleMr")}</Label>
          <Input id={`title-mr-${suffix}`} name="titleMr" defaultValue={work?.titleMr ?? ""} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`caption-en-${suffix}`}>{t("captionEn")}</Label>
          <Input id={`caption-en-${suffix}`} name="captionEn" defaultValue={work?.captionEn ?? ""} />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`caption-mr-${suffix}`}>{t("captionMr")}</Label>
          <Input id={`caption-mr-${suffix}`} name="captionMr" defaultValue={work?.captionMr ?? ""} />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor={`description-en-${suffix}`}>{t("descriptionEn")}</Label>
        <Textarea
          id={`description-en-${suffix}`}
          name="descriptionEn"
          defaultValue={work?.descriptionEn ?? ""}
          rows={3}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`description-mr-${suffix}`}>{t("descriptionMr")}</Label>
        <Textarea
          id={`description-mr-${suffix}`}
          name="descriptionMr"
          defaultValue={work?.descriptionMr ?? ""}
          rows={3}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`date-${suffix}`}>{t("date")}</Label>
          <Input
            id={`date-${suffix}`}
            name="date"
            type="date"
            defaultValue={workDateValue(work?.date ?? null)}
            className="w-44"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`order-${suffix}`}>{t("order")}</Label>
          <Input
            id={`order-${suffix}`}
            name="order"
            type="number"
            defaultValue={work?.order ?? 0}
            className="w-24"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <Switch name="visible" defaultChecked={work ? work.visible : true} id={`visible-${suffix}`} />
          <Label htmlFor={`visible-${suffix}`}>{t("visible")}</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch name="featured" defaultChecked={work?.featured ?? false} id={`featured-${suffix}`} />
          <Label htmlFor={`featured-${suffix}`} className="text-amber-300">
            ⭐ {t("featured")}
          </Label>
        </div>
      </div>
      <p className="text-xs text-[var(--text-secondary)]">{t("featuredHint")}</p>

      {withMediaManager && (
        <WorkMediaManager
          media={(work?.media ?? []).map((item) => ({
            id: item.id,
            type: item.type,
            url: item.url,
            captionEn: item.captionEn,
            captionMr: item.captionMr,
          }))}
          labels={labels}
        />
      )}
    </div>
  );
}

export default async function AdminGalleryPage({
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

  const works = await getGalleryWorks();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    titleEn: t("titleEn"),
    titleMr: t("titleMr"),
    captionEn: t("captionEn"),
    captionMr: t("captionMr"),
    descriptionEn: t("descriptionEn"),
    descriptionMr: t("descriptionMr"),
    date: t("date"),
    order: t("order"),
    visible: t("visible"),
    hidden: t("hidden"),
    featured: t("featured"),
    featuredHint: t("featuredHint"),
    addMedia: t("addMedia"),
    chooseMedia: t("chooseMedia"),
    uploadMedia: t("uploadMedia"),
    uploadAll: t("uploadAll"),
    uploadingMedia: t("uploadingMedia"),
    removeMedia: t("removeMedia"),
    moveUp: t("moveUp"),
    moveDown: t("moveDown"),
    pendingUpload: t("pendingUpload"),
    uploadFailed: t("uploadFailed"),
    mediaCount: t("mediaCount"),
    photo: t("photo"),
    video: t("video"),
    none: t("none"),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t("galleryTitle")}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{t("worksGallerySubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card className="border-saffron/30 bg-gradient-to-br from-saffron/5 to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-saffron">➕ {t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createGalleryWork} className="space-y-4">
            <WorkFields locale={locale} labels={labels} withMediaManager />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {works.map((work) => (
        <Card key={work.id} className="border-white/10">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle className="min-w-0 max-w-full truncate text-sm font-semibold text-[var(--text-primary)]">
              {locale === "mr" ? work.titleMr : work.titleEn}
            </CardTitle>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <Badge variant={work.visible ? "success" : "warning"}>
                {work.visible ? t("visible") : t("hidden")}
              </Badge>
              {work.featured && (
                <Badge variant="secondary">⭐ {t("featured")}</Badge>
              )}
              <Badge variant="secondary">
                {t("mediaCount")}: {work.media.length}
              </Badge>
              <Badge variant="secondary">#{work.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={updateGalleryWork} className="space-y-4">
              <WorkFields locale={locale} labels={labels} work={work} withMediaManager />
              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deleteGalleryWork}>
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
